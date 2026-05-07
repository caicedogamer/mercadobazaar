/* ================================================================
   MERCADOBAZAAR — HYPIXEL API MODULE
   ----------------------------------------------------------------
   Endpoints used (v2, all public — no API key required):
     • GET /v2/skyblock/bazaar   → all bazaar products (no pagination)
     • GET /v2/skyblock/auctions → auction listings (paginated)

   Key management is retained for authenticated v2 endpoints if
   needed in the future. When a key is present it is sent via the
   "API-Key" request header — never as a query parameter.
   ================================================================ */

const API = (() => {

  /* ──────────────────────────────────────────────
     CONFIGURATION
  ──────────────────────────────────────────────── */
  const HYPIXEL_BASE = "https://api.hypixel.net";

  /* ──────────────────────────────────────────────
     KEY MANAGEMENT
     Retained for authenticated endpoints; not required
     for /v2/skyblock/bazaar or /v2/skyblock/auctions.
  ──────────────────────────────────────────────── */
  let _key = localStorage.getItem("mb_api_key") || "";

  function setKey(k)   { _key = k.trim(); localStorage.setItem("mb_api_key", _key); }
  function getKey()    { return _key; }
  function hasKey()    { return _key.length > 0; }
  function clearKey()  { _key = ""; localStorage.removeItem("mb_api_key"); }

  /* ──────────────────────────────────────────────
     HTML ESCAPE HELPER
     Use whenever API-provided strings go into innerHTML.
  ──────────────────────────────────────────────── */
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ──────────────────────────────────────────────
     PUBLIC FETCH  (no auth required)
     Used for /v2/skyblock/bazaar and /v2/skyblock/auctions.
  ──────────────────────────────────────────────── */
  async function publicGet(endpoint, params = {}) {
    const url = new URL(HYPIXEL_BASE + endpoint);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

    let res;
    try {
      res = await fetch(url.toString());
    } catch {
      throw Object.assign(new Error("Network error — check your connection"), { code: "NETWORK" });
    }

    if (res.status === 404) {
      throw Object.assign(new Error("Endpoint not found (404) — the API path may have changed"), { code: "NOT_FOUND" });
    }
    if (res.status === 422) {
      throw Object.assign(new Error("Invalid request parameters (422)"), { code: "INVALID_PARAMS" });
    }
    if (res.status === 429) {
      throw Object.assign(new Error("Rate limited — wait a minute and retry"), { code: "RATE_LIMIT" });
    }
    if (res.status === 503) {
      throw Object.assign(new Error("Hypixel API is temporarily unavailable — try again in a moment"), { code: "UNAVAILABLE" });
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
     AUTHENTICATED FETCH  (API-Key header)
     For endpoints that require a valid key.
  ──────────────────────────────────────────────── */
  async function hypixelGet(endpoint, params = {}) {
    if (!hasKey()) {
      throw Object.assign(new Error("No API key set"), { code: "NO_KEY" });
    }

    const url = new URL(HYPIXEL_BASE + endpoint);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

    let res;
    try {
      res = await fetch(url.toString(), { headers: { "API-Key": _key } });
    } catch {
      throw Object.assign(new Error("Network error — check your connection"), { code: "NETWORK" });
    }

    if (res.status === 403) {
      throw Object.assign(new Error("Invalid or expired API key"), { code: "INVALID_KEY" });
    }
    if (res.status === 404) {
      throw Object.assign(new Error("Endpoint not found (404)"), { code: "NOT_FOUND" });
    }
    if (res.status === 422) {
      throw Object.assign(new Error("Invalid request parameters (422)"), { code: "INVALID_PARAMS" });
    }
    if (res.status === 429) {
      throw Object.assign(new Error("Rate limited — wait a minute and retry"), { code: "RATE_LIMIT" });
    }
    if (res.status === 503) {
      throw Object.assign(new Error("Hypixel API is temporarily unavailable — try again in a moment"), { code: "UNAVAILABLE" });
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
     BAZAAR  (public — no key needed)
     Returns all products as a flat array sorted by profit.
  ──────────────────────────────────────────────── */
  async function fetchBazaar() {
    const { products, lastUpdated } = await publicGet("/v2/skyblock/bazaar");

    const items = Object.entries(products).map(([id, p]) => {
      const q      = p.quick_status;
      const buy    = (p.sell_summary?.[0]?.pricePerUnit) || q.sellPrice || 0;
      const sell   = (p.buy_summary?.[0]?.pricePerUnit)  || q.buyPrice  || 0;
      const profit = buy - sell;
      const margin = sell > 0 ? (profit / sell) * 100 : 0;

      return {
        id,
        name:        idToName(id),
        displayName: idToDisplayName(id),
        buy:         round(buy),
        sell:        round(sell),
        profit:      round(profit),
        margin:      round(margin),
        buyVolume:   q.buyVolume    || 0,
        sellVolume:  q.sellVolume   || 0,
        buyWeekly:   q.buyMovingWeek  || 0,
        sellWeekly:  q.sellMovingWeek || 0,
        sellOrders:  (p.sell_summary || []).slice(0, 5),
        buyOrders:   (p.buy_summary  || []).slice(0, 5),
        type:        "bazaar",
        lastUpdated,
      };
    });

    return items.filter(i => i.buy > 0 || i.sell > 0);
  }

  /* ──────────────────────────────────────────────
     BAZAAR — SINGLE ITEM  (public — no key needed)
     Used by item.html for the detailed view.
  ──────────────────────────────────────────────── */
  async function fetchBazaarItem(itemId) {
    const { products } = await publicGet("/v2/skyblock/bazaar");
    const p = products[itemId];
    if (!p) throw new Error(`"${itemId}" not found in Bazaar`);

    const q = p.quick_status;
    return {
      id:          itemId,
      name:        idToName(itemId),
      displayName: idToDisplayName(itemId),
      buy:         round(q.sellPrice),
      sell:        round(q.buyPrice),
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
     AUCTIONS  (public — no key needed)
     Returns one page (≈ 1 000 auctions per page).
  ──────────────────────────────────────────────── */
  async function fetchAuctions(page = 0) {
    const data = await publicGet("/v2/skyblock/auctions", { page });

    return {
      page:          data.page,
      totalPages:    data.totalPages,
      totalAuctions: data.totalAuctions,
      lastUpdated:   data.lastUpdated,
      items: data.auctions.map(a => {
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
          end:         a.end,
          bin:         a.bin || false,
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
  ──────────────────────────────────────────────── */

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
     * ────────────────────────────────────────────────────────────
     */
  };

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

  function imageSrc(name, type = "bazaar") {
    return `../Images_${type}/${name}_Minecraft.webp`;
  }

  function imageFallback(name, type = "bazaar") {
    return `../Images_${type}/${name}_Minecraft.png`;
  }

  const MC_ASSETS     = "https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/1.21/assets/minecraft/textures/item";
  const COFLNET_ICONS = "https://sky.coflnet.com/static/icon";

  /* Cache of URLs that have already 404'd this session so the browser
     does not hammer failed endpoints on every card render. */
  const _failedUrls = new Set();

  /**
   * Sets img.src with a four-step fallback chain, local-first:
   *   1. Local .webp  (manually added or downloaded assets)
   *   2. Local .png   (downloaded by download-images.js)
   *   3. GitHub Minecraft asset CDN  (vanilla MC items)
   *   4. Coflnet CDN  (SkyBlock custom / enchanted items)
   */
  function setImage(el, name, type = "bazaar", id = null) {
    const mcName = (id || name).toLowerCase();
    const coflId = (id || name).toUpperCase();

    const srcs = [
      imageSrc(name, type),
      imageFallback(name, type),
      `${MC_ASSETS}/${mcName}.png`,
      `${COFLNET_ICONS}/${coflId}`,
    ];

    function tryNext(i) {
      if (i >= srcs.length) { el.onerror = null; return; }
      const src = srcs[i];
      if (_failedUrls.has(src)) { tryNext(i + 1); return; }
      el.onerror = () => { _failedUrls.add(src); el.onerror = null; tryNext(i + 1); };
      el.src = src;
    }

    tryNext(0);
  }

  /* ──────────────────────────────────────────────
     NUMBER FORMATTING
  ──────────────────────────────────────────────── */

  function round(n, decimals = 2) {
    return Number(Number(n).toFixed(decimals));
  }

  function fmt(n) {
    const abs = Math.abs(n);
    if (abs >= 1e9) return (n / 1e9).toFixed(2) + "B";
    if (abs >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (abs >= 1e3) return (n / 1e3).toFixed(1) + "k";
    return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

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
    COMMON:       "#aaaaaa",
    UNCOMMON:     "#55ff55",
    RARE:         "#5555ff",
    EPIC:         "#aa00aa",
    LEGENDARY:    "#ffaa00",
    MYTHIC:       "#ff55ff",
    DIVINE:       "#55ffff",
    SPECIAL:      "#ff5555",
    VERY_SPECIAL: "#ff5555",
  };
  function tierColor(tier) { return TIER_COLORS[tier] || "#ffffff"; }

  /* ──────────────────────────────────────────────
     PUBLIC API
  ──────────────────────────────────────────────── */
  return {
    // Key management (for authenticated endpoints)
    setKey, getKey, hasKey, clearKey,

    // HTML escape helper
    esc,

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
