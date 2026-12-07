"""Fetch the cast: each asset in manifest.json, from The Met's Open Access API (`met`) or from
Wikimedia Commons (`commons`, a file title).

Refuses anything the Met doesn't mark public domain, and any Commons file that isn't CC0 or public
domain.
Originals go to CAST_RAW (default
C:\\Users\\devya\\cast-raw\\full), outside the repo; where each one comes from is recorded in
src/app/credits.json.

Run from the repo root:  python -I scripts/cast/fetch.py
"""
import json
import os
import re
import time
from pathlib import Path

import requests

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RAW = Path(os.environ.get("CAST_RAW", r"C:\Users\devya\cast-raw\full"))
API = "https://collectionapi.metmuseum.org/public/collection/v1/objects/"
COMMONS = "https://commons.wikimedia.org/w/api.php"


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
    return record["primaryImage"], {
        "title": record["title"],
        "artist": record.get("artistDisplayName") or "",
        "date": record.get("objectDate") or "",
        "url": record["objectURL"],
        "source": "The Met, public domain",
    }


def commons(asset):
    params = {"action": "query", "format": "json", "titles": asset["commons"], "prop": "imageinfo",
              "iiprop": "url|extmetadata", "iiurlwidth": 1920}  # a standard width: others draw 429s
    page = next(iter(json.loads(get(COMMONS, params))["query"]["pages"].values()))
    info = page["imageinfo"][0]
    meta = info["extmetadata"]
    licence = meta.get("LicenseShortName", {}).get("value")
    if licence not in ("CC0", "Public domain"):
        raise SystemExit(f"{asset['id']}: {asset['commons']} is {licence}, not CC0 or public domain")

    def text(key):  # extmetadata values are HTML
        return re.sub(r"<[^>]+>", "", meta.get(key, {}).get("value", "")).strip()

    return info.get("thumburl") or info["url"], {
        "title": re.sub(r"\.\w+$", "", asset["commons"].removeprefix("File:")),
        "artist": text("Artist"),
        "date": next(iter(re.findall(r"\b(?:18|19|20)\d\d\b", text("DateTimeOriginal"))), ""),  # the year, if any
        "url": info["descriptionurl"],
        "source": f"Wikimedia Commons, {'CC0' if licence == 'CC0' else 'public domain'}",
    }


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))
    credits = []
    for asset in manifest["assets"]:
        image, credit = commons(asset) if "commons" in asset else met(asset)
        path = RAW / f"{asset.get('met', asset['id'])}.jpg"  # as cut.py's original()
        if not path.exists():
            path.write_bytes(get(image))
        if any(other["url"] == credit["url"] for other in credits):
            continue  # two crops of one object: one credit
        credits.append({"id": asset["id"], **credit})
        print(f"{asset['id']}: {credit['title']} ({path.stat().st_size // 1024} KB)")
    (ROOT / "src" / "app" / "credits.json").write_text(json.dumps(credits, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
