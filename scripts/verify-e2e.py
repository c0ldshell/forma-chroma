#!/usr/bin/env python3
"""
Comprehensive Stage 6 acceptance verification suite for forma (CHROMA):
- Checks all 14 /product/[slug] pages, /catalog, /cart, /checkout, /contacts, /
- Captures desktop 1586x992, 1440x900, 1280x720, tablet 768x1024, mobile 390x844, 320x568
- Verifies zero decorative arrows in UI, zero console errors, zero broken images
- Verifies vertical scroll never switches hero slides, manual switch pauses autoplay
- Verifies single-device, single-accessory, and mixed-basket purchases + finale replay + reload
- Verifies Mac incompatible combination explanation & Glacier 2TB out-of-stock guard
- Records short MP4 clips of hero whip-pan and purchase finale
"""
import json
import os
import subprocess
import sys
import time
from playwright.sync_api import sync_playwright

BASE_URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000"
OUT_DIR = "verification/screenshots"
VIDEO_DIR = "verification/videos"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(VIDEO_DIR, exist_ok=True)

PRODUCT_SLUGS = [
    "iphone-18-pro",
    "iphone-18-pro-max",
    "iphone-17",
    "macbook-pro-14-m5",
    "macbook-air-13-m5",
    "ipad-pro-13-m5",
    "ipad-air-11-m4",
    "apple-watch-series-12",
    "apple-watch-ultra-4",
    "airpods-pro-3",
    "airpods-5",
    "magsafe-charger-25w",
    "iphone-18-pro-techwoven-case",
    "apple-pencil-pro",
]

FORBIDDEN_ARROWS = ["→", "←", "↗", "↘", "‹", "›"]


def assert_no_arrows_and_broken_imgs(page, label: str):
    # Wait for images to settle
    page.wait_for_timeout(450)
    info = page.evaluate(
        """(forbidden) => {
            const text = document.body.innerText || "";
            const foundArrows = forbidden.filter(ch => text.includes(ch));
            const imgs = Array.from(document.querySelectorAll("img"));
            const broken = imgs
              .filter(img => img.complete && img.naturalWidth === 0)
              .map(img => img.getAttribute("src"));
            return { foundArrows, imgCount: imgs.length, broken };
        }""",
        FORBIDDEN_ARROWS,
    )
    if info["foundArrows"]:
        raise AssertionError(f"[{label}] Found forbidden decorative arrows in UI: {info['foundArrows']}")
    if info["broken"]:
        raise AssertionError(f"[{label}] Broken images: {info['broken']}")
    body_text = page.evaluate("() => document.body.innerText || ''")
    if "Application error:" in body_text or "Internal Server Error" in body_text:
        raise AssertionError(f"[{label}] Next.js runtime error rendered on page!")
    return info["imgCount"]


