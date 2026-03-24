/**
 * download-images.js
 * Downloads item images from sky.coflnet.com into Images_bazaar/
 *
 * Usage:
 *   node download-images.js YOUR_HYPIXEL_API_KEY
 *
 * - Skips items that already have a local image (any format)
 * - Adds a small delay between requests to be polite to Coflnet
 * - Saves as {Name}_Minecraft.png  (matches setImage() fallback in api.js)
 */

const https = require("https");
const fs    = require("fs");
const path  = require("path");

/* ── CLI ─────────────────────────────────────────────────────────── */
const API_KEY = process.argv[2];
if (!API_KEY) {
  console.error("Usage: node download-images.js YOUR_HYPIXEL_API_KEY");
  process.exit(1);
}

/* ── PATHS ───────────────────────────────────────────────────────── */
const BAZAAR_DIR  = path.join(__dirname, "Images_bazaar");
const AUCTION_DIR = path.join(__dirname, "images_auction");

/* ── NAME MAP (must match api.js) ────────────────────────────────── */
const NAME_MAP = {
  GOLD_INGOT:       "Gold",
  IRON_INGOT:       "Iron_Ingot",
  SUGAR_CANE:       "Sugar_Cane",
  GOLDEN_CARROT:    "Golden_carrot",
  RAW_PORKCHOP:     "Raw_Porkchop",
  COOKED_PORKCHOP:  "Cooked_Porkchop",
  RAW_MUTTON:       "Raw_Mutton",
  COOKED_MUTTON:    "Cooked_Mutton",
  ROTTEN_FLESH:     "Rotten_Flesh",
  BLOCK_OF_COAL:    "Block_of_Coal",
  BLOCK_OF_COPPER:  "Block_of_Copper",
  BLOCK_OF_DIAMOND: "Block_of_Diamond",
  BLOCK_OF_EMERALD: "Block_of_Emerald",
  BLOCK_OF_GOLD:    "Block_of_Gold",
  COPPER_INGOT:     "Copper_Ingot",
  COPPER_SWORD:     "Copper_Sword",
  DIAMOND_SWORD:    "Diamond_Sword",
  GOLDEN_SWORD:     "Golden_Sword",
  IRON_SWORD:       "Iron_Sword",
  NETHERITE_SWORD:  "Netherite_Sword",
  STONE_SWORD:      "Stone_Sword",
  WOODEN_SWORD:     "Wooden_Sword",
};

function idToName(id) {
  if (NAME_MAP[id]) return NAME_MAP[id];
  return id
    .split("_")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("_");
}

/* ── HELPERS ─────────────────────────────────────────────────────── */
function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let raw = "";
      res.on("data", c => (raw += c));
      res.on("end", () => {
        try { resolve(JSON.parse(raw)); }
        catch (e) { reject(new Error("JSON parse failed")); }
      });
    }).on("error", reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);

    https.get(url, res => {
      // Follow redirects (Coflnet may redirect)
      if (res.statusCode === 301 || res.statusCode === 302) {
        file.close();
        fs.unlink(dest, () => {});
        downloadFile(res.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) {
        file.close();
        fs.unlink(dest, () => {});
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      res.pipe(file);
      file.on("finish", () => { file.close(); resolve(); });
      file.on("error",  err => { fs.unlink(dest, () => {}); reject(err); });
    }).on("error", err => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

function alreadyExists(dir, name) {
  return (
    fs.existsSync(path.join(dir, `${name}_Minecraft.webp`)) ||
    fs.existsSync(path.join(dir, `${name}_Minecraft.png`))
  );
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ── MAIN ────────────────────────────────────────────────────────── */
async function run() {
  // Ensure folders exist
  [BAZAAR_DIR, AUCTION_DIR].forEach(d => {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  });

  /* ── 1. BAZAAR items ─────────────────────────────────────────── */
  console.log("\nFetching bazaar product list from Hypixel…");
  const bazaarData = await fetchJson(
    `https://api.hypixel.net/skyblock/bazaar?key=${API_KEY}`
  );
  if (!bazaarData.success) {
    throw new Error(bazaarData.cause || "Hypixel API error (check your key)");
  }

  const ids = Object.keys(bazaarData.products);
  console.log(`Found ${ids.length} bazaar products\n`);

  let downloaded = 0, skipped = 0, failed = 0;

  for (let i = 0; i < ids.length; i++) {
    const id   = ids[i];
    const name = idToName(id);
    const dest = path.join(BAZAAR_DIR, `${name}_Minecraft.png`);
    const tag  = `[${String(i + 1).padStart(3)}/${ids.length}]`;

    if (alreadyExists(BAZAAR_DIR, name)) {
      skipped++;
      continue;
    }

    const imgUrl = `https://sky.coflnet.com/static/icon/${encodeURIComponent(id)}`;

    try {
      await downloadFile(imgUrl, dest);
      downloaded++;
      console.log(`${tag} ✓  ${id.padEnd(40)} → ${name}_Minecraft.png`);
    } catch (err) {
      failed++;
      console.log(`${tag} ✗  ${id.padEnd(40)}   ${err.message}`);
    }

    await sleep(120); // ~8 req/s — polite to Coflnet
  }

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Bazaar images
  Downloaded : ${downloaded}
  Skipped    : ${skipped}  (already had a local file)
  Failed     : ${failed}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
}

run().catch(err => {
  console.error("\nFatal error:", err.message);
  process.exit(1);
});
