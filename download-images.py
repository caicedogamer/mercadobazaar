"""
download-images.py
Downloads bazaar item images from sky.coflnet.com into Images_bazaar/

Usage:
    python download-images.py YOUR_HYPIXEL_API_KEY
"""

import sys
import os
import time
import urllib.request
import urllib.parse
import json

# ── CLI ───────────────────────────────────────────────────────────────
if len(sys.argv) < 2:
    print("Usage: python download-images.py YOUR_HYPIXEL_API_KEY")
    sys.exit(1)

API_KEY = sys.argv[1]

# ── PATHS ─────────────────────────────────────────────────────────────
SCRIPT_DIR  = os.path.dirname(os.path.abspath(__file__))
BAZAAR_DIR  = os.path.join(SCRIPT_DIR, "Images_bazaar")
AUCTION_DIR = os.path.join(SCRIPT_DIR, "images_auction")

# ── NAME MAP (must match api.js) ──────────────────────────────────────
NAME_MAP = {
    "GOLD_INGOT":       "Gold",
    "IRON_INGOT":       "Iron_Ingot",
    "SUGAR_CANE":       "Sugar_Cane",
    "GOLDEN_CARROT":    "Golden_carrot",
    "RAW_PORKCHOP":     "Raw_Porkchop",
    "COOKED_PORKCHOP":  "Cooked_Porkchop",
    "RAW_MUTTON":       "Raw_Mutton",
    "COOKED_MUTTON":    "Cooked_Mutton",
    "ROTTEN_FLESH":     "Rotten_Flesh",
    "BLOCK_OF_COAL":    "Block_of_Coal",
    "BLOCK_OF_COPPER":  "Block_of_Copper",
    "BLOCK_OF_DIAMOND": "Block_of_Diamond",
    "BLOCK_OF_EMERALD": "Block_of_Emerald",
    "BLOCK_OF_GOLD":    "Block_of_Gold",
    "COPPER_INGOT":     "Copper_Ingot",
    "COPPER_SWORD":     "Copper_Sword",
    "DIAMOND_SWORD":    "Diamond_Sword",
    "GOLDEN_SWORD":     "Golden_Sword",
    "IRON_SWORD":       "Iron_Sword",
    "NETHERITE_SWORD":  "Netherite_Sword",
    "STONE_SWORD":      "Stone_Sword",
    "WOODEN_SWORD":     "Wooden_Sword",
}

def id_to_name(item_id):
    if item_id in NAME_MAP:
        return NAME_MAP[item_id]
    return "_".join(w.capitalize() for w in item_id.split("_"))

# ── HELPERS ───────────────────────────────────────────────────────────
def already_exists(folder, name):
    return (
        os.path.exists(os.path.join(folder, f"{name}_Minecraft.webp")) or
        os.path.exists(os.path.join(folder, f"{name}_Minecraft.png"))
    )

def download_file(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "MercadoBazaar-ImageFetcher/1.0"})
    with urllib.request.urlopen(req, timeout=10) as response:
        with open(dest, "wb") as f:
            f.write(response.read())

# ── MAIN ──────────────────────────────────────────────────────────────
def run():
    os.makedirs(BAZAAR_DIR,  exist_ok=True)
    os.makedirs(AUCTION_DIR, exist_ok=True)

    # 1. Fetch bazaar product list
    print("\nFetching bazaar product list from Hypixel…")
    bazaar_url = f"https://api.hypixel.net/skyblock/bazaar?key={API_KEY}"
    req = urllib.request.Request(bazaar_url, headers={"User-Agent": "MercadoBazaar/1.0"})

    with urllib.request.urlopen(req, timeout=15) as r:
        data = json.loads(r.read())

    if not data.get("success"):
        print(f"Hypixel API error: {data.get('cause', 'unknown — check your API key')}")
        sys.exit(1)

    ids = list(data["products"].keys())
    total = len(ids)
    print(f"Found {total} bazaar products\n")

    downloaded = skipped = failed = 0

    for i, item_id in enumerate(ids, 1):
        name = id_to_name(item_id)
        dest = os.path.join(BAZAAR_DIR, f"{name}_Minecraft.png")
        tag  = f"[{i:>3}/{total}]"

        if already_exists(BAZAAR_DIR, name):
            skipped += 1
            continue

        img_url = f"https://sky.coflnet.com/static/icon/{urllib.parse.quote(item_id)}"

        try:
            download_file(img_url, dest)
            downloaded += 1
            print(f"{tag} ✓  {item_id:<40} → {name}_Minecraft.png")
        except Exception as e:
            failed += 1
            print(f"{tag} ✗  {item_id:<40}   {e}")

        time.sleep(0.12)  # ~8 req/s

    print(f"""
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Bazaar images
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
