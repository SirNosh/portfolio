"""Fetch the cast: each asset in manifest.json from The Met's Open Access API.

Refuses anything the Met doesn't mark public domain. Originals go to CAST_RAW (default
C:\\Users\\devya\\cast-raw\\full), outside the repo; the credits the site shows go to
src/app/credits.json.

Run from the repo root:  python -I scripts/cast/fetch.py
"""
import json
import os
import time
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RAW = Path(os.environ.get("CAST_RAW", r"C:\Users\devya\cast-raw\full"))
API = "https://collectionapi.metmuseum.org/public/collection/v1/objects/"


def get(url):
    time.sleep(0.35)  # the API refuses a quick burst of requests (403)
    request = urllib.request.Request(urllib.parse.quote(url, safe=":/?=&"), headers={"User-Agent": "portfolio-cast-fetch/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))
    credits = []
    for asset in manifest["assets"]:
        record = json.loads(get(f"{API}{asset['met']}"))
        if not record.get("isPublicDomain") or not record.get("primaryImage"):
            raise SystemExit(f"{asset['id']}: Met object {asset['met']} is not public domain or has no image")
        path = RAW / f"{asset['met']}.jpg"
        if not path.exists():
            path.write_bytes(get(record["primaryImage"]))
        if any(credit["url"] == record["objectURL"] for credit in credits):
            continue  # two crops of one object: one credit
        credits.append({
            "id": asset["id"],
            "title": record["title"],
            "artist": record.get("artistDisplayName") or "",
            "date": record.get("objectDate") or "",
            "url": record["objectURL"],
        })
        print(f"{asset['id']}: {record['title']} ({path.stat().st_size // 1024} KB)")
    (ROOT / "src" / "app" / "credits.json").write_text(json.dumps(credits, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
