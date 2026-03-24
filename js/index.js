/* ════════════════════════════════════════════
   STATE
════════════════════════════════════════════ */
let allItems    = [];
let sortKey     = "profit";
let searchQuery = "";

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
  loadBazaar();
}

document.getElementById("keyInput").addEventListener("keydown", e => {
  if (e.key === "Enter") submitKey();
});

/* ════════════════════════════════════════════
   DATA LOADING
════════════════════════════════════════════ */
async function loadBazaar() {
  document.getElementById("grid").style.display         = "none";
  document.getElementById("statusBar").style.display    = "none";
  document.getElementById("resultsCount").style.display = "none";
  document.getElementById("loadingArea").style.display  = "block";
  document.getElementById("loadingArea").innerHTML = `
    <div class="spinner"></div><p>Loading Bazaar data…</p>`;

  try {
    allItems = await API.fetchBazaar();

    document.getElementById("loadingArea").style.display  = "none";
    document.getElementById("grid").style.display         = "grid";
    document.getElementById("statusBar").style.display    = "flex";
    document.getElementById("resultsCount").style.display = "block";

    const ts = new Date().toLocaleTimeString();
    document.getElementById("statusText").innerHTML =
      `<span class="live-dot">●</span> LIVE &nbsp;·&nbsp; ${allItems.length.toLocaleString()} items &nbsp;·&nbsp; updated ${ts}`;

    applyAndRender();

  } catch (err) {
    if (err.code === "NO_KEY" || err.code === "INVALID_KEY") {
      document.getElementById("loadingArea").style.display = "none";
      showKeyModal();
      if (err.code === "INVALID_KEY") {
        alert("⚠️ Your API key is invalid or has expired. Please enter a new one.");
      }
    } else {
      document.getElementById("loadingArea").innerHTML = `
        <div class="error-box">
          <h3>Failed to load Bazaar</h3>
          <p>${err.message}</p>
          <button class="btn-retry" onclick="loadBazaar()">↺ Retry</button>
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
  grid.innerHTML = "";

  rc.textContent = `Showing ${list.length.toLocaleString()} of ${allItems.length.toLocaleString()} items`;

  if (!list.length) {
    grid.innerHTML = `<p class="no-results">No items match your search.</p>`;
    return;
  }

  const bestProfit = Math.max(...list.map(i => i.profit));

  list.forEach(item => {
    const card = document.createElement("div");
    card.className = "card" + (item.profit === bestProfit && item.profit > 0 ? " best" : "");

    const img = document.createElement("img");
    API.setImage(img, item.name, "bazaar", item.id);

    const topBuy  = item.buyOrders?.[0];
    const topSell = item.sellOrders?.[0];

    card.innerHTML = `
      <h3><a href="/html/item.html?item=${encodeURIComponent(item.id)}&type=bazaar">${item.displayName}</a></h3>
      <p class="price-buy">Buy:  ${API.fmt(item.buy)} coins</p>
      <p class="price-sell">Sell: ${API.fmt(item.sell)} coins</p>
      <p class="profit">Profit: ${API.fmt(item.profit)} (${item.margin.toFixed(1)}%)</p>
      <div class="order-preview">
        <p class="order-buy">⬆ Buy Orders: ${topBuy  ? API.fmt(topBuy.pricePerUnit)  + " ×" + API.fmt(topBuy.amount)  : "—"}</p>
        <p class="order-sell">⬇ Sell Orders: ${topSell ? API.fmt(topSell.pricePerUnit) + " ×" + API.fmt(topSell.amount) : "—"}</p>
      </div>
      <p class="vol-info">
        Buy vol: ${API.fmt(item.buyVolume)} &nbsp;/&nbsp; Sell vol: ${API.fmt(item.sellVolume)}
      </p>
    `;
    card.prepend(img);
    grid.appendChild(card);
  });
}

/* ════════════════════════════════════════════
   SORT + FILTER
════════════════════════════════════════════ */
const SORTERS = {
  profit:  (a, b) => b.profit      - a.profit,
  margin:  (a, b) => b.margin      - a.margin,
  buy:     (a, b) => b.buy         - a.buy,
  sell:    (a, b) => b.sell        - a.sell,
  buyVol:  (a, b) => b.buyVolume   - a.buyVolume,
  sellVol: (a, b) => b.sellVolume  - a.sellVolume,
  name:    (a, b) => a.displayName.localeCompare(b.displayName),
};

function applyAndRender() {
  let list = [...allItems];

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(i =>
      i.displayName.toLowerCase().includes(q) ||
      i.id.toLowerCase().includes(q)
    );
  }

  list.sort(SORTERS[sortKey] || SORTERS.profit);
  render(list);
}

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
  loadBazaar();
} else {
  document.getElementById("keyOverlay").style.display = "flex";
}
