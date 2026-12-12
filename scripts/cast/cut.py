"""Develop the pictures fetched by fetch.py into public/assets/cast/, with halation and grain.

Each asset in manifest.json is a chip, a small cut-out set inline in a rebus line:
  matte  rembg with BiRefNet (IS-Net if it can't load); alphas are cached beside the originals.
         A PNG original (a drawing, a logo) keeps its own alpha.
  crop   after matting (it cuts off a bust's museum mount, say)
  clean  edge colours pulled from the opaque interior, so a dark museum backdrop doesn't ring it
  trim   to the alpha's bounding box, then padded so the glow has room
  grade, develop, then grain baked in; the object 320 px tall, webp with alpha
develop, in linear light:
  tone      a fifth of the colour goes
  diffusion a wide blur of the whole picture mixed in, like a mist filter
  halation  the highlights, blurred at 1% and 3% of the long side, tinted red-orange and added back
            (an asset's `halation` sets its strength: a drawing is all highlight, so it takes less)
Also bakes film.png (the hero's grain) and a contact sheet: each
original next to its result on bone paper and on the page's dark ground.

Run from the repo root:  python -I scripts/cast/cut.py [ID ...]      (needs rembg, Pillow, numpy, scipy)
"""
import json
import os
import sys
import zlib
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public" / "assets" / "cast"
RAW = Path(os.environ.get("CAST_RAW", r"C:\Users\devya\cast-raw\full"))
SHEET = RAW.parent / "sheet.jpg"
WORKING = 2048
CHIP = 320
PAD = 0.1  # a chip's transparent margin for its glow, as a fraction of the object's height, each side

LUMA = np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
HALATION = np.array([1.0, 0.25, 0.08], dtype=np.float32)
HIGHLIGHTS = (0.55, 0.9)  # the luminance range (linear) that halates, from none to full
BLOOM, BLOOM_RADIUS = 0.18, 0.02
STRENGTH = 0.8
GRAIN = 0.045  # a chip's baked grain, in display units at full strength (the midtones)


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


def linear(srgb):
    return np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)


def encode(light):
    light = np.clip(light, 0, 1)
    return np.where(light <= 0.0031308, light * 12.92, 1.055 * light ** (1 / 2.4) - 0.055)


