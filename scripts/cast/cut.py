"""Cut the cast out: matte each original fetched by fetch.py and write it to public/assets/cast/.

For each asset in manifest.json:
  matte     rembg with BiRefNet (falls back to IS-Net if the model can't load)
             (an asset with "matte": false, a painting hung in a frame, is kept whole)
  crop      the manifest's optional crop (fractions of the original), after matting: it cuts off
            what the matte keeps but the stage doesn't want, such as a bust's museum mount
  clean     edge colours pulled from the opaque interior, so a dark museum backdrop doesn't ring
            the figure on a pale wall
  trim      to the alpha's bounding box
  grade     one light grade for the whole cast: shadows lifted a little, a little warmer
  write     webp with alpha, at most 1400 px on the long side
Also bakes grain.png (the walls' plaster tooth) and a contact sheet of every cut-out on magenta and
on two wall colours, next to the originals, for checking the mattes by eye.

Run from the repo root:  python -I scripts/cast/cut.py [ID ...]      (needs rembg, Pillow, numpy)
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public" / "assets" / "cast"
RAW = Path(os.environ.get("CAST_RAW", r"C:\Users\devya\cast-raw\full"))
SHEET = RAW.parent / "sheet.jpg"
LONG_SIDE = 1400
WORKING = 2048


def session():
    from rembg import new_session
    try:
        return new_session("birefnet-general")
    except Exception as error:  # the large model failed to download or load
        print("BiRefNet unavailable, using IS-Net:", error)
        return new_session("isnet-general-use")


def crop(image, box):
    if not box:
        return image
    left, top, right, bottom = box
    return image.crop((round(left * image.width), round(top * image.height), round(right * image.width), round(bottom * image.height)))


def clean(rgba):
    """Replace the colour of soft edge pixels with the colour of the nearby opaque interior."""
    array = np.asarray(rgba, dtype=np.float32) / 255
    rgb, alpha = array[..., :3], array[..., 3:]
    weight = alpha ** 4
    radius = max(2, round(max(rgba.size) / 600))

    def blur(channels):
        return gaussian_filter(channels, (radius, radius, 0))

    interior = blur(rgb * weight) / np.maximum(blur(weight), 1e-4)
    rgb = np.where(alpha < 0.95, interior, rgb)
    return np.concatenate([rgb, alpha], -1)


def grade(array):
    rgb = array[..., :3]
    rgb = 0.035 + rgb * 0.965
    rgb = rgb * np.array([1.02, 1.0, 0.965], dtype=np.float32)
    array[..., :3] = np.clip(rgb, 0, 1)
    return array


def cut(asset, matting):
    image = Image.open(RAW / f"{asset['met']}.jpg").convert("RGB")
    image.thumbnail((WORKING, WORKING), Image.LANCZOS)
    # Matting is the slow step (about a minute a picture on the CPU), so its alpha is kept beside the
    # originals and reused.
    cached = RAW.parent / "matte" / f"{asset['met']}.png"
    if asset.get("matte") is False:
        alpha = Image.new("L", image.size, 255)
    elif cached.exists():
        alpha = Image.open(cached)
    else:
        from rembg import remove
        alpha = remove(image, session=matting(), only_mask=True)
        cached.parent.mkdir(exist_ok=True)
        alpha.save(cached)
    matte = image.copy()
    matte.putalpha(alpha)
    array = grade(clean(crop(matte, asset.get("crop"))))
    alpha = array[..., 3]
    rows, cols = np.where(alpha > 0.03)
    array = array[rows.min():rows.max() + 1, cols.min():cols.max() + 1]
    result = Image.fromarray((array * 255).round().astype(np.uint8), "RGBA")
    result.thumbnail((LONG_SIDE, LONG_SIDE), Image.LANCZOS)
    path = OUT / f"{asset['id']}.webp"
    result.save(path, "WEBP", quality=82, method=6)
    print(f"{asset['id']}: {result.width}x{result.height}, {path.stat().st_size // 1024} KB")
    return image, result


def grain():
    rng = np.random.default_rng(7)
    noise = Image.fromarray(np.clip(128 + rng.normal(0, 22, (256, 256)), 0, 255).astype(np.uint8), "L")
    noise = noise.filter(ImageFilter.GaussianBlur(0.7))
    # Tile seamlessly: the blur wraps by blurring a 3x3 tiling and keeping the middle.
    tiled = Image.new("L", (768, 768))
    for x in range(3):
        for y in range(3):
            tiled.paste(noise, (x * 256, y * 256))
    tiled = tiled.filter(ImageFilter.GaussianBlur(0.7)).crop((256, 256, 512, 512))
    tiled.save(OUT / "grain.png", optimize=True)


def sheet(pairs):
    cell = 360
    grounds = [(255, 0, 255), (243, 182, 200), (21, 52, 214)]
    canvas = Image.new("RGB", (cell * 4, cell * len(pairs)), "white")
    for row, (original, result) in enumerate(pairs):
        thumb = original.copy()
        thumb.thumbnail((cell, cell))
        canvas.paste(thumb, ((cell - thumb.width) // 2, row * cell + (cell - thumb.height) // 2))
        cutout = result.copy()
        cutout.thumbnail((cell - 20, cell - 20))
        for column, ground in enumerate(grounds, start=1):
            tile = Image.new("RGB", (cell, cell), ground)
            tile.paste(cutout, ((cell - cutout.width) // 2, (cell - cutout.height) // 2), cutout)
            canvas.paste(tile, (column * cell, row * cell))
    canvas.save(SHEET, quality=88)
    print("sheet:", SHEET)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))
    wanted = set(sys.argv[1:])
    assets = [asset for asset in manifest["assets"] if not wanted or asset["id"] in wanted]
    loaded = []

    def matting():  # load the model only if some matte isn't cached
        if not loaded:
            loaded.append(session())
        return loaded[0]

    pairs = [cut(asset, matting) for asset in assets]
    grain()
    sheet(pairs)


if __name__ == "__main__":
    main()
