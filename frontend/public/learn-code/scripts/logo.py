import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "Screenshot 2026-07-18 103623.png"
ASSETS = ROOT / "assets"
BLUE = (83, 113, 255)


def unmix(image):
    src = image.convert("RGB")
    width, height = src.size
    out = Image.new("RGBA", (width, height))
    src_px = src.load()
    out_px = out.load()
    br, bg_, bb = BLUE
    for y in range(height):
        for x in range(width):
            r, g, b = src_px[x, y]
            distance = ((r - br) ** 2 + (g - bg_) ** 2 + (b - bb) ** 2) ** 0.5
            alpha = min(1.0, distance / 190.0)
            if alpha < 0.08:
                out_px[x, y] = (0, 0, 0, 0)
                continue
            fr = min(255, max(0, round(br + (r - br) / alpha)))
            fg = min(255, max(0, round(bg_ + (g - bg_) / alpha)))
            fb = min(255, max(0, round(bb + (b - bb) / alpha)))
            out_px[x, y] = (fr, fg, fb, round(alpha * 255))
    return out


def crop_content(image, pad=6):
    bbox = image.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
    left = max(0, bbox[0] - pad)
    top = max(0, bbox[1] - pad)
    right = min(image.width, bbox[2] + pad)
    bottom = min(image.height, bbox[3] + pad)
    return image.crop((left, top, right, bottom))


def split_mark(image):
    alpha = image.getchannel("A")
    rows = [
        sum(alpha.getpixel((x, y)) for x in range(0, image.width, 2))
        for y in range(image.height)
    ]
    threshold = max(rows) * 0.01
    gaps = []
    start = None
    for y, value in enumerate(rows):
        if value <= threshold:
            if start is None:
                start = y
        elif start is not None:
            gaps.append((start, y))
            start = None
    interior = [g for g in gaps if g[0] > 0 and g[1] < image.height]
    widest = max(interior, key=lambda g: g[1] - g[0])
    cut = (widest[0] + widest[1]) // 2
    return crop_content(image.crop((0, 0, image.width, cut)), pad=2)


def squared(image, scale=0.94):
    side = max(image.size)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    fitted = image.copy()
    fitted.thumbnail((round(side * scale), round(side * scale)), Image.LANCZOS)
    canvas.paste(fitted, ((side - fitted.width) // 2, (side - fitted.height) // 2), fitted)
    return canvas


def favicon(mark, side):
    canvas = Image.new("RGBA", (side, side), BLUE + (255,))
    inset = round(side * 0.78)
    fitted = mark.copy()
    fitted.thumbnail((inset, inset), Image.LANCZOS)
    canvas.paste(fitted, ((side - fitted.width) // 2, (side - fitted.height) // 2), fitted)
    return canvas


def main():
    if not SOURCE.exists():
        print(f"source logo not found: {SOURCE}")
        sys.exit(1)
    ASSETS.mkdir(exist_ok=True)
    art = unmix(Image.open(SOURCE))
    lockup = crop_content(art)
    lockup.save(ASSETS / "logo-lockup.png")
    mark = squared(split_mark(lockup))
    for size, name in [(240, "logo-mark.png")]:
        resized = mark.copy()
        resized.thumbnail((size, size), Image.LANCZOS)
        resized.save(ASSETS / name)
    for size, name in [(512, "favicon-512.png"), (192, "favicon-192.png"), (180, "apple-touch-icon.png"), (48, "favicon-48.png"), (32, "favicon-32.png"), (16, "favicon-16.png")]:
        favicon(mark, size).save(ASSETS / name)
    favicon(mark, 48).save(ASSETS / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    print(f"lockup {lockup.size}, mark {mark.size}, favicons written to {ASSETS}")


main()