def smoothstep(low, high, x):
    t = np.clip((x - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def develop(array, strength=STRENGTH):
    """Tone, diffusion and halation, in linear light. `array` is sRGB, straight RGBA, 0 to 1."""
    rgb = array[..., :3]
    alpha = array[..., 3]
    light = linear(rgb)
    long_side = max(alpha.shape)
    luma = light @ LUMA
    light = light + (luma[..., None] - light) * 0.2

    def blur(x, fraction):  # the glow spreads into the transparent margin
        sigma = fraction * long_side
        return gaussian_filter(x, (sigma, sigma, 0) if x.ndim == 3 else sigma, mode="constant")

    # Premultiplied, so a chip's colour and its alpha spread together.
    light = light * alpha[..., None]
    light = light + (blur(light, BLOOM_RADIUS) - light) * BLOOM
    alpha = alpha + (blur(alpha, BLOOM_RADIUS) - alpha) * BLOOM
    # Halation: light through the emulsion, back off the base, into the red layer round each highlight.
    highlights = smoothstep(*HIGHLIGHTS, luma) * array[..., 3]
    glow = 0.6 * blur(highlights, 0.01) + 0.4 * blur(highlights, 0.03)
    light = light + glow[..., None] * HALATION * strength
    alpha = np.clip(np.maximum(alpha, light.max(-1)), 0, 1)
    return np.concatenate([encode(light / np.maximum(alpha, 1e-4)[..., None]), alpha[..., None]], -1)


def bake_grain(array, seed):
    """Film grain at the output's own pixel size, strongest in the midtones."""
    rgb = array[..., :3]
    noise = gaussian_filter(np.random.default_rng(seed).normal(0, 1, rgb.shape[:2]), 0.6)
    noise /= noise.std()
    value = rgb @ LUMA
    array[..., :3] = np.clip(rgb + (noise * GRAIN * (0.35 + 2.6 * value * (1 - value)))[..., None], 0, 1)
    return array


def to_image(array):
    return Image.fromarray((np.clip(array, 0, 1) * 255).round().astype(np.uint8), "RGBA")


def matte(asset, image, matting):
    # Matting is the slow step (about a minute a picture on the CPU), so its alpha is kept beside the
    # originals and reused.
    cached = RAW.parent / "matte" / f"{original(asset).stem}.png"
    if cached.exists():
        return Image.open(cached)
    from rembg import remove
    alpha = remove(image, session=matting(), only_mask=True)
    cached.parent.mkdir(exist_ok=True)
    alpha.save(cached)
    return alpha


def original(asset):
    """Where fetch.py put the asset's original: by Met object id, or by asset id for the rest; a PNG if
    it has its own transparent ground."""
    png = RAW / f"{asset['id']}.png"
    return png if png.exists() else RAW / f"{asset.get('met', asset['id'])}.jpg"


def cut(asset, matting):
    source = Image.open(original(asset)).convert("RGBA")
    source.thumbnail((WORKING, WORKING), Image.LANCZOS)
    image = source.convert("RGB")
    path = OUT / f"{asset['id']}.webp"
    cutout = image.copy()
    cutout.putalpha(source.getchannel("A") if original(asset).suffix == ".png" else matte(asset, image, matting))
    array = clean(crop(cutout, asset.get("crop")))
    rows, cols = np.where(array[..., 3] > 0.03)
    array = array[rows.min():rows.max() + 1, cols.min():cols.max() + 1]
    # Developed at twice the output size, with a transparent margin for the glow.
    chip = to_image(array)
    chip.thumbnail((chip.width, 2 * CHIP), Image.LANCZOS)
    pad = round(PAD * chip.height)
    padded = Image.new("RGBA", (chip.width + 2 * pad, chip.height + 2 * pad))
    padded.paste(chip, (pad, pad))
    result = to_image(develop(grade(np.asarray(padded, dtype=np.float32) / 255), asset.get("halation", STRENGTH)))
    result = result.resize((round(result.width / 2), round(result.height / 2)), Image.LANCZOS)
    result = to_image(bake_grain(np.asarray(result, dtype=np.float32) / 255, zlib.crc32(asset["id"].encode())))
    result.save(path, "WEBP", quality=80, method=6)
    print(f"{asset['id']}: {result.width}x{result.height}, {path.stat().st_size // 1024} KB")
    return image, result


def film():
    """The hero's grain: fine and coarse clumps together, tiling seamlessly (the blurs wrap)."""
    rng = np.random.default_rng(11)
    fine = gaussian_filter(rng.normal(0, 1, (256, 256)), 0.7, mode="wrap")
    coarse = gaussian_filter(np.kron(rng.normal(0, 1, (128, 128)), np.ones((2, 2))), 1.1, mode="wrap")
    noise = 0.6 * fine / fine.std() + 0.4 * coarse / coarse.std()
    noise /= noise.std()
    Image.fromarray(np.clip(128 + noise * 36, 0, 255).astype(np.uint8), "L").save(OUT / "film.png", optimize=True)


def sheet(pairs):
    cell = 360
    grounds = [(0xec, 0xe6, 0xda), (0x10, 0x12, 0x16)]
    canvas = Image.new("RGB", (cell * 3, cell * len(pairs)), "white")
    for row, (original, result) in enumerate(pairs):
        thumb = original.copy()
        thumb.thumbnail((cell, cell))
        canvas.paste(thumb, ((cell - thumb.width) // 2, row * cell + (cell - thumb.height) // 2))
        developed = result.convert("RGBA")
        developed.thumbnail((cell - 20, cell - 20))
        for column, ground in enumerate(grounds, start=1):
            tile = Image.new("RGB", (cell, cell), ground)
            tile.paste(developed, ((cell - developed.width) // 2, (cell - developed.height) // 2), developed)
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
    film()
    sheet(pairs)


if __name__ == "__main__":
    main()
