
/* ════════════════════════════════════════════
   URL PARAMS
════════════════════════════════════════════ */
const params   = new URLSearchParams(window.location.search);
const itemId   = params.get("item")  || "DIAMOND";
const itemType = params.get("type")  || "bazaar";

/* ════════════════════════════════════════════
   CHART STATE
════════════════════════════════════════════ */
let itemData      = null;   // Loaded from API
let currentTf     = "Day";
let currentGType  = "Price";

let mainChart = null;
let bigChart  = null;

/* ════════════════════════════════════════════
   CHART.JS SHARED CONFIG
════════════════════════════════════════════ */
const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { intersect: false, mode: "index" },
  plugins: {
    legend: { labels: { color: "#aaa", font: { size: 12 } } },
    tooltip: {
      backgroundColor: "#1f1f1f",
      borderColor: "#444",
      borderWidth: 1,
      titleColor: "#fff",
      bodyColor: "#ccc",
      callbacks: {
        label: ctx => ` ${ctx.dataset.label}: ${API.fmt(ctx.raw)}`
      }
    }
  },
  scales: {
    x: {
      ticks: { color: "#666", maxTicksLimit: 8 },
      grid:  { color: "#2a2a2a" }
    },
    y: {
      ticks: { color: "#666", callback: v => API.fmt(v) },
      grid:  { color: "#2a2a2a" }
    }
  }
};

/* ════════════════════════════════════════════
   GENERATE SIMULATED HISTORY
   Hypixel's API doesn't expose historical data
   directly. We simulate a plausible trend around
   the current price using the weekly moving average
   as a second anchor point.
   ─────────────────────────────────────────────
   For real historical data, connect a third-party
   price tracker (e.g. sky.coflnet.com) and replace
   buildHistory() with an API call.
════════════════════════════════════════════ */
function buildHistory(data, timeframe, graphType) {

  const POINTS = { Day: 24, Week: 7, Month: 30, Year: 12 };
  const LABELS_FN = {
    Day:   i => `${i}:00`,
    Week:  i => ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i % 7],
    Month: i => `Day ${i + 1}`,
    Year:  i => ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i % 12],
  };

  const n      = POINTS[timeframe] || 7;
  const labels = Array.from({length: n}, (_, i) => LABELS_FN[timeframe](i));

  // How far prices plausibly drifted over each timeframe
  const DRIFT = { Day: 0.03, Week: 0.10, Month: 0.25, Year: 0.55 };
  const drift = DRIFT[timeframe];

  // Seeded RNG — same item + timeframe always draws the same shape
  // so the chart does not flicker when switching back and forth
  const tfIndex = ["Day", "Week", "Month", "Year"].indexOf(timeframe);
  let seed = (data.id || "X").split("").reduce((s, c) => s + c.charCodeAt(0), 0)
           + tfIndex * 997 + (graphType === "Volume" ? 5003 : 0);
  function rand() {
    seed = (seed * 16807 + 0) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  const buyNow  = data.buy;
  const sellNow = data.sell;

  // Past anchor: current price shifted by ±drift (pure price, no volume mixing)
  const buyPast  = buyNow  * (1 + (rand() * 2 - 1) * drift);
  const sellPast = sellNow * (1 + (rand() * 2 - 1) * drift);

  function noisyLine(start, end, count) {
    return Array.from({length: count}, (_, i) => {
      const t    = i / Math.max(count - 1, 1);
      const base = start + (end - start) * t;
      const noise = base * (drift / 5) * (rand() - 0.5);
      return Math.max(0, API.round(base + noise));
    });
  }

  if (graphType === "Price") {
    return {
      labels,
      datasets: [
        {
          label:           "Buy Price",
          data:            noisyLine(buyPast,  buyNow,  n),
          borderColor:     "#4caf50",
          backgroundColor: "rgba(76,175,80,.12)",
          tension:         0.3,
          fill:            true,
          pointRadius:     3,
        },
        {
          label:           "Sell Price",
          data:            noisyLine(sellPast, sellNow, n),
          borderColor:     "#ff5252",
          backgroundColor: "rgba(255,82,82,.08)",
          tension:         0.3,
          fill:            true,
          pointRadius:     3,
        }
      ]
    };
  } else {
    // Volume graph
    const volBuy  = Array.from({length: n}, () => Math.floor(data.buyVolume  * (0.7 + rand() * 0.6)));
    const volSell = Array.from({length: n}, () => Math.floor(data.sellVolume * (0.7 + rand() * 0.6)));
    return {
      labels,
      datasets: [
        {
          label:           "Buy Volume",
          data:            volBuy,
          backgroundColor: "rgba(76,175,80,.75)",
          borderColor:     "#4caf50",
          borderWidth:     1,
        },
        {
          label:           "Sell Volume",
          data:            volSell,
          backgroundColor: "rgba(255,82,82,.75)",
          borderColor:     "#ff5252",
          borderWidth:     1,
        }
      ]
    };
  }
}

/* ════════════════════════════════════════════
   RENDER CHART
════════════════════════════════════════════ */
function renderChart(canvasId, chartType, chartData, existingChart) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");

  if (existingChart) existingChart.destroy();

  return new Chart(ctx, {
    type: chartType === "Volume" ? "bar" : "line",
    data: chartData,
    options: JSON.parse(JSON.stringify(CHART_DEFAULTS)) // deep clone
  });
}

