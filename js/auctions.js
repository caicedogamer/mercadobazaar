/* ════════════════════════════════════════════
   STATE
════════════════════════════════════════════ */
let pageData    = null;
let currentPage = 0;
let sortKey     = "endSoon";
let searchQuery = "";
let catFilter   = "all";
let binOnly     = false;

/* ════════════════════════════════════════════
   DATA LOADING
════════════════════════════════════════════ */
async function loadAuctions(page) {
  page = Math.max(0, page || 0);

  document.getElementById("grid").style.display         = "none";
  document.getElementById("statusBar").style.display    = "none";
  document.getElementById("pagination").style.display   = "none";
  document.getElementById("resultsCount").style.display = "none";
  document.getElementById("loadingArea").style.display  = "block";

  const loadingArea = document.getElementById("loadingArea");
  loadingArea.innerHTML = "";
  const spinner = document.createElement("div");
  spinner.className = "spinner";
  const msg = document.createElement("p");
  msg.textContent = `Loading Auction House (page ${page + 1})…`;
  loadingArea.append(spinner, msg);

  try {
    pageData    = await API.fetchAuctions(page);
    currentPage = pageData.page;

    loadingArea.style.display = "none";
    document.getElementById("grid").style.display         = "grid";
    document.getElementById("statusBar").style.display    = "flex";
    document.getElementById("pagination").style.display   = "flex";
    document.getElementById("resultsCount").style.display = "block";

    const ts  = new Date().toLocaleTimeString();
    const dot = document.createElement("span");
    dot.className = "live-dot";
    dot.textContent = "●";
    const statusText = document.getElementById("statusText");
    statusText.textContent = "";
    statusText.append(dot, ` LIVE · ${pageData.totalAuctions.toLocaleString()} auctions · updated ${ts}`);

    applyAndRender();

  } catch (err) {
    loadingArea.innerHTML = "";

    const box = document.createElement("div");
    box.className = "error-box";

    const h3  = document.createElement("h3");
    h3.textContent = "Failed to load Auctions";

    const p   = document.createElement("p");
    p.textContent = err.message;

    const btn = document.createElement("button");
    btn.className = "btn-retry";
    btn.textContent = "↺ Retry";
    btn.onclick = () => loadAuctions(currentPage);

    if (err.code === "RATE_LIMIT" || err.code === "UNAVAILABLE") {
      const hint = document.createElement("p");
      hint.style.cssText = "font-size:12px;color:#888;margin-top:6px";
      hint.textContent = err.code === "RATE_LIMIT"
        ? "You are being rate-limited. Wait a minute before retrying."
        : "The Hypixel API is temporarily down. Try again in a few minutes.";
      box.append(h3, p, hint, btn);
    } else {
      box.append(h3, p, btn);
    }

    loadingArea.append(box);
  }
}

/* ════════════════════════════════════════════
   RENDER
════════════════════════════════════════════ */
function render(list) {
  const grid = document.getElementById("grid");
  const rc   = document.getElementById("resultsCount");

  rc.textContent = `Showing ${list.length.toLocaleString()} auctions on this page`;
  grid.innerHTML = "";

  if (!list.length) {
    const p = document.createElement("p");
    p.className = "no-results";
    p.textContent = "No auctions match your filters.";
    grid.appendChild(p);
    return;
  }

  list.forEach(item => {
    const card = document.createElement("div");
    card.className = "card";

    const img = document.createElement("img");
    API.setImage(img, item.name, "auction", item.id);

    const ms      = item.end - Date.now();
    const timeStr = API.fmtTimeLeft(item.end);
    const urgent  = ms < 3_600_000 && ms > 0;
    const color   = API.tierColor(item.tier);

    // Tier badge
    const badge = document.createElement("span");
    badge.className = "tier-badge";
    badge.style.cssText = `color:${color};border:1px solid ${color};background:${color}18`;
    badge.textContent = item.tier;

    // Title row
    const h3   = document.createElement("h3");
    const link = document.createElement("a");
    link.href  = `/html/item.html?item=${encodeURIComponent(item.id)}&type=auction`;
    link.textContent = item.displayName;
    h3.appendChild(link);
    if (item.bin) {
      const binTag = document.createElement("span");
      binTag.className = "bin-tag";
      binTag.textContent = "BIN";
      h3.appendChild(binTag);
    }

    const pBid   = document.createElement("p");
    pBid.className = "price-buy";
    pBid.textContent = `Bid: ${API.fmt(item.bid)} coins`;

    const pStart = document.createElement("p");
    pStart.className = "price-sell";
    pStart.textContent = `Start: ${API.fmt(item.startBid)} coins`;

    const pTime  = document.createElement("p");
    pTime.className = `time-left${urgent ? " urgent" : ""}`;
    pTime.textContent = `⏱ ${timeStr}`;

    const pCat   = document.createElement("p");
    pCat.className = "vol-info";
    pCat.textContent = item.category;

    card.append(img, badge, h3, pBid, pStart, pTime, pCat);
    grid.appendChild(card);
  });

  const prev = document.getElementById("prevBtn");
  const next = document.getElementById("nextBtn");
  const info = document.getElementById("pageInfo");

  prev.disabled = currentPage <= 0;
  next.disabled = currentPage >= pageData.totalPages - 1;
  info.textContent = `Page ${currentPage + 1} / ${pageData.totalPages}`;
}

/* ════════════════════════════════════════════
   SORT + FILTER
════════════════════════════════════════════ */
const SORTERS = {
  endSoon:  (a, b) => a.end - b.end,
  bid:      (a, b) => b.bid - a.bid,
  startBid: (a, b) => a.startBid - b.startBid,
  name:     (a, b) => a.displayName.localeCompare(b.displayName),
};

function applyAndRender() {
  if (!pageData) return;
  let list = [...pageData.items];

  if (binOnly) list = list.filter(i => i.bin);

  if (catFilter !== "all") {
    list = list.filter(i => i.category === catFilter);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(i =>
      i.displayName.toLowerCase().includes(q) ||
      i.extra.toLowerCase().includes(q)
    );
  }

  list.sort(SORTERS[sortKey] || SORTERS.endSoon);
  render(list);
}

/* ════════════════════════════════════════════
   FILTER CONTROLS
════════════════════════════════════════════ */
function setCategory(cat, el) {
  catFilter = cat;
  document.querySelectorAll(".filter-chip[data-cat]").forEach(c => c.classList.remove("active"));
  el.classList.add("active");
  applyAndRender();
}

function toggleBin() {
  binOnly = !binOnly;
  document.getElementById("binChip").style.opacity = binOnly ? "1" : "0.4";
  applyAndRender();
}

document.getElementById("binChip").style.opacity = "0.4";

/* ════════════════════════════════════════════
   EVENT LISTENERS
════════════════════════════════════════════ */
document.getElementById("sortSelect").addEventListener("change", e => {
  sortKey = e.target.value;
  applyAndRender();
});

document.getElementById("search").addEventListener("input", e => {
  searchQuery = e.target.value;
  applyAndRender();
});

/* ════════════════════════════════════════════
   INIT
════════════════════════════════════════════ */
loadAuctions(0);
