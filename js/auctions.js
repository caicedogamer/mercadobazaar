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
   API KEY MODAL
════════════════════════════════════════════ */
function showKeyModal() {
  document.getElementById("keyInput").value = API.getKey();
  document.getElementById("keyOverlay").style.display = "flex";
}

function hideKeyModal() {
  document.getElementById("keyOverlay").style.display = "none";
}

function submitKey() {
  const val = document.getElementById("keyInput").value.trim();
  if (!val) { alert("Please enter your API key."); return; }
  API.setKey(val);
  hideKeyModal();
  loadAuctions(0);
}

document.getElementById("keyInput").addEventListener("keydown", e => {
  if (e.key === "Enter") submitKey();
});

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
  document.getElementById("loadingArea").innerHTML = `
    <div class="spinner"></div><p>Loading Auction House (page ${page + 1})…</p>`;

  try {
    pageData    = await API.fetchAuctions(page);
    currentPage = pageData.page;

    document.getElementById("loadingArea").style.display  = "none";
    document.getElementById("grid").style.display         = "grid";
    document.getElementById("statusBar").style.display    = "flex";
    document.getElementById("pagination").style.display   = "flex";
    document.getElementById("resultsCount").style.display = "block";

    const ts = new Date().toLocaleTimeString();
    document.getElementById("statusText").innerHTML =
      `<span class="live-dot">●</span> LIVE &nbsp;·&nbsp;` +
      `${pageData.totalAuctions.toLocaleString()} auctions &nbsp;·&nbsp; updated ${ts}`;

    applyAndRender();

  } catch (err) {
    if (err.code === "NO_KEY" || err.code === "INVALID_KEY") {
      document.getElementById("loadingArea").style.display = "none";
      showKeyModal();
      if (err.code === "INVALID_KEY") alert("⚠️ Invalid API key. Please re-enter.");
    } else {
      document.getElementById("loadingArea").innerHTML = `
        <div class="error-box">
          <h3>Failed to load Auctions</h3>
          <p>${err.message}</p>
          <button class="btn-retry" onclick="loadAuctions(currentPage)">↺ Retry</button>
        </div>`;
    }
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
    grid.innerHTML = `<p class="no-results">No auctions match your filters.</p>`;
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

    const tierColor = API.tierColor(item.tier);
    const binTag    = item.bin ? `<span class="bin-tag">BIN</span>` : "";

    card.innerHTML = `
      <span class="tier-badge" style="color:${tierColor};border:1px solid ${tierColor};background:${tierColor}18">
        ${item.tier}
      </span>
      <h3>
        <a href="/html/item.html?item=${encodeURIComponent(item.id)}&type=auction">${item.displayName}</a>
        ${binTag}
      </h3>
      <p class="price-buy">Bid: ${API.fmt(item.bid)} coins</p>
      <p class="price-sell">Start: ${API.fmt(item.startBid)} coins</p>
      <p class="time-left ${urgent ? "urgent" : ""}">⏱ ${timeStr}</p>
      <p class="vol-info">${item.category}</p>
    `;
    card.prepend(img);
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
if (API.hasKey()) {
  hideKeyModal();
  loadAuctions(0);
} else {
  document.getElementById("keyOverlay").style.display = "flex";
}
