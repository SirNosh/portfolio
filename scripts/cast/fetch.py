"""Fetch the cast: each asset in manifest.json, from The Met's Open Access API (`met`) or from
Wikimedia Commons (`commons`, a file title) or English Wikipedia (`wikipedia`, a file title). A picture drawn for the site (`drawn`, an SVG beside this
script) is rendered instead, by Chrome through Playwright, with its transparent ground kept.

Refuses anything the Met doesn't mark public domain, and any wiki file that isn't CC0 or public
domain, unless the asset names its licence (`licence`, as the Hopkins mascot does). An SVG comes as a
PNG render, its transparent ground kept.
Originals go to CAST_RAW (default
C:\\Users\\devya\\cast-raw\\full), outside the repo.

Run from the repo root:  python -I scripts/cast/fetch.py
"""
import json
import os
import time
from pathlib import Path
from urllib.parse import urlsplit

import requests

HERE = Path(__file__).resolve().parent
RAW = Path(os.environ.get("CAST_RAW", r"C:\Users\devya\cast-raw\full"))
API = "https://collectionapi.metmuseum.org/public/collection/v1/objects/"
COMMONS = "https://commons.wikimedia.org/w/api.php"
WIKIPEDIA = "https://en.wikipedia.org/w/api.php"


def get(url, params=None):
    # requests checks certificates against certifi's bundle: Python's view of the Windows store
    # rejects Commons' chain as expired.
    for attempt in range(5):
        time.sleep(0.35)  # the Met refuses a quick burst of requests (403)
        response = requests.get(url, params=params, headers={"User-Agent": "portfolio-cast-fetch/1.0"}, timeout=60)
        if response.status_code != 429:  # Commons rate-limits, and says how long to wait
            break
        time.sleep(int(response.headers.get("Retry-After", 0)) or 10 * (attempt + 1))
    response.raise_for_status()
    return response.content


def met(asset):
    record = json.loads(get(f"{API}{asset['met']}"))
    if not record.get("isPublicDomain") or not record.get("primaryImage"):
        raise SystemExit(f"{asset['id']}: Met object {asset['met']} is not public domain or has no image")
    return record["primaryImage"]


def commons(asset):
    api, title = (COMMONS, asset["commons"]) if "commons" in asset else (WIKIPEDIA, asset["wikipedia"])
    params = {"action": "query", "format": "json", "titles": title, "prop": "imageinfo",
              "iiprop": "url|extmetadata", "iiurlwidth": 1920}  # a standard width: others draw 429s
    page = next(iter(json.loads(get(api, params))["query"]["pages"].values()))
    info = page["imageinfo"][0]
    licence = info["extmetadata"].get("LicenseShortName", {}).get("value")
    if licence not in ("CC0", "Public domain", asset.get("licence", "CC0")):
        raise SystemExit(f"{asset['id']}: {title} is {licence}, not CC0 or public domain")
    return info.get("thumburl") or info["url"]


def draw(asset):
    from playwright.sync_api import sync_playwright
    path = RAW / f"{asset['id']}.png"  # as cut.py's original()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        page = browser.new_page(device_scale_factor=3)
        page.goto((HERE / asset["drawn"]).as_uri())
        page.locator("svg").screenshot(path=path, omit_background=True)
        browser.close()
    return path


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))
    for asset in manifest["assets"]:
        if "drawn" in asset:
            path = draw(asset)
        else:
            image = met(asset) if "met" in asset else commons(asset)
            suffix = ".png" if urlsplit(image).path.endswith(".png") else ".jpg"
            path = RAW / f"{asset.get('met', asset['id'])}{suffix}"  # as cut.py's original()
            if not path.exists():
                path.write_bytes(get(image))
        print(f"{asset['id']}: {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
