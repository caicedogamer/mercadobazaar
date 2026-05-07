/* ════════════════════════════════════════════
   STATE
════════════════════════════════════════════ */
let allItems    = [];
let sortKey     = "profit";
let searchQuery = "";

/* ════════════════════════════════════════════
   DATA LOADING
════════════════════════════════════════════ */
async function loadBazaar() {
  document.getElementById("grid").style.display         = "none";
  document.getElementById("statusBar").style.display    = "none";
  document.getElementById("resultsCount").style.display = "none";
  document.getElementById("loadingArea").style.display  = "block";

  const loadingArea = document.getElementById("loadingArea");
  loadingArea.innerHTML = "";
  const spinner = document.createElement("div");
  spinner.className = "spinner";
  const msg = document.createElement("p");
  msg.textContent = "Loading Bazaar data…";
  loadingArea.append(spinner, msg);

  try {
    allItems = await API.fetchBazaar();

    loadingArea.style.display = "none";
    document.getElementById("grid").style.display         = "grid";
    document.getElementById("statusBar").style.display    = "flex";
    document.getElementById("resultsCount").style.display = "block";

    const ts   = new Date().toLocaleTimeString();
    const dot  = document.createElement("span");
    dot.className = "live-dot";
    dot.textContent = "●";
    const statusText = document.getElementById("statusText");
    statusText.textContent = "";
    statusText.append(dot, ` LIVE · ${allItems.length.toLocaleString()} items · updated ${ts}`);

    applyAndRender();

  } catch (err) {
    loadingArea.innerHTML = "";

    const box  = document.createElement("div");
    box.className = "error-box";

    const h3   = document.createElement("h3");
    h3.textContent = "Failed to load Bazaar";

    const p    = document.createElement("p");
    p.textContent = err.message;

    const btn  = document.createElement("button");
    btn.className = "btn-retry";
    btn.textContent = "↺ Retry";
    btn.onclick = loadBazaar;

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
  grid.innerHTML = "";

  rc.textContent = `Showing ${list.length.toLocaleString()} of ${allItems.length.toLocaleString()} items`;

  if (!list.length) {
    const p = document.createElement("p");
    p.className = "no-results";
    p.textContent = "No items match your search.";
    grid.appendChild(p);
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

    // Build card with createElement to keep API strings out of innerHTML
    const h3 = document.createElement("h3");
    const link = document.createElement("a");
    link.href = `/html/item.html?item=${encodeURIComponent(item.id)}&type=bazaar`;
    link.textContent = item.displayName;
    h3.appendChild(link);

    const pBuy  = document.createElement("p");
    pBuy.className = "price-buy";
    pBuy.textContent = `Buy:  ${API.fmt(item.buy)} coins`;

    const pSell = document.createElement("p");
    pSell.className = "price-sell";
    pSell.textContent = `Sell: ${API.fmt(item.sell)} coins`;

    const pProfit = document.createElement("p");
    pProfit.className = "profit";
    pProfit.textContent = `Profit: ${API.fmt(item.profit)} (${item.margin.toFixed(1)}%)`;

    const orderDiv = document.createElement("div");
    orderDiv.className = "order-preview";
    const oBuy  = document.createElement("p");
    oBuy.className = "order-buy";
    oBuy.textContent = `⬆ Buy Orders: ${topBuy  ? API.fmt(topBuy.pricePerUnit)  + " \xd7" + API.fmt(topBuy.amount)  : "—"}`;
    const oSell = document.createElement("p");
    oSell.className = "order-sell";
    oSell.textContent = `⬇ Sell Orders: ${topSell ? API.fmt(topSell.pricePerUnit) + " \xd7" + API.fmt(topSell.amount) : "—"}`;
    orderDiv.append(oBuy, oSell);

    const pVol = document.createElement("p");
    pVol.className = "vol-info";
    pVol.textContent = `Buy vol: ${API.fmt(item.buyVolume)} / Sell vol: ${API.fmt(item.sellVolume)}`;

    card.append(img, h3, pBuy, pSell, pProfit, orderDiv, pVol);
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
loadBazaar();
