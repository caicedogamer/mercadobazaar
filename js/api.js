/* ================================================================
   MERCADOBAZAAR — HYPIXEL API MODULE
   ----------------------------------------------------------------
   Drop this file in your /js/ folder and include it before any
   page script. Every page shares the same API object.

   Endpoints used:
     • GET /skyblock/bazaar        → all bazaar products (no pagination)
     • GET /skyblock/auctions      → auction listings (paginated)

   To get a Hypixel API key:  run  /api new  in-game on Hypixel.
   Keys are stored in localStorage so the user only enters once.
   ================================================================ */

const API = (() => {

  /* ──────────────────────────────────────────────
     CONFIGURATION
  ──────────────────────────────────────────────── */
  const HYPIXEL_BASE = "https://api.hypixel.net";

  /* ──────────────────────────────────────────────
     KEY MANAGEMENT
     Persisted in localStorage so it survives reloads.
  ──────────────────────────────────────────────── */
  let _key = localStorage.getItem("mb_api_key") || "";

  function setKey(k)   { _key = k.trim(); localStorage.setItem("mb_api_key", _key); }
  function getKey()    { return _key; }
  function hasKey()    { return _key.length > 0; }
  function clearKey()  { _key = ""; localStorage.removeItem("mb_api_key"); }

  /* ──────────────────────────────────────────────
     CORE FETCH
     Throws tagged errors so callers can branch on code.
  ──────────────────────────────────────────────── */
  async function hypixelGet(endpoint, params = {}) {
    if (!hasKey()) {
      throw Object.assign(new Error("No API key set"), { code: "NO_KEY" });
    }

    const url = new URL(HYPIXEL_BASE + endpoint);
    url.searchParams.set("key", _key);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

    let res;
    try {
      res = await fetch(url.toString());
    } catch {
      throw Object.assign(new Error("Network error — check your connection"), { code: "NETWORK" });
    }

    if (res.status === 403) {
      throw Object.assign(new Error("Invalid or expired API key"), { code: "INVALID_KEY" });
    }
    if (res.status === 429) {
      throw Object.assign(new Error("Rate limited — wait a minute and retry"), { code: "RATE_LIMIT" });
    }
    if (!res.ok) {
      throw Object.assign(new Error(`HTTP ${res.status}`), { code: "HTTP_ERROR" });
    }

    const json = await res.json();
    if (!json.success) {
      throw Object.assign(
        new Error(json.cause || "Hypixel API returned an error"),
        { code: json.cause || "API_ERROR" }
      );
    }
    return json;
  }

  /* ──────────────────────────────────────────────
     BAZAAR
     Returns all products as a flat array sorted by profit.
     Each item has everything needed to render a card or chart.
  ──────────────────────────────────────────────── */
  async function fetchBazaar() {
    const { products, lastUpdated } = await hypixelGet("/skyblock/bazaar");

    const items = Object.entries(products).map(([id, p]) => {
      const q    = p.quick_status;
      const buy  = q.sellPrice || 0;   // lowest ask  — what buyer pays instantly
      const sell = q.buyPrice  || 0;   // highest bid — what seller receives instantly
      const profit = buy - sell;        // ask − bid  = flip margin (positive when spread > 0)
      const margin = sell > 0 ? (profit / sell) * 100 : 0;

      return {
        id,
        name:         idToName(id),
        displayName:  idToDisplayName(id),
        buy:          round(buy),
        sell:         round(sell),
        profit:       round(profit),
        margin:       round(margin),
        buyVolume:    q.buyVolume    || 0,
        sellVolume:   q.sellVolume   || 0,
        buyWeekly:    q.buyMovingWeek  || 0,
        sellWeekly:   q.sellMovingWeek || 0,
        // Raw order book summaries (top 5 each side)
        sellOrders: (p.sell_summary || []).slice(0, 5),
        buyOrders:  (p.buy_summary  || []).slice(0, 5),
        type:         "bazaar",
        lastUpdated,
      };
    });

    // Drop items with no market activity (both sides zero)
    return items.filter(i => i.buy > 0 || i.sell > 0);
  }

  /* ──────────────────────────────────────────────
     BAZAAR — SINGLE ITEM
     Used by item.html for the detailed view.
  ──────────────────────────────────────────────── */
  async function fetchBazaarItem(itemId) {
    const { products } = await hypixelGet("/skyblock/bazaar");
    const p = products[itemId];
    if (!p) throw new Error(`"${itemId}" not found in Bazaar`);

    const q = p.quick_status;
    return {
      id:          itemId,
      name:        idToName(itemId),
      displayName: idToDisplayName(itemId),
      buy:         round(q.sellPrice),   // lowest ask  — insta-buy price
      sell:        round(q.buyPrice),    // highest bid — insta-sell price
      buyVolume:   q.buyVolume,
      sellVolume:  q.sellVolume,
      buyWeekly:   q.buyMovingWeek,
      sellWeekly:  q.sellMovingWeek,
      sellOrders:  (p.sell_summary || []).slice(0, 10),
      buyOrders:   (p.buy_summary  || []).slice(0, 10),
      type:        "bazaar",
    };
  }

  /* ──────────────────────────────────────────────
     AUCTIONS
     Returns one page (≈ 1 000 auctions per page).
     To load all, iterate pages 0 → totalPages-1.
  ──────────────────────────────────────────────── */
  async function fetchAuctions(page = 0) {
    const data = await hypixelGet("/skyblock/auctions", { page });

    return {
      page:          data.page,
      totalPages:    data.totalPages,
      totalAuctions: data.totalAuctions,
      lastUpdated:   data.lastUpdated,
      items: data.auctions.map(a => {
        // Derive a stable ID from the item name (used for image lookup)
        const rawId = a.item_name
          .toUpperCase()
          .replaceAll(" ", "_")
          .replace(/[^A-Z0-9_]/g, "");

        return {
          uuid:        a.uuid,
          id:          rawId,
          name:        a.item_name.replaceAll(" ", "_"),
          displayName: a.item_name,
          bid:         a.highest_bid_amount || a.starting_bid,
          startBid:    a.starting_bid,
          // Time remaining (ms)
          end:         a.end,
          bin:         a.bin || false,   // Buy-It-Now listing
          tier:        a.tier || "COMMON",
          category:    a.category || "misc",
          lore:        a.item_lore || "",
          extra:       a.extra || "",
          type:        "auction",
        };
      }),
    };
  }

  /* ──────────────────────────────────────────────
     NAME / IMAGE UTILITIES
     Hypixel IDs are ALL_CAPS_UNDERSCORED.
     Image files follow a different casing convention.
     Add new entries to NAME_MAP for any exceptions.
  ──────────────────────────────────────────────── */

  /**
   * Add overrides here when a Hypixel item ID maps to a
   * differently-named image file.  The value should match
   * exactly what comes before "_Minecraft.webp" in /Images_/
   * To add a new item:
   *   1. Drop the image into the correct /Images_/ folder.
   *   2. Add an entry below if the auto-converter gets it wrong.
   */
  const NAME_MAP = {
    // Bazaar
    GOLD_INGOT:           "Gold",
    IRON_INGOT:           "Iron_Ingot",
    SUGAR_CANE:           "Sugar_Cane",
    GOLDEN_CARROT:        "Golden_carrot",
    RAW_PORKCHOP:         "Raw_Porkchop",
    COOKED_PORKCHOP:      "Cooked_Porkchop",
    RAW_MUTTON:           "Raw_Mutton",
    COOKED_MUTTON:        "Cooked_Mutton",
    ROTTEN_FLESH:         "Rotten_Flesh",
    BLOCK_OF_COAL:        "Block_of_Coal",
    BLOCK_OF_COPPER:      "Block_of_Copper",
    BLOCK_OF_DIAMOND:     "Block_of_Diamond",
    BLOCK_OF_EMERALD:     "Block_of_Emerald",
    BLOCK_OF_GOLD:        "Block_of_Gold",
    COPPER_INGOT:         "Copper_Ingot",
    // Auction
    COPPER_SWORD:         "Copper_Sword",
    DIAMOND_SWORD:        "Diamond_Sword",
    GOLDEN_SWORD:         "Golden_Sword",
    IRON_SWORD:           "Iron_Sword",
    NETHERITE_SWORD:      "Netherite_Sword",
    STONE_SWORD:          "Stone_Sword",
    WOODEN_SWORD:         "Wooden_Sword",
    /*
     * ── HOW TO ADD MORE ──────────────────────────────────────────
     * HYPIXEL_ITEM_ID: "YourImageFileName",
     * Example:
     *   ENCHANTED_DIAMOND: "Enchanted_Diamond",
     * ────────────────────────────────────────────────────────────
     */
  };

  /**
   * Auto-converts HYPIXEL_ID → Title_Case_Name as a fallback
   * when an ID isn't in NAME_MAP.
   * Example: ENCHANTED_GOLD_INGOT → Enchanted_Gold_Ingot
   */
  function idToName(id) {
    if (NAME_MAP[id]) return NAME_MAP[id];
    return id
      .split("_")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join("_");
  }

  function idToDisplayName(id) {
    return idToName(id).replaceAll("_", " ");
  }

  /** Returns the primary (webp) src for an item image. */
  function imageSrc(name, type = "bazaar") {
    return `../Images_${type}/${name}_Minecraft.webp`;
  }

  /** Returns the png fallback src. */
  function imageFallback(name, type = "bazaar") {
    return `../Images_${type}/${name}_Minecraft.png`;
  }

  /**
   * Sets img.src with a three-step fallback chain:
   *   1. GitHub Minecraft asset CDN  (covers all vanilla MC items)
   *   2. Local .webp file            (items you've added manually)
   *   3. Local .png file             (last resort)
   *
   * Pass the item's raw Hypixel id (e.g. "GOLD_INGOT") as the
   * optional fourth arg so the GitHub URL is built correctly.
   * Without it, .name is used (works for most items).
   */
  const MC_ASSETS     = "https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/1.21/assets/minecraft/textures/item";
  const COFLNET_ICONS = "https://sky.coflnet.com/static/icon";

  function setImage(el, name, type = "bazaar", id = null) {
    const mcName  = (id || name).toLowerCase(); // e.g. "gold_ingot"
    const coflId  = (id || name).toUpperCase(); // e.g. "GOLD_INGOT"

    // 1. GitHub vanilla MC assets
    el.src = `${MC_ASSETS}/${mcName}.png`;
    el.onerror = () => {
      // 2. Coflnet CDN — covers all SkyBlock items (enchanted, custom, etc.)
      el.onerror = () => {
        // 3. Local .webp (manually added files)
        el.onerror = () => {
          // 4. Local .png (downloaded by download-images.py)
          el.onerror = null;
          el.src = imageFallback(name, type);
        };
        el.src = imageSrc(name, type);
      };
      el.src = `${COFLNET_ICONS}/${coflId}`;
    };
  }

  /* ──────────────────────────────────────────────
     NUMBER FORMATTING
  ──────────────────────────────────────────────── */

  function round(n, decimals = 2) {
    return Number(Number(n).toFixed(decimals));
  }

  /**
   * Human-readable coin amounts.
   * 1 234 567  →  "1.23M"
   * 12 345     →  "12.3k"
   * 987.65     →  "987.65"
   */
  function fmt(n) {
    const abs = Math.abs(n);
    if (abs >= 1e9) return (n / 1e9).toFixed(2) + "B";
    if (abs >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (abs >= 1e3) return (n / 1e3).toFixed(1) + "k";
    return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  /** ms remaining → human label, e.g. "2h 14m" */
  function fmtTimeLeft(endMs) {
    const ms = endMs - Date.now();
    if (ms <= 0) return "Ended";
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const d = Math.floor(h / 24);
    if (d > 0)  return `${d}d ${h % 24}h`;
    if (h > 0)  return `${h}h ${m % 60}m`;
    return `${m}m`;
  }

  /* ──────────────────────────────────────────────
     TIER COLOURS  (Hypixel rarity palette)
  ──────────────────────────────────────────────── */
  const TIER_COLORS = {
    COMMON:    "#aaaaaa",
    UNCOMMON:  "#55ff55",
    RARE:      "#5555ff",
    EPIC:      "#aa00aa",
    LEGENDARY: "#ffaa00",
    MYTHIC:    "#ff55ff",
    DIVINE:    "#55ffff",
    SPECIAL:   "#ff5555",
    VERY_SPECIAL: "#ff5555",
  };
  function tierColor(tier) { return TIER_COLORS[tier] || "#ffffff"; }

  /* ──────────────────────────────────────────────
     PUBLIC API
  ──────────────────────────────────────────────── */
  return {
    // Key management
    setKey, getKey, hasKey, clearKey,

    // Data fetchers
    fetchBazaar, fetchBazaarItem, fetchAuctions,

    // Name / image helpers
    idToName, idToDisplayName,
    imageSrc, imageFallback, setImage,
    NAME_MAP,

    // Formatting
    fmt, round, fmtTimeLeft, tierColor,
  };

})();