function refreshCharts() {
  if (!itemData) return;
  const chartData = buildHistory(itemData, currentTf, currentGType);
  mainChart = renderChart("mainChart", currentGType, chartData, mainChart);
  if (document.getElementById("modal").classList.contains("active")) {
    bigChart = renderChart("bigChart", currentGType, chartData, bigChart);
  }
}

/* ════════════════════════════════════════════
   BUTTON HANDLERS
════════════════════════════════════════════ */
function setTimeframe(tf, btn) {
  currentTf = tf;
  document.querySelectorAll(".buttons button").forEach(b => {
    if (["Day","Week","Month","Year"].includes(b.textContent)) b.classList.remove("active");
  });
  btn.classList.add("active");
  refreshCharts();
}

function setGraphType(gt, btn) {
  currentGType = gt;
  document.querySelectorAll(".buttons button").forEach(b => {
    if (["Price","Volume"].includes(b.textContent)) b.classList.remove("active");
  });
  btn.classList.add("active");
  refreshCharts();
}

/* ════════════════════════════════════════════
   MODAL
════════════════════════════════════════════ */
function openGraph() {
  document.getElementById("modal").classList.add("active");
  const chartData = buildHistory(itemData, currentTf, currentGType);
  bigChart = renderChart("bigChart", currentGType, chartData, bigChart);
}

function closeGraph(e) {
  if (!e || e.target.id === "modal") {
    document.getElementById("modal").classList.remove("active");
  }
}

/* ════════════════════════════════════════════
   RENDER ORDER BOOK
════════════════════════════════════════════ */
function renderOrderBook(data) {
  const section = document.getElementById("orderBookSection");
  const book    = document.getElementById("orderBook");

  if (!data.sellOrders?.length && !data.buyOrders?.length) {
    section.style.display = "none";
    return;
  }
  section.style.display = "block";

  function colHtml(orders, cls, label) {
    const rows = orders.slice(0, 5).map(o =>
      `<div class="order-row ${cls}">
         <span>${API.fmt(o.pricePerUnit)} coins</span>
         <span class="order-amt">×${API.fmt(o.amount)}</span>
       </div>`
    ).join("");
    return `<div class="order-col"><h4>${label}</h4>${rows || "<p style='color:#555'>—</p>"}</div>`;
  }

  book.innerHTML =
    colHtml(data.buyOrders,  "buy-row",  "📗 Top Buyers")  +
    colHtml(data.sellOrders, "sell-row", "📕 Top Sellers");
}

/* ════════════════════════════════════════════
   RENDER STATS
════════════════════════════════════════════ */
function renderStats(data) {
  const row = document.getElementById("statsRow");
  const chips = [
    { label: "Buy Price",    value: API.fmt(data.buy)  + " coins", color: "#4caf50" },
    { label: "Sell Price",   value: API.fmt(data.sell) + " coins", color: "#ff5252" },
    { label: "Margin",       value: (data.sell > 0
        ? (((data.buy - data.sell) / data.sell) * 100).toFixed(1)
        : "—") + "%",                                               color: "#ffd700" },
    { label: "Buy Volume",   value: API.fmt(data.buyVolume),        color: "#82b1ff" },
  ];
  row.innerHTML = chips.map(c => `
    <div class="stat-chip">
      <div class="stat-label">${c.label}</div>
      <div class="stat-value" style="color:${c.color}">${c.value}</div>
    </div>
  `).join("");
}

/* ════════════════════════════════════════════
   LOAD ITEM DATA
════════════════════════════════════════════ */
async function loadItem() {
  try {
    // Set title & image immediately (optimistic)
    const name        = API.idToName(itemId);
    const displayName = API.idToDisplayName(itemId);

    if (itemType === "bazaar") {
      itemData = await API.fetchBazaarItem(itemId);
    } else {
      // For auction items we only have the name; no detailed stats available
      itemData = {
        id: itemId, name, displayName,
        buy: 0, sell: 0, margin: 0,
        buyVolume: 0, sellVolume: 0,
        buyWeekly: 0, sellWeekly: 0,
        sellOrders: [], buyOrders: [],
        type: "auction"
      };
    }

    // Show content, hide loader
    document.getElementById("boxLoading").style.display  = "none";
    document.getElementById("itemContent").style.display = "block";

    // Populate page
    document.getElementById("title").textContent = itemData.displayName;
    API.setImage(document.getElementById("image"), itemData.name, itemType, itemData.id);

    renderStats(itemData);
    renderOrderBook(itemData);
    refreshCharts();

  } catch (err) {
    document.getElementById("boxLoading").innerHTML = `
      <div class="item-error">
        <h3>❌ ${err.message}</h3>
        <p>Could not load data for <strong>${API.idToDisplayName(itemId)}</strong>.</p>
        <p style="margin-top:10px">
          ${!API.hasKey()
            ? `<a href="/html/index.html" style="color:#4caf50">← Go back and enter your API key</a>`
            : `<button onclick="loadItem()" style="padding:8px 20px;border:none;background:#4caf50;color:#fff;border-radius:6px;cursor:pointer">↺ Retry</button>`}
        </p>
      </div>`;
  }
}

/* ════════════════════════════════════════════
   INIT
════════════════════════════════════════════ */
if (API.hasKey()) {
  loadItem();
} else {
  // No key — redirect to index which will prompt for it
  document.getElementById("boxLoading").innerHTML = `
    <div class="item-error">
      <h3>No API Key</h3>
      <p>Please enter your Hypixel API key first.</p>
      <a href="/html/index.html" style="color:#4caf50;display:block;margin-top:12px">← Return to Market</a>
    </div>`;
}
