from __future__ import annotations

import contextlib
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

from PIL import Image
from playwright.sync_api import Page, sync_playwright

KEYBR_ROOT = Path(r"C:\Users\Gordo\Project\keybr.com")
SITE_ROOT = Path(r"C:\Users\Gordo\Project\keytrace-site")
OUT_DIR = SITE_ROOT / "public" / "screenshots"
ORIG_DIR = SITE_ROOT / "新建文件夹"
KEYTRACE_EVENTS = Path(os.environ["USERPROFILE"]) / ".keytrace" / "events"


def find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def kill_process_tree(pid: int) -> None:
    if sys.platform == "win32":
        subprocess.run(
            ["taskkill", "/F", "/T", "/PID", str(pid)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
    else:
        with contextlib.suppress(ProcessLookupError):
            os.kill(pid, 9)


def wait_for_server(url: str, timeout: float = 30.0) -> None:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2.0) as resp:
                if 200 <= resp.status < 400:
                    return
        except Exception:
            time.sleep(0.3)
    raise RuntimeError(f"Server did not become ready at {url} within {timeout}s")


def pad_clip(
    box: dict[str, float],
    *,
    pad_x: float = 18.0,
    pad_y: float = 16.0,
    max_w: float = 1440.0,
    max_h: float = 10000.0,
) -> dict[str, float]:
    x = max(0.0, box["x"] - pad_x)
    y = max(0.0, box["y"] - pad_y)
    right = min(max_w, box["right"] + pad_x)
    bottom = min(max_h, box["bottom"] + pad_y)
    return {
        "x": float(round(x)),
        "y": float(round(y)),
        "width": float(round(max(10.0, right - x))),
        "height": float(round(max(10.0, bottom - y))),
    }


def union_boxes(boxes: list[dict[str, float]]) -> dict[str, float]:
    return {
        "x": min(b["x"] for b in boxes),
        "y": min(b["y"] for b in boxes),
        "right": max(b["right"] for b in boxes),
        "bottom": max(b["bottom"] for b in boxes),
    }


def dismiss_tour_if_open(page: Page) -> None:
    for _ in range(3):
        open_tour = page.evaluate(
            """() => {
                const links = Array.from(document.querySelectorAll('a, button'));
                return links.some(el => ['下一个', 'Next', '关闭', 'Close', '跳过', 'Skip'].includes((el.textContent || '').trim()));
            }"""
        )
        if not open_tour:
            break
        page.keyboard.press("Escape")
        page.wait_for_timeout(250)


def focus_practice_textarea(page: Page) -> None:
    # Click right through any unfocused prompt overlay onto the practice textbox
    textbox = page.locator("main [role='textbox']").first
    if textbox.count() > 0:
        textbox.click(force=True)
        page.wait_for_timeout(300)
    else:
        area = page.locator("main [data-scheme], main div[dir='ltr']").first
        if area.count() > 0:
            area.click(force=True)
            page.wait_for_timeout(300)
    page.evaluate(
        """() => {
            document.querySelectorAll('*').forEach(el => {
                const cs = getComputedStyle(el);
                if (cs.filter && cs.filter.includes('blur')) {
                    el.style.filter = 'none';
                }
            });
        }"""
    )


def select_quanpin_scheme(page: Page) -> None:
    settings_btn = page.locator('main button[title*="练习设置"], main button[title*="practice settings"]').first
    settings_btn.wait_for(state="visible", timeout=15000)
    settings_btn.click()

    sections = page.locator('main [data-testid="settings-sections"]')
    sections.wait_for(state="visible", timeout=10000)

    zh_panel = page.locator('main [data-settings-section="zh"]')
    if zh_panel.count() == 0 or not zh_panel.is_visible():
        sections.locator(":scope > div:first-child > span").filter(
            has_text=re.compile(r"^(中文练习|Chinese)$")
        ).first.click()
        zh_panel.wait_for(state="visible", timeout=10000)

    field_opts = page.locator('main [data-settings-field="zh-scheme"]').first
    field_opts.wait_for(state="visible", timeout=10000)
    field_opts.locator('span[tabindex="0"]').first.click()

    menu = page.locator('ul[role="menu"]')
    menu.wait_for(state="visible", timeout=5000)
    menu.locator('li[role="menuitem"]').filter(
        has_text=re.compile(r"全拼|Quanpin|Full Pinyin")
    ).first.click()

    done_btn = page.locator('main button:has-text("完成"), main button:has-text("Done")').first
    done_btn.wait_for(state="visible", timeout=10000)
    done_btn.click()

    page.locator('main [role="group"] button').first.wait_for(state="visible", timeout=15000)
    page.wait_for_function(
        """() => {
            const el = document.querySelector('main [data-scheme]');
            return el && !el.getAttribute('data-scheme')?.includes('shuangpin');
        }""",
        timeout=10000,
    )
    scheme_val = page.locator("main [data-scheme]").first.get_attribute("data-scheme")
    print(f"  Switched zh scheme to data-scheme={scheme_val!r}")


def seed_quanpin_history(page: Page) -> None:
    """Seed realistic synthetic zh-qp (Full Pinyin) sessions into IndexedDB 'history'."""
    now_ms = int(time.time() * 1000)
    # Unlocked Quanpin letters ordered from mastered core -> mid -> weak targets
    core_letters = ["i", "a", "d", "e", "o", "u", "s", "y", "l", "c", "j", "z"]
    mid_letters = ["g", "h", "x", "b", "m", "w"]
    weak_letters = ["n", "k"]

    records = []
    # 10 sessions over past 4 days + 12 sessions today (~21 min today -> ~70% daily goal)
    offsets_sec = [
        4 * 86400 + 3600, 4 * 86400 + 3400,
        3 * 86400 + 5200, 3 * 86400 + 4950, 3 * 86400 + 4700,
        2 * 86400 + 2800, 2 * 86400 + 2600,
        1 * 86400 + 4100, 1 * 86400 + 3900, 1 * 86400 + 3700,
        # Today (12 sessions, each ~85-105s, last one 60s ago)
        4200, 3900, 3600, 3300, 3000, 2700, 2400, 2100, 1800, 1200, 600, 60,
    ]
    total_sessions = len(offsets_sec)
    for idx, sec_ago in enumerate(offsets_sec):
        progress = idx / max(1, total_sessions - 1)
        length = 88 + (idx % 5) * 4  # 88..104 chars
        # Speed climbs from ~25 wpm (480ms/char) to ~37 wpm (324ms/char)
        ms_per_char = int(round(470 - progress * 145))
        # Today sessions slightly longer (~95s total time recorded cleanly in daily goal? No: keybr counts actual t)
        # Keep realistic lesson duration ~32-44s per 100 chars (~98s? Use 180-220 chars per today session -> ~72-95s each -> 12*85s = ~17min -> 57% daily goal!)
        if sec_ago < 10000:
            length = 210 + (idx % 4) * 18
        duration_ms = int(length * ms_per_char)
        errors = 5 if idx < 6 else (3 if idx < 15 else 2)

        hist: dict[str, dict[str, int]] = {}
        for ch in core_letters:
            cp = str(ord(ch))
            base_t = int(round(395 - progress * 85 + (ord(ch) % 5) * 12))
            hist[cp] = {"h": 8 + (idx % 4), "m": 0, "t": max(240, base_t)}
        for ch in mid_letters:
            cp = str(ord(ch))
            base_t = int(round(520 - progress * 65 + (ord(ch) % 4) * 14))
            hist[cp] = {"h": 6 + (idx % 3), "m": 1 if idx % 4 == 0 else 0, "t": max(340, base_t)}
        for ch in weak_letters:
            cp = str(ord(ch))
            base_t = int(round(650 - progress * 40 + (ord(ch) % 3) * 18))
            hist[cp] = {"h": 7 + (idx % 3), "m": 2, "t": base_t}

        records.append(
            {
                "l": "zh-qp",
                "m": "generated",
                "ts": int(now_ms - sec_ago * 1000),
                "n": int(length),
                "t": int(duration_ms),
                "e": int(errors),
                "h": hist,
            }
        )

    page.evaluate(
        """(records) => new Promise((resolve, reject) => {
            const req = indexedDB.open("history", 1);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains("history")) {
                    db.createObjectStore("history", { autoIncrement: true });
                }
            };
            req.onerror = () => reject(req.error);
            req.onsuccess = () => {
                const db = req.result;
                const tx = db.transaction("history", "readwrite");
                const store = tx.objectStore("history");
                for (const rec of records) {
                    store.add(rec);
                }
                tx.oncomplete = () => { db.close(); resolve(); };
                tx.onerror = () => { db.close(); reject(tx.error); };
            };
        })""",
        records,
    )
    print(f"  Seeded {len(records)} synthetic zh-qp records into IndexedDB")


def seed_english_history(page: Page) -> None:
    """Clear old history and seed 48 upward-trending en-us records across 16 days."""
    now_ms = int(time.time() * 1000)
    fast_letters = list("etaiosnrldhcuf")
    mid_letters = list("mpgybwvk")
    slow_letters = list("qxjz")

    records = []
    # 16 days (day 15 ago -> today = 0), 3 sessions per day = 48 sessions
    for day_idx in range(16):
        days_ago = 15 - day_idx
        for sess_in_day in range(3):
            idx = day_idx * 3 + sess_in_day
            progress = idx / 47.0
            # Natural human wobble +/- ~1.4 wpm while climbing cleanly 22.0 -> 42.7 wpm
            wobble = ((idx * 7) % 5 - 2) * 0.7
            target_wpm = 22.0 + progress * 20.7 + wobble
            ms_per_char = 60000.0 / (target_wpm * 5.0)
            length = 118 + (idx % 4) * 9
            duration_ms = int(round(length * ms_per_char))
            errors = max(1, int(round(6.5 - progress * 4.8 + (idx % 2))))

            hist: dict[str, dict[str, int]] = {}
            for ch in fast_letters:
                cp = str(ord(ch))
                t_val = int(round(390 - progress * 140 + (ord(ch) % 5) * 9))
                hist[cp] = {"h": 6 + (idx % 4), "m": 0, "t": max(210, t_val)}
            for ch in mid_letters:
                cp = str(ord(ch))
                t_val = int(round(470 - progress * 135 + (ord(ch) % 4) * 11))
                hist[cp] = {"h": 5 + (idx % 3), "m": 1 if (idx % 6 == 0) else 0, "t": max(270, t_val)}
            for ch in slow_letters:
                cp = str(ord(ch))
                t_val = int(round(590 - progress * 120 + (ord(ch) % 3) * 14))
                hist[cp] = {"h": 4 + (idx % 3), "m": 1 if (idx % 3 == 0) else 0, "t": max(340, t_val)}

            ts = now_ms - days_ago * 86400 * 1000 - (3 - sess_in_day) * 420 * 1000
            records.append(
                {
                    "l": "en-us",
                    "m": "generated",
                    "ts": int(ts),
                    "n": int(length),
                    "t": int(duration_ms),
                    "e": int(errors),
                    "h": hist,
                }
            )

    page.evaluate(
        """({ records, nowMs }) => new Promise((resolve, reject) => {
            try {
                localStorage.setItem("keybr.keytrace.syncVersion", "7");
                localStorage.setItem("keybr.keytrace.lastSyncedTs", String(nowMs));
            } catch (_) {}
            const req = indexedDB.open("history", 1);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains("history")) {
                    db.createObjectStore("history", { autoIncrement: true });
                }
            };
            req.onerror = () => reject(req.error);
            req.onsuccess = () => {
                const db = req.result;
                const tx = db.transaction("history", "readwrite");
                const store = tx.objectStore("history");
                store.clear();
                for (const rec of records) {
                    store.add(rec);
                }
                tx.oncomplete = () => { db.close(); resolve(); };
                tx.onerror = () => { db.close(); reject(tx.error); };
            };
        })""",
        {"records": records, "nowMs": now_ms},
    )
    print(f"  Seeded {len(records)} upward-trending en-us records into IndexedDB")


def capture_hero_practice(ctx: Any, base_url: str, lang: str, theme: str) -> None:
    hero_page = ctx.new_page()
    hero_page.set_viewport_size({"width": 1360, "height": 765})
    practice_url = f"{base_url}/" if lang == "zh" else f"{base_url}/en"
    hero_page.goto(practice_url, wait_until="networkidle")
    hero_page.locator('main [role="group"] button').first.wait_for(state="visible", timeout=15000)
    dismiss_tour_if_open(hero_page)

    btn_idx = 0 if lang == "zh" else 1
    lang_btn = hero_page.locator('main [role="group"] button').nth(btn_idx)
    if lang_btn.get_attribute("aria-pressed") != "true":
        lang_btn.click()
        hero_page.wait_for_timeout(500)

    if lang == "zh":
        select_quanpin_scheme(hero_page)
        seed_quanpin_history(hero_page)
        hero_page.reload(wait_until="networkidle")
        hero_page.locator('main [role="group"] button').first.wait_for(state="visible", timeout=15000)
        dismiss_tour_if_open(hero_page)

    hero_page.wait_for_function(
        """() => {
            const txt = document.querySelector('main')?.innerText || '';
            return /(输入速度|Speed):\\s*[1-9]\\d*\\.\\dwpm/.test(txt);
        }""",
        timeout=10000,
    )

    hero_page.wait_for_function(
        "() => document.querySelector('main section svg') !== null",
        timeout=10000,
    )
    hero_page.wait_for_timeout(400)
    focus_practice_textarea(hero_page)
    hero_page.wait_for_timeout(300)

    stats_preview = hero_page.evaluate(
        "() => (document.querySelector('main')?.innerText || '').slice(0, 140).replace(/\\s+/g, ' ')"
    )
    print(f"  Hero stats preview: {stats_preview!r}")

    hero_out = OUT_DIR / f"hero-practice-{lang}-{theme}.png"
    hero_page.screenshot(path=str(hero_out))
    print(f"  Saved {hero_out.name}")
    hero_page.close()


def capture_monitor_slices(page: Page, lang: str, theme: str) -> None:
    monitor_info = page.evaluate(
        """() => {
            const sec = document.querySelector('main > section');
            if (!sec) return null;
            const docRect = document.documentElement;
            const children = Array.from(sec.children).map((el, idx) => {
                const r = el.getBoundingClientRect();
                return {
                    idx,
                    tag: el.tagName,
                    cls: el.className || '',
                    text: (el.innerText || '').slice(0, 40).replace(/\\s+/g, ' '),
                    x: r.left + window.scrollX,
                    y: r.top + window.scrollY,
                    right: r.right + window.scrollX,
                    bottom: r.bottom + window.scrollY,
                    w: r.width,
                    h: r.height,
                };
            });
            const secRect = sec.getBoundingClientRect();
            return {
                fullH: docRect.scrollHeight,
                fullW: docRect.scrollWidth,
                sec: {
                    x: secRect.left + window.scrollX,
                    right: secRect.right + window.scrollX,
                },
                children,
            };
        }"""
    )

    if not monitor_info:
        raise RuntimeError("Could not find main > section on /keytrace")

    print("Monitor children:")
    for c in monitor_info["children"]:
        print(f"  [{c['idx']}] {c['tag']} y={c['y']:.0f}..{c['bottom']:.0f} ({c['w']:.0f}x{c['h']:.0f}) {c['text']!r}")

    mc = [c for c in monitor_info["children"] if c["h"] > 5]
    sec_x = monitor_info["sec"]["x"]
    sec_r = monitor_info["sec"]["right"]
    full_h = monitor_info["fullH"]

    def clamp_box(boxes: list[dict[str, float]], pad_x: float = 16.0, pad_y: float = 14.0) -> dict[str, float]:
        u = union_boxes(boxes)
        u["x"] = sec_x
        u["right"] = sec_r
        return pad_clip(u, pad_x=pad_x, pad_y=pad_y, max_w=1440.0, max_h=full_h)

    if len(mc) >= 11:
        monitor_slices = {
            "summary": clamp_box(mc[2:8]),
            "weak": clamp_box([mc[8]]),
            "apps": clamp_box([mc[9]]),
            "corrections": clamp_box([mc[10]]),
        }
    else:
        raise RuntimeError(f"Unexpected monitor child count: {len(mc)}")

    for slug, clip in monitor_slices.items():
        out_path = OUT_DIR / f"showcase-monitor-{slug}-{lang}-{theme}.png"
        page.screenshot(path=str(out_path), full_page=True, clip=clip)
        print(f"  Saved {out_path.name} clip={clip}")


def capture_variant(
    base_url: str,
    browser: Any,
    lang: str,
    theme: str,
    *,
    hero_only: bool = False,
    profile_refresh: bool = False,
) -> None:
    prefix = "" if lang == "zh" else "/en"
    locale = "zh-CN" if lang == "zh" else "en-US"
    print(f"\n=== Capturing variant: lang={lang}, theme={theme} ===")

    ctx = browser.new_context(
        locale=locale,
        viewport={"width": 1440, "height": 1000},
        device_scale_factor=2,
        color_scheme=theme,
    )

    # Stub third-party beacons
    ctx.route(
        re.compile(
            r"^https?://([^/]+\.)?(cloudflareinsights\.com|googletagmanager\.com|google-analytics\.com|consent\.cookiebot\.com|consentcdn\.cookiebot\.com|pub\.network|cdn-vitals\.com)/"
        ),
        lambda route: route.fulfill(status=204, body=""),
    )

    prefs_val = urllib.parse.quote(
        json.dumps({"color": theme, "font": "open-sans"}, separators=(",", ":"))
    )
    ctx.add_cookies(
        [
            {
                "name": "prefs",
                "value": prefs_val,
                "domain": "localhost",
                "path": "/",
                "sameSite": "Lax",
            }
        ]
    )

    page = ctx.new_page()

    try:
        if not profile_refresh:
            # 1) Visit /keytrace to sync telemetry into IndexedDB (and capture Monitor slices unless hero_only)
            monitor_url = f"{base_url}{prefix}/keytrace"
            page.goto(monitor_url, wait_until="networkidle")
            page.wait_for_function(
                """() => {
                    const txt = document.body.innerText || '';
                    return (txt.includes('44,767') || txt.includes('2,828') || txt.includes('16'))
                        && !txt.includes('加载中') && !txt.includes('Loading');
                }""",
                timeout=20000,
            )
            page.wait_for_timeout(400)

            sync_btn = page.locator("main button", has_text=re.compile(r"(同步到练习|Sync to Practice)")).first
            if sync_btn.count() > 0:
                sync_btn.click()
                page.wait_for_timeout(1600)

            if hero_only:
                capture_hero_practice(ctx, base_url, lang, theme)
                return

            capture_monitor_slices(page, lang, theme)

        # 2) Visit /profile and capture 4 English Profile slices (upward rising speed trend)
        profile_url = f"{base_url}{prefix}/profile"
        page.goto(profile_url, wait_until="networkidle")
        seed_english_history(page)
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(700)

        en_tab = page.locator('[data-profile-tabs="true"]').get_by_text(re.compile(r"^(英文练习|English)$")).first
        en_tab.wait_for(state="visible", timeout=10000)
        en_tab.click()
        page.wait_for_function(
            """() => {
                const tabs = document.querySelector('[data-profile-tabs="true"]');
                return tabs && tabs.getAttribute('data-active-tab') === 'en';
            }""",
            timeout=10000,
        )
        page.wait_for_timeout(700)

        profile_info = page.evaluate(
            """() => {
                const sec = document.querySelector('main > section');
                if (!sec) return null;
                const docRect = document.documentElement;
                // Find the container inside main > section with the most direct children (>= 6)
                let contentRoot = sec;
                for (const el of sec.querySelectorAll('div')) {
                    if (el.children.length > contentRoot.children.length) {
                        contentRoot = el;
                    }
                }
                const children = Array.from(contentRoot.children).map((el, idx) => {
                    const r = el.getBoundingClientRect();
                    return {
                        idx,
                        tag: el.tagName,
                        cls: el.className || '',
                        text: (el.innerText || '').slice(0, 48).replace(/\\s+/g, ' '),
                        x: r.left + window.scrollX,
                        y: r.top + window.scrollY,
                        right: r.right + window.scrollX,
                        bottom: r.bottom + window.scrollY,
                        w: r.width,
                        h: r.height,
                        hasSvg: el.querySelectorAll('svg').length,
                    };
                });
                const secRect = sec.getBoundingClientRect();
                const tabRowEl = sec.children[1]?.firstElementChild;
                const tabRowRect = tabRowEl ? tabRowEl.getBoundingClientRect() : null;
                return {
                    fullH: docRect.scrollHeight,
                    sec: {
                        x: secRect.left + window.scrollX,
                        right: secRect.right + window.scrollX,
                    },
                    tabRow: tabRowRect ? {
                        x: tabRowRect.left + window.scrollX,
                        y: tabRowRect.top + window.scrollY,
                        right: tabRowRect.right + window.scrollX,
                        bottom: tabRowRect.bottom + window.scrollY,
                        h: tabRowRect.height,
                    } : null,
                    children,
                };
            }"""
        )

        if not profile_info:
            raise RuntimeError("Could not find main > section on /profile")

        print("Profile visible children:")
        pc = [
            c
            for c in profile_info["children"]
            if c["h"] > 8 and c["tag"] != "SCRIPT" and "Explainer" not in c["cls"]
        ]
        for c in pc:
            print(
                f"  [{c['idx']}] {c['tag']} y={c['y']:.0f}..{c['bottom']:.0f} ({c['w']:.0f}x{c['h']:.0f}) svgs={c['hasSvg']} {c['text']!r}"
            )

        p_sec_x = profile_info["sec"]["x"]
        p_sec_r = profile_info["sec"]["right"]
        p_full_h = profile_info["fullH"]

        def p_clamp(boxes: list[dict[str, float]]) -> dict[str, float]:
            u = union_boxes(boxes)
            u["x"] = p_sec_x
            u["right"] = p_sec_r
            return pad_clip(u, pad_x=16.0, pad_y=14.0, max_w=1440.0, max_h=p_full_h)

        def find_idx(patterns: list[str]) -> int | None:
            for i, c in enumerate(pc):
                if any(p in c["text"] for p in patterns):
                    return i
            return None

        def find_figure_idx(prefixes: list[str]) -> int | None:
            for i, c in enumerate(pc):
                if c["tag"] == "FIGURE" and any(c["text"].startswith(p) for p in prefixes):
                    return i
            return None

        def find_figure_range(start_prefixes: list[str], end_prefixes: list[str]) -> list[dict[str, float]]:
            s_i = find_figure_idx(start_prefixes)
            e_i = find_figure_idx(end_prefixes)
            if s_i is not None and e_i is not None and e_i >= s_i:
                return pc[s_i : e_i + 1]
            if s_i is not None:
                return [pc[s_i]]
            return []

        # Summary: Tab row + SyncBar + All-Time Summary + Today Summary + Accuracy Streaks
        summary_boxes: list[dict[str, float]] = []
        if profile_info.get("tabRow") and profile_info["tabRow"]["h"] > 10:
            summary_boxes.append(profile_info["tabRow"])
        idx_sync = find_idx(["同步日常数据", "SYNC KEYTRACE", "Sync Daily"])
        idx_alltime = find_idx(["总统计数据", "All Time Statistics", "All-Time"])
        idx_today = find_idx(["今日统计数据", "Statistics for Today", "Today"])
        idx_streaks = find_idx(["精确度记录", "Accuracy Streaks"])
        for idx_item in [idx_sync, idx_alltime, idx_today, idx_streaks]:
            if idx_item is not None:
                summary_boxes.append(pc[idx_item])
                if pc[idx_item]["h"] < 60 and idx_item + 1 < len(pc):
                    summary_boxes.append(pc[idx_item + 1])
        if not summary_boxes:
            summary_boxes = pc[0:5]

        mastery_boxes = find_figure_range(
            ["学习进度概览", "Learning Progress Overview"],
            ["键位掌握度", "Key Mastery"],
        )
        trends_boxes = find_figure_range(
            ["打字速度", "Typing Speed"],
            ["键位输入速度", "Key Typing Speed"],
        )
        cal_boxes = find_figure_range(
            ["按键频率点位分布图", "Key Frequency Heatmap"],
            ["练习日历", "Practice Calendar"],
        )

        if not mastery_boxes or not trends_boxes or not cal_boxes:
            raise RuntimeError(
                f"Failed to resolve profile figure ranges: mastery={len(mastery_boxes)} trends={len(trends_boxes)} cal={len(cal_boxes)}"
            )

        profile_slices = {
            "summary": p_clamp(summary_boxes),
            "mastery": p_clamp(mastery_boxes),
            "trends": p_clamp(trends_boxes),
            "calendar": p_clamp(cal_boxes),
        }

        for slug, clip in profile_slices.items():
            out_path = OUT_DIR / f"showcase-profile-{slug}-{lang}-{theme}.png"
            page.screenshot(path=str(out_path), full_page=True, clip=clip)
            print(f"  Saved {out_path.name} clip={clip}")

        # 3) Capture Hero Practice screenshot (all variants unless profile_refresh && lang == 'zh')
        if not (profile_refresh and lang == "zh"):
            capture_hero_practice(ctx, base_url, lang, theme)
    finally:
        ctx.close()


def crop_desktop_screenshot() -> None:
    src_path = ORIG_DIR / "SnowShot_2026-12-01_16-04-58.png"
    dst_path = OUT_DIR / "desktop-main-hud-dark.png"
    im = Image.open(src_path)
    cropped = im.crop((84, 56, 1316, 644))
    cropped.save(dst_path)
    print(f"Saved {dst_path.name}: {cropped.size}")


def main() -> None:
    hero_zh_only = "--hero-zh-only" in sys.argv[1:]
    profile_refresh = "--profile-refresh" in sys.argv[1:]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    server_entry = KEYBR_ROOT / "root" / "index.js"
    if not server_entry.exists():
        raise FileNotFoundError(f"Missing server entry: {server_entry}")
    if not KEYTRACE_EVENTS.exists():
        raise FileNotFoundError(f"Missing real keytrace events dir: {KEYTRACE_EVENTS}")

    http_port = find_free_port()
    ws_port = find_free_port()
    while ws_port == http_port:
        ws_port = find_free_port()

    with tempfile.TemporaryDirectory(prefix="keytrace_site_shots_") as tmp:
        tmp_path = Path(tmp)
        tmp_data = tmp_path / "data"
        orig_data = KEYBR_ROOT / "data"
        if orig_data.exists():
            shutil.copytree(orig_data, tmp_data)
        else:
            tmp_data.mkdir(parents=True, exist_ok=True)

        db_file = tmp_data / "keybr.sqlite"

        env = os.environ.copy()
        env.update(
            {
                "NODE_ENV": "production",
                "SERVER_HOST": "127.0.0.1",
                "SERVER_PORT": str(http_port),
                "SERVER_PORT_WS": str(ws_port),
                "APP_URL": f"http://localhost:{http_port}/",
                "COOKIE_SECURE": "false",
                "COOKIE_DOMAIN": "localhost",
                "DATABASE_CLIENT": "sqlite",
                "DATABASE_FILENAME": str(db_file),
                "DATA_DIR": str(tmp_data),
                "KEYTRACE_EVENTS_DIR": str(KEYTRACE_EVENTS),
                "MAIL_DOMAIN": "localhost",
                "MAIL_KEY": "dummy",
            }
        )

        creationflags = subprocess.CREATE_NEW_PROCESS_GROUP if sys.platform == "win32" else 0
        proc = subprocess.Popen(
            ["node", "--experimental-sqlite", str(server_entry)],
            cwd=str(KEYBR_ROOT),
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            creationflags=creationflags,
        )

        try:
            base_url = f"http://localhost:{http_port}"
            wait_for_server(f"{base_url}/", timeout=25.0)
            print(f"Isolated keytrace-web server ready at {base_url}")

            if not hero_zh_only and not profile_refresh:
                crop_desktop_screenshot()

            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                try:
                    langs = ("zh",) if hero_zh_only else ("zh", "en")
                    for lang in langs:
                        for theme in ("dark", "light"):
                            capture_variant(
                                base_url,
                                browser,
                                lang,
                                theme,
                                hero_only=hero_zh_only,
                                profile_refresh=profile_refresh,
                            )
                finally:
                    browser.close()
        finally:
            kill_process_tree(proc.pid)

    print("\n=== Verification Summary ===")
    files = sorted(OUT_DIR.glob("*.png"))
    print(f"Total PNG files in {OUT_DIR}: {len(files)}")
    for f in files:
        with Image.open(f) as im:
            print(f"  {f.name:48s} {im.size[0]}x{im.size[1]} ({f.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
