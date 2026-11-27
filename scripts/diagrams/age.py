"""Print the diagrams as old plates.

Rasterises each SVG in this folder with headless Chrome, then ages it one of two ways and writes a
JPG to public/assets/diagrams/:
  engraving   dark sepia ink on yellowed paper: ink that swells and breaks, paper fibre, foxing
  photocopy   grey toner on a black copier bed: near-binary, uneven toner, specks, a slight skew
Both finish with the reference edit's crunch (blur, then unsharp back past where it was).
Seeded per file, so a rerun prints the same plates.

Run from the repo root:  python -I scripts/diagrams/age.py      (needs Pillow, numpy and Chrome)
"""
import os
import re
import subprocess
import tempfile
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public" / "assets" / "diagrams"
CHROME = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")
PLATES = {
    "route": "engraving", "recurrent": "engraving", "more": "engraving", "ppo": "engraving",
    "systems": "engraving", "causal": "engraving",
    "continual": "photocopy", "mob": "photocopy", "harness": "photocopy",
}
INK = np.array([52, 40, 31], float)
PAPER = np.array([246, 238, 222], float)
FOXED = np.array([226, 205, 170], float)


def raster(svg, folder):
    width, height = (int(value) for value in re.search(r'width="(\d+)" height="(\d+)"', svg.read_text(encoding="utf-8")).groups())
    png = folder / f"{svg.stem}.png"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={width},{height}", f"--screenshot={png}", svg.as_uri()], check=True, capture_output=True)
    image = Image.open(png).convert("L")
    assert image.size == (width, height), (svg.name, image.size)
    return np.asarray(image, float) / 255


def blur(x, radius):
    return np.asarray(Image.fromarray(np.uint8(np.clip(x, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(radius)), float) / 255


def smooth(x, low, high):
    t = np.clip((x - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def field(rng, shape, cell):
    """Smooth noise in 0..1 with features about `cell` pixels across."""
    small = rng.random((max(2, shape[0] // cell), max(2, shape[1] // cell)))
    return np.asarray(Image.fromarray(np.uint8(small * 255)).resize(shape[::-1], Image.BICUBIC), float) / 255


def crunch(image, scale):
    image = image.filter(ImageFilter.GaussianBlur(2.0 * scale))
    return image.filter(ImageFilter.UnsharpMask(radius=1.3 * scale * 1.6, percent=445, threshold=10))


def engraving(x, rng):
    h, w = x.shape
    # Ink swells into the paper and breaks where the plate was worn.
    x = smooth(blur(x, 0.8) + (blur(rng.random(x.shape), 0.7) - 0.5) * 0.5, 0.3, 0.72)
    # Paper: fibre running along the sheet, blotches, and yellowing that deepens toward the edges.
    fibre = np.asarray(Image.fromarray(np.uint8(rng.random((h // 3, w // 40)) * 255)).resize((w, h), Image.BILINEAR), float) / 255
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.clip(np.hypot((xx / w - 0.5) * 2, (yy / h - 0.5) * 2) - 0.55, 0, 1) ** 1.5
    age = np.clip(0.18 * field(rng, x.shape, 90) + 0.9 * edge + 0.1 * fibre, 0, 1)[..., None]
    paper = PAPER * (1 - age) + FOXED * age
    # Foxing: a few small rust spots.
    spots = smooth(blur(np.float64(rng.random(x.shape) > 0.99997), 3.5), 0.002, 0.03)[..., None]
    paper = paper * (1 - 0.25 * spots) + np.array([170, 120, 80]) * 0.25 * spots
    rgb = INK + (paper - INK) * x[..., None]
    return crunch(Image.fromarray(np.uint8(np.clip(rgb, 0, 255))), 0.55)


def photocopy(x, rng):
    h, w = x.shape
    # Toner fills the strokes and drops the greys: near-binary, but thin in patches.
    x = smooth(blur(x, 1.1), 0.5, 0.62)
    x = np.maximum(x, 0.42 * smooth(field(rng, x.shape, 45), 0.55, 1.0))
    # The page prints grey, darker at the top where it lifts off the glass, with roller streaks.
    yy = np.arange(h)[:, None] / h
    streaks = blur(np.repeat(rng.random((1, w)), h, 0), 2)
    page = 0.93 - 0.07 * field(rng, x.shape, 120) - 0.05 * streaks - 0.35 * np.exp(-yy / 0.012) - 0.1 * np.exp(-yy / 0.06)
    x = x * page
    # Specks of toner and dust.
    x = np.minimum(x, 1 - smooth(blur(np.float64(rng.random(x.shape) > 0.9997), 1.2), 0.04, 0.12))
    sheet = Image.fromarray(np.uint8(np.clip(x, 0, 1) * 255)).rotate(rng.uniform(-0.7, 0.7), Image.BICUBIC, expand=True, fillcolor=10)
    # The copier bed, black around the sheet, heavier on one side.
    border = int(w * 0.045)
    bed = Image.new("L", (sheet.width + border * 2 + border // 2, sheet.height + border * 2), 10)
    bed.paste(sheet, (border, border))
    return crunch(bed, 0.55)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        for name, look in PLATES.items():
            rng = np.random.default_rng(zlib.crc32(name.encode()))
            image = (engraving if look == "engraving" else photocopy)(raster(HERE / f"{name}.svg", Path(folder)), rng)
            path = OUT / f"{name}.jpg"
            image.save(path, quality=80, optimize=True, progressive=True)
            print(f"{name:10s} {look:10s} {image.size[0]}x{image.size[1]}  {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