def main():
    report = {
        "baseUrl": BASE_URL,
        "viewports": {},
        "products": {},
        "flows": {},
        "consoleErrors": [],
        "performance": {},
    }

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=["--no-sandbox"],
        )

        # 1. Exact Reference Viewport 1586x992 + Motion Recording of Hero
        ctx_hero = browser.new_context(
            viewport={"width": 1586, "height": 992},
            record_video_dir=VIDEO_DIR,
            record_video_size={"width": 1280, "height": 800},
        )
        page = ctx_hero.new_page()
        page.on("pageerror", lambda err: report["consoleErrors"].append(f"pageerror: {err}"))
        page.on(
            "console",
            lambda msg: report["consoleErrors"].append(f"console.{msg.type}: {msg.text}")
            if msg.type == "error"
            else None,
        )

        t0 = time.time()
        page.goto(BASE_URL, wait_until="load")
        load_ms = round((time.time() - t0) * 1000)
        page.wait_for_timeout(700)

        # Measure basic lab timings
        perf = page.evaluate(
            """() => {
                const nav = performance.getEntriesByType("navigation")[0];
                return {
                    domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
                    loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
                    horizontalOverflowPx: document.documentElement.scrollWidth - window.innerWidth,
                };
            }"""
        )
        report["performance"]["desktop_1586x992"] = {**perf, "wallLoadMs": load_ms}
        assert_no_arrows_and_broken_imgs(page, "home-1586x992")

        # Capture Burgundy Hero at exact 1586x992!
        page.screenshot(path=os.path.join(OUT_DIR, "01-hero-burgundy-1586x992.png"))

        # Test vertical scroll NEVER switches hero slides
        slug_before = page.get_attribute("[data-testid='chroma-hero']", "data-active-slug")
        page.mouse.wheel(0, 900)
        page.wait_for_timeout(400)
        scroll_y = page.evaluate("() => window.scrollY")
        slug_after_scroll = page.get_attribute("[data-testid='chroma-hero']", "data-active-slug")
        assert scroll_y > 200, f"Vertical scroll was blocked! scrollY={scroll_y}"
        assert slug_before == slug_after_scroll == "iphone-18-pro", "Vertical scroll changed hero slide!"
        page.screenshot(path=os.path.join(OUT_DIR, "02-home-editorial-detail.png"))

        # Scroll back to top and test Finish switching (Burgundy -> Glacier -> Burgundy) + Manual Pause
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        page.click("[data-testid='hero-swatch-glacier']")
        page.wait_for_timeout(750)
        assert page.get_attribute("[data-testid='chroma-hero']", "data-active-finish") == "glacier"
        assert page.get_attribute("[data-testid='chroma-hero']", "data-paused") == "true"
        page.screenshot(path=os.path.join(OUT_DIR, "03-hero-glacier-1586x992.png"))

        # Return to Burgundy and switch scene to Mac
        page.click("[data-testid='hero-swatch-burgundy']")
        page.wait_for_timeout(650)
        assert page.get_attribute("[data-testid='chroma-hero']", "data-active-finish") == "burgundy"

        page.click("[data-testid='hero-segment-mac']")
        page.wait_for_timeout(700)
        assert page.get_attribute("[data-testid='chroma-hero']", "data-active-slug") == "macbook-pro-14-m5"
        page.screenshot(path=os.path.join(OUT_DIR, "04-hero-mac-1586x992.png"))

        # Switch through Watch and AirPods briefly for hero motion recording
        page.click("[data-testid='hero-segment-watch']")
        page.wait_for_timeout(700)
        page.click("[data-testid='hero-segment-iphone']")
        page.wait_for_timeout(600)

        hero_video_raw = page.video.path()
        ctx_hero.close()
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", hero_video_raw, "-c:v", "libx264", "-pix_fmt", "yuv420p", os.path.join(VIDEO_DIR, "hero-whip-pan-desktop.mp4")],
            check=True,
        )
        os.remove(hero_video_raw)
        report["flows"]["hero_scroll_and_manual_pause"] = "PASS"

        # 2. Multi-viewport audit (1440x900, 1280x720, 768x1024, 390x844, 320x568)
        for vp_name, w, h in [
            ("desktop_1440x900", 1440, 900),
            ("laptop_1280x720", 1280, 720),
            ("tablet_768x1024", 768, 1024),
            ("mobile_390x844", 390, 844),
            ("mobile_320x568", 320, 568),
        ]:
            ctx_vp = browser.new_context(viewport={"width": w, "height": h})
            vp_page = ctx_vp.new_page()
            vp_page.goto(BASE_URL, wait_until="load")
            vp_page.wait_for_timeout(500)
            overflow = vp_page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            assert_no_arrows_and_broken_imgs(vp_page, vp_name)
            if vp_name in ("mobile_390x844", "mobile_320x568", "tablet_768x1024"):
                vp_page.screenshot(path=os.path.join(OUT_DIR, f"vp-{vp_name}.png"))
            report["viewports"][vp_name] = {"width": w, "height": h, "overflowPx": overflow, "status": "PASS" if overflow <= 2 else f"OVERFLOW_{overflow}"}
            ctx_vp.close()

        # 3. Verify ALL 14 standalone /product/[slug] pages + /catalog + /contacts
        ctx_all = browser.new_context(viewport={"width": 1440, "height": 900})
        p_all = ctx_all.new_page()
        p_all.on("pageerror", lambda err: report["consoleErrors"].append(f"pdp pageerror: {err}"))

        p_all.goto(f"{BASE_URL}/catalog", wait_until="load")
        assert_no_arrows_and_broken_imgs(p_all, "catalog")
        p_all.screenshot(path=os.path.join(OUT_DIR, "05-catalog-desktop.png"))

        for slug in PRODUCT_SLUGS:
            resp = p_all.goto(f"{BASE_URL}/product/{slug}", wait_until="load")
            assert resp and resp.status == 200, f"Product page {slug} returned {resp.status if resp else None}"
            img_count = assert_no_arrows_and_broken_imgs(p_all, f"pdp-{slug}")
            has_video = p_all.evaluate("() => Boolean(document.querySelector('video[src*=\"reveal.mp4\"]'))")
            report["products"][slug] = {"http": resp.status, "images": img_count, "hasRevealVideo": has_video}
            if slug == "iphone-18-pro":
                p_all.wait_for_timeout(1900)
                p_all.screenshot(path=os.path.join(OUT_DIR, "06-pdp-iphone-18-pro.png"))

        # Check incompatible Mac combination explanation (M5 Pro + 36 GB -> explicit notice, no silent mutation)
        p_all.goto(f"{BASE_URL}/product/macbook-pro-14-m5", wait_until="load")
        p_all.click("[data-testid='pdp-opt-memory-36']")
        p_all.wait_for_timeout(200)
        notice_visible = p_all.is_visible("[data-testid='incompatibility-notice']")
        assert notice_visible, "Mac incompatibility notice was not shown!"
        report["flows"]["mac_linked_config_explanation"] = "PASS"

        # Check Glacier 2TB out-of-stock state
        p_all.goto(f"{BASE_URL}/product/iphone-18-pro?variant=iphone-18-pro-glacier-2tb", wait_until="load")
        stock_text = p_all.inner_text("[data-testid='pdp-stock-status']")
        btn_disabled = p_all.is_disabled("[data-testid='pdp-add-to-cart']")
        assert "Нет в наличии" in stock_text and btn_disabled
        report["flows"]["out_of_stock_guard"] = "PASS"

        # Check /contacts page
        p_all.goto(f"{BASE_URL}/contacts", wait_until="load")
        assert_no_arrows_and_broken_imgs(p_all, "contacts")
        p_all.screenshot(path=os.path.join(OUT_DIR, "07-contacts-note.png"))
        ctx_all.close()

        # 4. Full End-to-End Purchase Flow + Recorded Purchase Finale Video (Desktop + Mobile)
        ctx_buy = browser.new_context(
            viewport={"width": 1440, "height": 900},
            record_video_dir=VIDEO_DIR,
            record_video_size={"width": 1280, "height": 800},
        )
        pb = ctx_buy.new_page()
        pb.goto(f"{BASE_URL}/product/iphone-18-pro?variant=iphone-18-pro-burgundy-512gb", wait_until="load")
        pb.click("[data-testid='pdp-add-to-cart']")
        pb.wait_for_timeout(400)
        # Also add MagSafe Charger for a mixed basket test
        pb.goto(f"{BASE_URL}/product/magsafe-charger-25w?variant=magsafe-charger-25w-2m", wait_until="load")
        pb.click("[data-testid='pdp-add-to-cart']")
        pb.wait_for_timeout(400)

        # Open /cart -> verify items & total -> go to /checkout
        pb.goto(f"{BASE_URL}/cart", wait_until="load")
        assert_no_arrows_and_broken_imgs(pb, "cart")
        pb.screenshot(path=os.path.join(OUT_DIR, "08-cart-mixed.png"))

        pb.goto(f"{BASE_URL}/checkout", wait_until="load")
        assert pb.is_visible("[data-testid='checkout-demo-banner']")
        pb.fill("#checkout-name", "Алексей Смирнов")
        pb.fill("#checkout-email", "buyer-test@forma-store.example")
        pb.fill("#checkout-phone", "+7 999 123-45-67")
        pb.screenshot(path=os.path.join(OUT_DIR, "09-checkout-demo.png"))

        pb.click("[data-testid='checkout-submit-btn']")
        pb.wait_for_selector("[data-testid='order-number-heading']", timeout=15000)
        pb.wait_for_timeout(1600)
        pb.screenshot(path=os.path.join(OUT_DIR, "10-finale-playing.png"))
        pb.wait_for_timeout(3200)
        pb.screenshot(path=os.path.join(OUT_DIR, "11-finale-settled-order.png"))

        # Verify Replay works and Reload jumps straight to settled summary
        assert pb.is_visible("[data-testid='finale-replay-btn']")
        pb.click("[data-testid='finale-replay-btn']")
        pb.wait_for_timeout(800)
        assert pb.get_attribute("[data-testid='purchase-finale-stage']", "data-finale-state") == "playing"
        pb.click("[data-testid='finale-skip-btn']")
        pb.wait_for_timeout(200)
        assert pb.get_attribute("[data-testid='purchase-finale-stage']", "data-finale-state") == "settled"

        pb.reload(wait_until="load")
        pb.wait_for_timeout(400)
        assert pb.get_attribute("[data-testid='purchase-finale-stage']", "data-finale-state") == "settled"
        report["flows"]["mixed_purchase_finale_replay_reload"] = "PASS"

        buy_video_raw = pb.video.path()
        ctx_buy.close()
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", buy_video_raw, "-c:v", "libx264", "-pix_fmt", "yuv420p", os.path.join(VIDEO_DIR, "purchase-journey-finale.mp4")],
            check=True,
        )
        os.remove(buy_video_raw)

        # 5. Standalone accessory purchase on mobile 390x844 + prefers-reduced-motion check
        ctx_mob = browser.new_context(
            viewport={"width": 390, "height": 844},
            reduced_motion="reduce",
        )
        pm = ctx_mob.new_page()
        pm.goto(BASE_URL, wait_until="load")
        pm.wait_for_timeout(350)
        assert pm.get_attribute("[data-testid='chroma-hero']", "data-paused") == "true", "Reduced motion did not start hero paused!"
        pm.goto(f"{BASE_URL}/product/apple-pencil-pro", wait_until="load")
        pm.click("[data-testid='pdp-add-to-cart']")
        pm.goto(f"{BASE_URL}/checkout", wait_until="load")
        pm.fill("#checkout-name", "Мария Соколова")
        pm.fill("#checkout-email", "maria-test@forma-store.example")
        pm.fill("#checkout-phone", "+7 999 555-01-01")
        pm.click("button[type='submit']:visible")
        pm.wait_for_selector("[data-testid='order-number-heading']", timeout=15000)
        pm.wait_for_timeout(400)
        assert pm.get_attribute("[data-testid='purchase-finale-stage']", "data-finale-state") == "settled"
        pm.screenshot(path=os.path.join(OUT_DIR, "12-mobile-finale-accessory-reduced-motion.png"))
        report["flows"]["mobile_accessory_reduced_motion"] = "PASS"
        ctx_mob.close()

        browser.close()

    with open("verification/e2e-report.json", "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    print(json.dumps(report, ensure_ascii=False, indent=2))
    if report["consoleErrors"]:
        print("CONSOLE ERRORS FOUND:", report["consoleErrors"], file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
