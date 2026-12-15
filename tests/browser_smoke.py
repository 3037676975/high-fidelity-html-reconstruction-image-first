"""Optional end-to-end checks. Requires Playwright and its Chromium installation."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT
DEMO = SITE / "案例1" / "index.html"


def main():
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        out = Path(folder)
        browser = pw.chromium.launch()
        page = browser.new_page(reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        assert (SITE / "index.html").is_file()
        assert DEMO.is_file() and (DEMO.parent / "style.css").is_file()
        page.goto(DEMO.as_uri())
        for width in [320, 390, 620, 621, 768, 900, 901, 1024, 1180, 1181, 1280, 1440, 1491, 1920]:
            page.set_viewport_size({"width": width, "height": 844})
            assert page.evaluate("document.documentElement.scrollWidth") == width, width
            assert page.locator("img").evaluate_all("imgs => imgs.every(img => img.naturalWidth > 0)")
        page.set_viewport_size({"width": 390, "height": 844})
        page.get_by_role("link", name="Explore Solutions", exact=False).click()
        assert page.url.endswith("#solutions")
        page.goto(DEMO.as_uri())
        page.evaluate("document.fonts.ready")
        page.screenshot(path=out / "baseline.png", animations="disabled", caret="hide")
        subprocess.run([sys.executable, ROOT / "scripts" / "verify_render.py",
                        "--reference", out / "baseline.png", "--html", DEMO,
                        "--out-dir", out, "--max-diff-ratio", "0"], check=True)
        metrics = json.loads((out / "comparison.json").read_text(encoding="utf-8"))
        assert metrics["passed"] and metrics["changed_pixels"] == 0
        page.goto((out / "comparison.html").as_uri())
        assert page.evaluate("document.documentElement.scrollWidth") == 390
        assert page.locator("img").evaluate_all("imgs => imgs.every(img => img.naturalWidth > 0)")
        page.get_by_role("slider").press("ArrowRight")
        assert page.locator("#stage").evaluate("el => el.style.getPropertyValue('--cut')") == "51%"
        page.get_by_role("button", name="差异标记").click()
        assert page.locator("#diff").is_visible() and not page.locator("#base").is_visible()
        page.get_by_role("button", name="左右并排").click()
        page.get_by_role("checkbox").check()
        assert page.locator("#base").evaluate("img => img.clientWidth") == 780
        # A 2× reference must render the mobile layout at 390 CSS px, not 780.
        retina = browser.new_page(viewport={"width": 390, "height": 844},
                                  device_scale_factor=2, reduced_motion="reduce")
        retina.goto(DEMO.as_uri())
        retina.evaluate("document.fonts.ready")
        retina.screenshot(path=out / "retina.png", animations="disabled", caret="hide")
        subprocess.run([sys.executable, ROOT / "scripts" / "verify_render.py",
                        "--reference", out / "retina.png", "--html", DEMO, "--dpr", "2",
                        "--out-dir", out / "retina", "--threshold", "0", "--max-diff-ratio", "0"],
                       check=True)
        assert not errors, errors
        browser.close()
        print("Demo layout, local capture and interactive report checks passed.")


if __name__ == "__main__":
    main()
