#!/usr/bin/env python3
"""Fast, concurrent Cloudflare Web Analytics + GitHub traffic reporter for KeyTrace.

Usage:
  python scripts/check-traffic.py                     # Today (CST) + sessions
  python scripts/check-traffic.py --range yesterday   # Yesterday (CST) + sessions
  python scripts/check-traffic.py --range 7d          # Last 8 days trend + summary
  python scripts/check-traffic.py --range all         # Today + Yesterday + 7d + GitHub
  python scripts/check-traffic.py --github            # Include GitHub stars & release downloads
  python scripts/check-traffic.py --json              # Output raw JSON
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import subprocess
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ACCOUNT_TAG = "06d76175ebf1805c6338ca11b8b77047"
SITE_TAG = "4a95dd64b7654939aa3b86c46ad08bbe"
CST = timezone(timedelta(hours=8))
STATS_API_URL = "https://keytrace.me/api/stats"
SECRET_FILE = Path(__file__).resolve().parent.parent / ".stats-secret.local"
GITHUB_REPOS = [
    "428581985-cyber/keytrace-web",
    "428581985-cyber/keytrace",
]


def cst_range_to_utc(range_name: str) -> tuple[str, str, str]:
    now_cst = datetime.now(CST)
    today_start_cst = now_cst.replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow_start_cst = today_start_cst + timedelta(days=1)

    if range_name == "today":
        start_cst, end_cst = today_start_cst, tomorrow_start_cst
        label = f"今日 ({today_start_cst.strftime('%Y-%m-%d')} 截至 {now_cst.strftime('%H:%M')} CST)"
    elif range_name == "yesterday":
        start_cst = today_start_cst - timedelta(days=1)
        end_cst = today_start_cst
        label = f"昨日 ({start_cst.strftime('%Y-%m-%d')} 全天 CST)"
    elif range_name == "7d":
        start_cst = today_start_cst - timedelta(days=7)
        end_cst = tomorrow_start_cst
        label = f"近 8 天 ({start_cst.strftime('%Y-%m-%d')} ~ {today_start_cst.strftime('%Y-%m-%d')} CST)"
    else:
        raise ValueError(f"Unsupported range: {range_name}")

    start_utc = start_cst.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    end_utc = end_cst.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return start_utc, end_utc, label


def run_cf_sql(sql: str, start_utc: str, end_utc: str, retries: int = 2) -> list[dict[str, Any]]:
    cmd = [
        "cf",
        "analytics",
        "sql",
        "post",
        "--scope-account-tag",
        ACCOUNT_TAG,
        "--time-range-start",
        start_utc,
        "--time-range-end",
        end_utc,
        "--query",
        sql,
    ]
    last_err = ""
    for _ in range(retries):
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            shell=True,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            try:
                payload = json.loads(proc.stdout)
                return payload.get("data", [])
            except json.JSONDecodeError as e:
                last_err = f"JSON parse error: {e}"
        else:
            last_err = (proc.stderr or proc.stdout).strip()[:200]
    raise RuntimeError(f"cf sql failed: {last_err}")


def fetch_github_repo(repo: str) -> dict[str, Any]:
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "keytrace-traffic-script"}
    req = urllib.request.Request(f"https://api.github.com/repos/{repo}", headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        info = json.loads(resp.read().decode("utf-8"))
    req_rel = urllib.request.Request(
        f"https://api.github.com/repos/{repo}/releases?per_page=15", headers=headers
    )
    with urllib.request.urlopen(req_rel, timeout=10) as resp:
        rels = json.loads(resp.read().decode("utf-8"))
    total_dl = 0
    latest_tag = rels[0]["tag_name"] if rels else None
    latest_dl = 0
    for idx, rel in enumerate(rels):
        dl = sum(a.get("download_count", 0) for a in rel.get("assets", []))
        total_dl += dl
        if idx == 0:
            latest_dl = dl
    return {
        "repo": repo,
        "stars": info.get("stargazers_count", 0),
        "forks": info.get("forks_count", 0),
        "open_issues": info.get("open_issues_count", 0),
        "releases": len(rels),
        "latest_tag": latest_tag,
        "latest_downloads": latest_dl,
        "total_release_downloads": total_dl,
    }


def group_sessions(events: list[dict[str, Any]], gap_minutes: int = 60) -> list[dict[str, Any]]:
    """Reconstruct approximate single-visit sessions from chronological events."""
    ordered = sorted(events, key=lambda r: r["time_cst"])
    sessions: list[dict[str, Any]] = []

    for ev in ordered:
        t = datetime.strptime(ev["time_cst"], "%Y-%m-%d %H:%M:%S")
        sig = (
            ev.get("clientCountryCode", ""),
            ev.get("deviceType", ""),
            ev.get("userAgentOs", ""),
            ev.get("userAgentBrowser", ""),
        )
        matched = None
        for s in reversed(sessions):
            if s["_sig"] == sig and (t - s["_last_dt"]).total_seconds() <= gap_minutes * 60:
                matched = s
                break
        step = f"{ev.get('requestHost', '')}{ev.get('requestPath', '')}"
        if matched is None:
            sessions.append(
                {
                    "_sig": sig,
                    "_start_dt": t,
                    "_last_dt": t,
                    "start_cst": ev["time_cst"],
                    "end_cst": ev["time_cst"],
                    "duration_sec": 0,
                    "country": sig[0],
                    "device": sig[1],
                    "os": sig[2],
                    "browser": sig[3],
                    "referer": ev.get("refererHost", "") or "(direct)",
                    "steps": [step],
                }
            )
        else:
            matched["_last_dt"] = t
            matched["end_cst"] = ev["time_cst"]
            matched["duration_sec"] = int((t - matched["_start_dt"]).total_seconds())
            matched["steps"].append(step)

    for s in sessions:
        s.pop("_sig", None)
        s.pop("_start_dt", None)
        s.pop("_last_dt", None)
    return list(reversed(sessions))


def format_duration(sec: int) -> str:
    if sec <= 0:
        return "单页(未知)"
    if sec < 60:
        return f"{sec}s"
    m, s = divmod(sec, 60)
    if m < 60:
        return f"{m}m{s:02d}s"
    h, m = divmod(m, 60)
    return f"{h}h{m:02d}m"


def query_window(range_name: str, include_events: bool = True) -> dict[str, Any]:
    start_utc, end_utc, label = cst_range_to_utc(range_name)
    queries = {
        "by_host": (
            f"SELECT requestHost, SUM(sampleInterval) AS pageviews "
            f"FROM events.rumPageloadEvents WHERE siteTag = '{SITE_TAG}' AND bot = 0 "
            f"GROUP BY requestHost ORDER BY pageviews DESC LIMIT 10"
        ),
        "daily_cst": (
            f"SELECT toDate(timestamp + INTERVAL 8 HOUR) AS day_cst, requestHost, SUM(sampleInterval) AS pageviews "
            f"FROM events.rumPageloadEvents WHERE siteTag = '{SITE_TAG}' AND bot = 0 "
            f"GROUP BY day_cst, requestHost ORDER BY day_cst ASC, requestHost ASC LIMIT 100"
        ),
        "paths": (
            f"SELECT requestHost, requestPath, SUM(sampleInterval) AS pageviews "
            f"FROM events.rumPageloadEvents WHERE siteTag = '{SITE_TAG}' AND bot = 0 "
            f"GROUP BY requestHost, requestPath ORDER BY pageviews DESC LIMIT 15"
        ),
        "referers": (
            f"SELECT refererHost, SUM(sampleInterval) AS pageviews "
            f"FROM events.rumPageloadEvents WHERE siteTag = '{SITE_TAG}' AND bot = 0 "
            f"GROUP BY refererHost ORDER BY pageviews DESC LIMIT 15"
        ),
        "countries": (
            f"SELECT clientCountryCode, SUM(sampleInterval) AS pageviews "
            f"FROM events.rumPageloadEvents WHERE siteTag = '{SITE_TAG}' AND bot = 0 "
            f"GROUP BY clientCountryCode ORDER BY pageviews DESC LIMIT 15"
        ),
        "devices": (
            f"SELECT deviceType, userAgentOs, userAgentBrowser, SUM(sampleInterval) AS pageviews "
            f"FROM events.rumPageloadEvents WHERE siteTag = '{SITE_TAG}' AND bot = 0 "
            f"GROUP BY deviceType, userAgentOs, userAgentBrowser ORDER BY pageviews DESC LIMIT 15"
        ),
    }
    if include_events:
        queries["events"] = (
            f"SELECT timestamp + INTERVAL 8 HOUR AS time_cst, requestHost, requestPath, "
            f"navigationType, refererHost, clientCountryCode, deviceType, userAgentOs, userAgentBrowser "
            f"FROM events.rumPageloadEvents WHERE siteTag = '{SITE_TAG}' AND bot = 0 "
            f"ORDER BY timestamp DESC LIMIT 120"
        )

    results: dict[str, Any] = {"range": range_name, "label": label, "utc_window": [start_utc, end_utc]}
    with concurrent.futures.ThreadPoolExecutor(max_workers=len(queries)) as pool:
        future_map = {
            pool.submit(run_cf_sql, sql, start_utc, end_utc): key for key, sql in queries.items()
        }
        for fut in concurrent.futures.as_completed(future_map):
            key = future_map[fut]
            try:
                results[key] = fut.result()
            except Exception as exc:
                results[key] = {"error": str(exc)}

    by_host = results.get("by_host", [])
    results["total_pv"] = sum(r.get("pageviews", 0) for r in by_host) if isinstance(by_host, list) else 0
    if include_events and isinstance(results.get("events"), list):
        results["sessions"] = group_sessions(results["events"])
    return results


def print_report(data: dict[str, Any], github: list[dict[str, Any]] | None = None) -> None:
    print(f"=== KeyTrace 流量快报 | {data['label']} ===")
    by_host = data.get("by_host", [])
    host_str = " | ".join(f"{r['requestHost']}: {r['pageviews']}" for r in by_host) if isinstance(by_host, list) else ""
    print(f"总 PV: {data['total_pv']}  ({host_str})")

    daily = data.get("daily_cst", [])
    if isinstance(daily, list) and len({r["day_cst"] for r in daily}) > 1:
        print("\n[按日趋势 (CST)]")
        by_day: dict[str, dict[str, int]] = {}
        for r in daily:
            d = by_day.setdefault(r["day_cst"], {"site": 0, "app": 0})
            if r["requestHost"].startswith("app."):
                d["app"] += r["pageviews"]
            else:
                d["site"] += r["pageviews"]
        for day, vals in sorted(by_day.items()):
            print(f"  {day}  合计 {vals['site'] + vals['app']:>3}  (官网 {vals['site']:>2} | 应用 {vals['app']:>2})")

    paths = data.get("paths", [])
    if isinstance(paths, list) and paths:
        print("\n[热门页面]")
        for r in paths[:8]:
            print(f"  {r['pageviews']:>3}  {r['requestHost']}{r['requestPath']}")

    refs = data.get("referers", [])
    if isinstance(refs, list) and refs:
        print("\n[来源渠道]")
        for r in refs[:8]:
            host = r["refererHost"] or "(direct / App跳转)"
            print(f"  {r['pageviews']:>3}  {host}")

    countries = data.get("countries", [])
    if isinstance(countries, list) and countries:
        c_str = " · ".join(f"{r['clientCountryCode']}:{r['pageviews']}" for r in countries[:8])
        print(f"\n[地区分布] {c_str}")

    sessions = data.get("sessions", [])
    if isinstance(sessions, list) and sessions:
        print(f"\n[推算独立会话 ({len(sessions)} 组，按时间倒序)]")
        for s in sessions[:15]:
            t_short = s["start_cst"][5:16]
            dur = format_duration(s["duration_sec"])
            path_preview = " -> ".join(s["steps"][:4])
            if len(s["steps"]) > 4:
                path_preview += f" (+{len(s['steps']) - 4})"
            print(
                f"  {t_short} | {dur:<9} | {s['country']:<2} {s['os']}/{s['browser']} "
                f"| {len(s['steps'])}页 | {path_preview}"
            )

    if github:
        print("\n[GitHub 仓库概况]")
        for g in github:
            if "error" in g:
                print(f"  {g['repo']}: error ({g['error']})")
            else:
                print(
                    f"  {g['repo']}: ★ {g['stars']} | Releases {g['releases']} "
                    f"(最新 {g['latest_tag']}: {g['latest_downloads']} dl) | 累计下载 {g['total_release_downloads']}"
                )


def fetch_d1_stats(days: int = 14, anon_id: str | None = None) -> dict[str, Any]:
    if not SECRET_FILE.exists():
        return {"error": f"missing secret file: {SECRET_FILE.name}"}
    secret = SECRET_FILE.read_text(encoding="utf-8").strip()
    url = f"{STATS_API_URL}?days={days}"
    if anon_id:
        url = f"{STATS_API_URL}?anon_id={anon_id}"
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {secret}",
            "Accept": "application/json",
            "User-Agent": "keytrace-traffic-script",
        },
    )
    with urllib.request.urlopen(req, timeout=12) as resp:
        return json.loads(resp.read().decode("utf-8"))


def print_d1_report(d1: dict[str, Any]) -> None:
    if not d1 or "error" in d1:
        print(f"\n[D1 真实练字与留存] 暂不可用 ({d1.get('error', 'unknown') if d1 else 'empty'})")
        return
    if "events" in d1 and "anon_id" in d1:
        print(f"\n=== 单用户轨迹 | {d1['anon_id']} (最近 {len(d1['events'])} 条) ===")
        for ev in d1["events"]:
            dur = f"{ev['duration_sec']}s" if ev.get("duration_sec") else "-"
            mode = ev.get("mode") or "-"
            print(
                f"  {ev['time_cst']} | {ev['host']:<15} | {ev['event']:<15} "
                f"| mode={mode:<7} | dur={dur:<5} | {ev.get('country','')} {ev.get('os','')}"
            )
        return

    f = d1.get("funnel", {})
    ret = d1.get("retention", {})
    print(f"\n=== D1 真实练字转化与留存 (近 {d1.get('window_days', 14)} 天) ===")
    print(
        f"官网 UV: {f.get('site_uv', 0)} -> 点「在线练习」: {f.get('cta_practice_uv', 0)} ({f.get('site_to_cta_pct', 0)}%) "
        f"| 点下载: {f.get('cta_download_uv', 0)}"
    )
    print(
        f"练习页 UV: {f.get('app_uv', 0)} -> 真实打完≥1局: {f.get('activated_typists', 0)} ({f.get('app_to_activated_pct', 0)}%) "
        f"| 累计完成 {f.get('total_lessons', 0)} 局 ({f.get('total_practice_min', 0)} 分钟)"
    )
    print(
        f"历史累计真实练字人数: {ret.get('all_time_typists', 0)} "
        f"| ≥2天回访: {ret.get('multi_day_typists', 0)} "
        f"| ≥3天: {ret.get('loyal_3d_typists', 0)} "
        f"| ≥7天: {ret.get('loyal_7d_typists', 0)}"
    )
    modes = d1.get("modes", [])
    if modes:
        m_str = " · ".join(f"{m['mode'] or 'other'}:{m['lessons']}局/{m['typists']}人" for m in modes)
        print(f"模式分布: {m_str}")
    top_users = d1.get("top_users", [])
    if top_users:
        print("\n[长期活跃匿名用户 Top 10]")
        for u in top_users[:10]:
            print(
                f"  {u['anon_id']:<18} | {u['active_days']}天 ({u['first_day']}~{u['last_day']}) "
                f"| {u['lessons']}局/{u['practice_min']}m | {u['modes']} | {u['country']} {u['os']}"
            )


def main() -> None:
    parser = argparse.ArgumentParser(description="KeyTrace Cloudflare & GitHub traffic checker")
    parser.add_argument(
        "--range",
        choices=["today", "yesterday", "7d"],
        default="today",
        help="Time window in CST (default: today)",
    )
    parser.add_argument("--no-sessions", action="store_true", help="Skip raw event/session list")
    parser.add_argument("--github", action="store_true", help="Include GitHub stars & release downloads")
    parser.add_argument("--d1", action="store_true", help="Include D1 conversion, retention & typist stats")
    parser.add_argument("--d1-days", type=int, default=14, help="D1 lookback days (default: 14)")
    parser.add_argument("--user", type=str, default=None, help="Inspect single anonymous user timeline (D1)")
    parser.add_argument("--json", action="store_true", help="Output JSON")
    args = parser.parse_args()

    sys.stdout.reconfigure(encoding="utf-8")
    if args.user:
        d1_user = fetch_d1_stats(anon_id=args.user)
        if args.json:
            print(json.dumps(d1_user, ensure_ascii=False, indent=2))
        else:
            print_d1_report(d1_user)
        return

    data = query_window(args.range, include_events=not args.no_sessions)
    github_data: list[dict[str, Any]] | None = None
    if args.github:
        github_data = []
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            futs = {pool.submit(fetch_github_repo, r): r for r in GITHUB_REPOS}
            for fut in concurrent.futures.as_completed(futs):
                repo = futs[fut]
                try:
                    github_data.append(fut.result())
                except Exception as exc:
                    github_data.append({"repo": repo, "error": str(exc)})
        github_data.sort(key=lambda x: x["repo"])

    d1_data: dict[str, Any] | None = None
    if args.d1:
        try:
            d1_data = fetch_d1_stats(days=args.d1_days)
        except Exception as exc:
            d1_data = {"error": str(exc)}

    if args.json:
        out: dict[str, Any] = {"traffic": data}
        if github_data is not None:
            out["github"] = github_data
        if d1_data is not None:
            out["d1"] = d1_data
        print(json.dumps(out, ensure_ascii=False, indent=2))
    else:
        print_report(data, github_data)
        if d1_data is not None:
            print_d1_report(d1_data)


if __name__ == "__main__":
    main()
