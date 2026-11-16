#!/usr/bin/env python3
"""Generate the shared Open Graph card (public/og.png, 1200x630) for every app.

The image is a static brand card — gradient in the --yt-accent-grad-strong
colors, the product name and the English tagline — identical on every
subdomain, the same way favicon.svg is copied per app. It carries no tool
content and no user data. BaseLayout.astro references it as og:image /
twitter:image on every page.

Requires Pillow (pip install pillow) and a bold sans font (DejaVu Sans Bold
by default; override with OG_FONT_BOLD / OG_FONT_REGULAR).

Usage: python3 scripts/gen-og-image.py
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
STOPS = [(0.0, (79, 70, 229)), (0.5, (124, 58, 237)), (1.0, (162, 28, 175))]
TITLE = "Yunedia Tools"
TAGLINE = "Free web tools that respect your privacy."
SUB = "Everything runs in your browser · tools.yunedia.com"

FONT_BOLD = os.environ.get("OG_FONT_BOLD", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
FONT_REGULAR = os.environ.get("OG_FONT_REGULAR", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")


def gradient(width: int, height: int) -> Image.Image:
    img = Image.new("RGB", (width, height))
    px = img.load()
    for x in range(width):
        t = x / (width - 1)
        for i in range(len(STOPS) - 1):
            t0, c0 = STOPS[i]
            t1, c1 = STOPS[i + 1]
            if t0 <= t <= t1:
                f = 0 if t1 == t0 else (t - t0) / (t1 - t0)
                color = tuple(round(c0[j] + (c1[j] - c0[j]) * f) for j in range(3))
                break
        for y in range(height):
            px[x, y] = color
    return img


def main() -> int:
    img = gradient(W, H)
    draw = ImageDraw.Draw(img)
    title_font = ImageFont.truetype(FONT_BOLD, 110)
    tag_font = ImageFont.truetype(FONT_REGULAR, 44)
    sub_font = ImageFont.truetype(FONT_REGULAR, 32)

    def centered(text: str, font, y: int, fill=(255, 255, 255)) -> None:
        box = draw.textbbox((0, 0), text, font=font)
        draw.text(((W - (box[2] - box[0])) / 2, y), text, font=font, fill=fill)

    centered(TITLE, title_font, 190)
    centered(TAGLINE, tag_font, 350, fill=(237, 233, 254))
    centered(SUB, sub_font, 500, fill=(216, 207, 254))

    apps_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "apps")
    written = 0
    for app in sorted(os.listdir(apps_dir)):
        public = os.path.join(apps_dir, app, "public")
        if not os.path.isdir(public):
            continue
        out = os.path.join(public, "og.png")
        img.save(out, "PNG")
        written += 1
        print(f"wrote {out}")
    print(f"og.png written for {written} apps")
    return 0


if __name__ == "__main__":
    sys.exit(main())
