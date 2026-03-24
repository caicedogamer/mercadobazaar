"""
download-images-auction.py
Downloads auction item images from sky.coflnet.com into images_auction/

Fetches every page of the live Auction House, collects unique item IDs,
then downloads one image per unique item — skipping any that already exist.

Usage:
    python download-images-auction.py YOUR_HYPIXEL_API_KEY
"""

import sys
import os
import time
import re
import urllib.request
import urllib.parse
import json

# ── CLI ───────────────────────────────────────────────────────────────
if len(sys.argv) < 2:
    print("Usage: python download-images-auction.py YOUR_HYPIXEL_API_KEY")
    sys.exit(1)

API_KEY = sys.argv[1]

# ── PATHS ─────────────────────────────────────────────────────────────
SCRIPT_DIR   = os.path.dirname(os.path.abspath(__file__))
AUCTION_DIR  = os.path.join(SCRIPT_DIR, "images_auction")

# ── HELPERS ───────────────────────────────────────────────────────────
def fetch_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "MercadoBazaar-ImageFetcher/1.0"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read())

def download_file(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "MercadoBazaar-ImageFetcher/1.0"})
    with urllib.request.urlopen(req, timeout=10) as response:
        data = response.read()
    # Reject suspiciously small responses (likely error pages, not images)
    if len(data) < 500:
        raise ValueError("Response too small — likely not a valid image")
    with open(dest, "wb") as f:
        f.write(data)

def already_exists(name):
    """Check both .webp and .png in the auction folder."""
    return (
        os.path.exists(os.path.join(AUCTION_DIR, f"{name}_Minecraft.webp")) or
        os.path.exists(os.path.join(AUCTION_DIR, f"{name}_Minecraft.png"))
    )

def item_name_to_filename(item_name):
    """Mirror what api.js does: spaces → underscores, keep original casing."""
    return item_name.replace(" ", "_")

def item_name_to_id(item_name):
    """Mirror rawId logic in api.js: uppercase + strip non-alphanumeric."""
    return re.sub(r"[^A-Z0-9_]", "", item_name.upper().replace(" ", "_"))

# ── MAIN ──────────────────────────────────────────────────────────────
def run():
    os.makedirs(AUCTION_DIR, exist_ok=True)

    # ── 1. Discover all unique items across all auction pages ─────────
    print("\nFetching auction page 0 to get total page count…")
    first = fetch_json(
        f"https://api.hypixel.net/skyblock/auctions?key={API_KEY}&page=0"
    )
    if not first.get("success"):
        print(f"Hypixel API error: {first.get('cause', 'check your API key')}")
        sys.exit(1)

    total_pages = first["totalPages"]
    print(f"Total auction pages: {total_pages}  ({first['totalAuctions']:,} auctions)\n")
    print("Scanning all pages to collect unique item IDs…")

    # Maps  item_id → item_name  (we need both for filename and CDN URL)
    unique_items = {}

    def collect(auctions):
        for a in auctions:
            item_name = a.get("item_name", "")
            if not item_name:
                continue
            item_id   = item_name_to_id(item_name)
            file_name = item_name_to_filename(item_name)
            if item_id and item_id not in unique_items:
                unique_items[item_id] = file_name

    collect(first["auctions"])

    for page in range(1, total_pages):
        try:
            data = fetch_json(
                f"https://api.hypixel.net/skyblock/auctions?key={API_KEY}&page={page}"
            )
            collect(data.get("auctions", []))
            print(f"  Scanned page {page + 1}/{total_pages}  "
                  f"({len(unique_items):,} unique items so far)", end="\r")
        except Exception as e:
            print(f"\n  Page {page} failed: {e} — skipping")
        time.sleep(0.08)   # stay within Hypixel rate limits

    print(f"\nFound {len(unique_items):,} unique auction items\n")

    # ── 2. Download missing images ─────────────────────────────────────
    items      = list(unique_items.items())   # [(id, filename), ...]
    total      = len(items)
    downloaded = skipped = failed = 0

    for i, (item_id, file_name) in enumerate(items, 1):
        tag = f"[{i:>4}/{total}]"

        if already_exists(file_name):
            skipped += 1
            continue

        dest    = os.path.join(AUCTION_DIR, f"{file_name}_Minecraft.png")
        img_url = f"https://sky.coflnet.com/static/icon/{urllib.parse.quote(item_id)}"

        try:
            download_file(img_url, dest)
            downloaded += 1
            print(f"{tag} ✓  {item_id:<45} → {file_name}_Minecraft.png")
        except Exception as e:
            failed += 1
            print(f"{tag} ✗  {item_id:<45}   {e}")

        time.sleep(0.12)   # ~8 req/s — polite to Coflnet

    print(f"""
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Auction images
  Downloaded : {downloaded}
  Skipped    : {skipped}  (already had a local file)
  Failed     : {failed}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
""")

if __name__ == "__main__":
    try:
        run()
    except KeyboardInterrupt:
        print("\nCancelled.")
    except Exception as e:
        print(f"\nFatal error: {e}")
        sys.exit(1)
