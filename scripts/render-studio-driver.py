#!/usr/bin/env python3
"""
Renders physically accurate 3D studio stills (transparent hero cutouts, studio 3/4,
macro, profile, front) and real First-to-Last Frame H.264 MP4 reveal videos for all
14 products in the forma CHROMA registry.

Usage:
  python3 scripts/render-studio-driver.py <port> [slug1 slug2 ...]
"""
import base64
import os
import shutil
import subprocess
import sys
import tempfile
from playwright.sync_api import sync_playwright

PRODUCTS_CONFIG = [
    {"slug": "iphone-18-pro", "finishes": ["burgundy", "glacier", "silver", "black"], "default": "burgundy", "is_hero": True},
    {"slug": "iphone-18-pro-max", "finishes": ["burgundy", "glacier", "silver", "black"], "default": "glacier", "is_hero": False},
    {"slug": "iphone-17", "finishes": ["sage", "lavender", "mist-blue", "white", "black"], "default": "sage", "is_hero": False},
    {"slug": "macbook-pro-14-m5", "finishes": ["space-black", "silver"], "default": "space-black", "is_hero": True},
    {"slug": "macbook-air-13-m5", "finishes": ["sky-blue", "midnight", "starlight", "silver"], "default": "sky-blue", "is_hero": False},
    {"slug": "ipad-pro-13-m5", "finishes": ["space-black", "silver"], "default": "space-black", "is_hero": True},
    {"slug": "ipad-air-11-m4", "finishes": ["blue", "purple", "starlight", "space-gray"], "default": "blue", "is_hero": False},
    {"slug": "apple-watch-series-12", "finishes": ["dark-bronze", "black", "light-gold", "natural-titanium"], "default": "dark-bronze", "is_hero": True},
    {"slug": "apple-watch-ultra-4", "finishes": ["natural", "black"], "default": "natural", "is_hero": False},
    {"slug": "airpods-pro-3", "finishes": ["white"], "default": "white", "is_hero": True},
    {"slug": "airpods-5", "finishes": ["white"], "default": "white", "is_hero": False},
    {"slug": "magsafe-charger-25w", "finishes": ["silver"], "default": "silver", "is_hero": True},
    {"slug": "iphone-18-pro-techwoven-case", "finishes": ["burgundy", "black", "olive"], "default": "burgundy", "is_hero": False},
    {"slug": "apple-pencil-pro", "finishes": ["white"], "default": "white", "is_hero": False},
]

def save_data_url(data_url: str, out_path: str):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    header, b64 = data_url.split(",", 1)
    with open(out_path, "wb") as f:
        f.write(base64.b64decode(b64))

def main():
    port = sys.argv[1]
    filter_slugs = set(sys.argv[2:])
    items = [p for p in PRODUCTS_CONFIG if not filter_slugs or p["slug"] in filter_slugs]

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
                "--no-sandbox",
            ],
        )
        page = browser.new_page(viewport={"width": 1600, "height": 1000})
        page.on("console", lambda msg: print(f"[browser {msg.type}] {msg.text}") if msg.type == "error" else None)
        page.on("pageerror", lambda err: print(f"[browser pageerror] {err}"))
        page.goto(f"http://127.0.0.1:{port}/", wait_until="networkidle")
        page.wait_for_function("window.__studioReady === true", timeout=15000)

        for item in items:
            slug = item["slug"]
            default_finish = item["default"]
            out_dir = os.path.join("public", "studio", slug)
            os.makedirs(out_dir, exist_ok=True)
            print(f"=== Rendering {slug} ({len(item['finishes'])} finishes) ===", flush=True)

            # 1. Per-finish studio shots (studio 3/4, macro, profile, front) + hero cutouts for hero categories
            for finish in item["finishes"]:
                # Studio 3/4 (matches video last frame 960x720)
                page.evaluate("opts => window.__prepareScene(opts)", {
                    "slug": slug, "finishId": finish, "width": 960, "height": 720, "transparent": False
                })
                for shot_name, filename in [
                    ("studio", f"studio-{finish}.png"),
                    ("macro", f"macro-{finish}.png"),
                    ("profile", f"profile-{finish}.png"),
                    ("front", f"front-{finish}.png"),
                ]:
                    data_url = page.evaluate("opts => window.__renderFrame(opts)", {"shot": shot_name, "t": 1})
                    save_data_url(data_url, os.path.join(out_dir, filename))

                # Transparent Hero cutouts (desktop 1586x992 and mobile 780x1100) for all hero categories
                if item["is_hero"]:
                    page.evaluate("opts => window.__prepareScene(opts)", {
                        "slug": slug, "finishId": finish, "width": 1586, "height": 992, "transparent": True
                    })
                    d_url = page.evaluate("opts => window.__renderFrame(opts)", {"shot": "hero-desktop", "t": 1})
                    save_data_url(d_url, os.path.join(out_dir, f"hero-desktop-{finish}.png"))

                    page.evaluate("opts => window.__prepareScene(opts)", {
                        "slug": slug, "finishId": finish, "width": 780, "height": 1100, "transparent": True
                    })
                    m_url = page.evaluate("opts => window.__renderFrame(opts)", {"shot": "hero-mobile", "t": 1})
                    save_data_url(m_url, os.path.join(out_dir, f"hero-mobile-{finish}.png"))

            # 2. Real First-to-Last Frame MP4 Video (42 frames @ 24fps = 1.75s smooth arc)
            # Exact same 960x720 framing as studio-<default>.png so last-frame handoff has ZERO jump!
            tmp_frames = tempfile.mkdtemp(prefix=f"forma-{slug}-")
            try:
                page.evaluate("opts => window.__prepareScene(opts)", {
                    "slug": slug, "finishId": default_finish, "width": 960, "height": 720, "transparent": False
                })
                total_frames = 42
                for i in range(total_frames):
                    t = i / (total_frames - 1)
                    data_url = page.evaluate("opts => window.__renderFrame(opts)", {"shot": "reveal", "t": t})
                    frame_path = os.path.join(tmp_frames, f"frame_{i:04d}.png")
                    save_data_url(data_url, frame_path)
                    if i == 0:
                        shutil.copyfile(frame_path, os.path.join(out_dir, "first-frame.png"))
                    if i == total_frames - 1:
                        shutil.copyfile(frame_path, os.path.join(out_dir, "last-frame.png"))

                # Mobile portrait poster
                page.evaluate("opts => window.__prepareScene(opts)", {
                    "slug": slug, "finishId": default_finish, "width": 720, "height": 960, "transparent": False
                })
                mp_url = page.evaluate("opts => window.__renderFrame(opts)", {"shot": "studio", "t": 1})
                save_data_url(mp_url, os.path.join(out_dir, "mobile-poster.png"))

                # Encode H.264 MP4 with faststart
                mp4_path = os.path.join(out_dir, "reveal.mp4")
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-loglevel", "error",
                        "-framerate", "24",
                        "-i", os.path.join(tmp_frames, "frame_%04d.png"),
                        "-c:v", "libx264",
                        "-profile:v", "high",
                        "-level", "4.0",
                        "-pix_fmt", "yuv420p",
                        "-crf", "19",
                        "-movflags", "+faststart",
                        mp4_path,
                    ],
                    check=True,
                )
                mp4_size = os.path.getsize(mp4_path) // 1024
                print(f"  -> OK: {mp4_path} ({mp4_size} KB)", flush=True)
            finally:
                shutil.rmtree(tmp_frames, ignore_errors=True)

        browser.close()

if __name__ == "__main__":
    main()
