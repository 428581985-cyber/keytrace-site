from pathlib import Path
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright

ROOT = Path(r"C:\Users\Gordo\Project\keytrace-site")
PUBLIC_DIR = ROOT / "public"
SCREENSHOTS_DIR = PUBLIC_DIR / "screenshots"
SVG_PATH = PUBLIC_DIR / "keytrace.svg"


def generate_og_cover() -> None:
    src = SCREENSHOTS_DIR / "hero-practice-zh-dark.png"
    dst = PUBLIC_DIR / "og-cover.jpg"
    if not src.exists():
        raise FileNotFoundError(f"Missing source hero PNG for OG cover: {src}")
    with Image.open(src) as img:
        rgb = img.convert("RGB")
        fitted = ImageOps.fit(rgb, (1200, 630), method=Image.Resampling.LANCZOS, centering=(0.5, 0.0))
        fitted.save(dst, "JPEG", quality=88, optimize=True)
    print(f"Generated {dst.name}: {dst.stat().st_size / 1024:.1f} KB (1200x630)")


def render_favicons() -> None:
    svg_text = SVG_PATH.read_text(encoding="utf-8")
    favicon_path = PUBLIC_DIR / "favicon-32x32.png"
    apple_path = PUBLIC_DIR / "apple-touch-icon.png"

    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            page = browser.new_page(viewport={"width": 32, "height": 32}, device_scale_factor=1)
            page.set_content(
                f"""<!doctype html><html><body style="margin:0;background:transparent;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
                <div style="width:32px;height:32px;">{svg_text}</div></body></html>"""
            )
            page.evaluate("() => { const s = document.querySelector('svg'); s.setAttribute('width','32'); s.setAttribute('height','32'); }")
            page.screenshot(path=str(favicon_path), omit_background=True)
            page.close()

            page = browser.new_page(viewport={"width": 180, "height": 180}, device_scale_factor=1)
            page.set_content(
                f"""<!doctype html><html><body style="margin:0;background:#121212;width:180px;height:180px;display:flex;align-items:center;justify-content:center;">
                <div style="width:152px;height:152px;">{svg_text}</div></body></html>"""
            )
            page.evaluate("() => { const s = document.querySelector('svg'); s.setAttribute('width','152'); s.setAttribute('height','152'); }")
            page.screenshot(path=str(apple_path), omit_background=False)
            page.close()
        finally:
            browser.close()

    for p_out, expected_size in [(favicon_path, (32, 32)), (apple_path, (180, 180))]:
        with Image.open(p_out) as im:
            assert im.size == expected_size, f"{p_out.name} size {im.size} != {expected_size}"
    print(f"Generated {favicon_path.name} ({favicon_path.stat().st_size} B) & {apple_path.name} ({apple_path.stat().st_size} B)")


def convert_screenshots_to_webp() -> None:
    png_files = sorted(SCREENSHOTS_DIR.glob("*.png"))
    if not png_files:
        raise RuntimeError(f"No PNG screenshots found in {SCREENSHOTS_DIR}")

    total_png_bytes = 0
    total_webp_bytes = 0
    converted: list[tuple[Path, Path]] = []

    for png_path in png_files:
        webp_path = png_path.with_suffix(".webp")
        total_png_bytes += png_path.stat().st_size
        with Image.open(png_path) as img:
            src_size = img.size
            out_img = img.convert("RGBA") if img.mode in ("RGBA", "LA", "P") else img.convert("RGB")
            out_img.save(webp_path, "WEBP", quality=84, method=6)
        with Image.open(webp_path) as check_im:
            assert check_im.size == src_size, f"{webp_path.name} dimension mismatch: {check_im.size} != {src_size}"
        total_webp_bytes += webp_path.stat().st_size
        converted.append((png_path, webp_path))

    savings_pct = (1.0 - total_webp_bytes / total_png_bytes) * 100.0
    print(
        f"Converted {len(converted)} PNG -> WebP: "
        f"{total_png_bytes / (1024 * 1024):.2f} MB -> {total_webp_bytes / (1024 * 1024):.2f} MB "
        f"(-{savings_pct:.1f}%)"
    )
    if savings_pct < 50.0:
        raise RuntimeError(f"WebP savings below expected threshold: {savings_pct:.1f}%")

    for png_path, _ in converted:
        png_path.unlink()
    remaining_pngs = list(SCREENSHOTS_DIR.glob("*.png"))
    assert len(remaining_pngs) == 0, f"Unexpected PNGs left behind: {remaining_pngs}"
    print(f"Removed {len(converted)} PNGs from public/screenshots/; WebP count = {len(list(SCREENSHOTS_DIR.glob('*.webp')))}")


if __name__ == "__main__":
    generate_og_cover()
    render_favicons()
    convert_screenshots_to_webp()
