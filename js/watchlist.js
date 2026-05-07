/* -- CONFIG --------------------------------------------------------- */
const API_BASE = "http://127.0.0.1:8000/api";

/* -- API WRAPPER ---------------------------------------------------- */
async function apiFetch(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    ...options,
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = body.message || `HTTP ${res.status}`;
    throw Object.assign(new Error(msg), { status: res.status, data: body });
  }

  return body;
}

/* -- STATE ---------------------------------------------------------- */
let items       = [];
let editingId   = null;
let searchTimer = null;

/* -- TOAST ---------------------------------------------------------- */
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove("show"), 3000);
}

/* -- HELPERS -------------------------------------------------------- */
function currentSearch() {
  return document.getElementById("search").value.trim();
}

function fmtPrice(val) {
  if (val === null || val === undefined) return "-";
  return API.fmt(val);
}

/* -- LOAD ----------------------------------------------------------- */
async function loadItems(search = "") {
  showLoading();
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";

  try {
    const raw = await apiFetch(`/watchlist${qs}`);
    items = Array.isArray(raw) ? raw : (raw.data ?? []);
    renderTable();
  } catch (err) {
    document.getElementById("itemGrid").innerHTML = "";
    document.getElementById("resultsCount").textContent = "";
    showError(err.message);
  }
}

/* -- RENDER --------------------------------------------------------- */
function renderTable() {
  const grid  = document.getElementById("itemGrid");
  const count = document.getElementById("resultsCount");

  hideError();
  count.textContent = `${items.length} item${items.length !== 1 ? "s" : ""}`;

  if (!items.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan       = 8;
    td.style.cssText = "text-align:center;color:#555;padding:28px";
    td.textContent   = currentSearch()
      ? "No items match your search."
      : "No watchlist items yet. Add one above.";
    tr.appendChild(td);
    grid.innerHTML = "";
    grid.appendChild(tr);
    return;
  }

  grid.innerHTML = "";
  items.forEach(item => {
    const tr = document.createElement("tr");

    const cell = text => {
      const td = document.createElement("td");
      td.textContent = text;
      return td;
    };

    const priceCell = val => {
      const td = document.createElement("td");
      if (val === null || val === undefined) {
        td.textContent = "-";
        td.className   = "price-na";
      } else {
        td.textContent = API.fmt(val);
      }
      return td;
    };

    const actions = document.createElement("td");
    actions.className = "td-actions";

    const editBtn = document.createElement("button");
    editBtn.className   = "btn-edit";
    editBtn.textContent = "Edit";
    editBtn.onclick     = () => openModal(item);

    const delBtn = document.createElement("button");
    delBtn.className   = "btn-del";
    delBtn.textContent = "Delete";
    delBtn.onclick     = () => deleteItem(item.id, item.item_name);

    actions.append(editBtn, delBtn);
    tr.append(
      cell(item.id),
      cell(item.item_name),
      cell(item.hypixel_id),
      priceCell(item.buy_price),
      priceCell(item.sell_price),
      priceCell(item.buy_order),
      priceCell(item.sell_order),
      actions
    );
    grid.appendChild(tr);
  });
}

/* -- LOADING / ERROR STATE ------------------------------------------ */
function showLoading() {
  document.getElementById("loadingRow").style.display = "table-row";
  document.getElementById("itemGrid").innerHTML = "";
  document.getElementById("resultsCount").textContent = "";
  document.getElementById("errorBox").style.display = "none";
}

function hideError() {
  document.getElementById("loadingRow").style.display = "none";
  document.getElementById("errorBox").style.display = "none";
}

function showError(msg) {
  document.getElementById("loadingRow").style.display = "none";
  document.getElementById("errorMsg").textContent = msg;
  document.getElementById("errorBox").style.display = "block";
}

/* -- MODAL ---------------------------------------------------------- */
function openModal(item = null) {
  editingId = item ? item.id : null;

  document.getElementById("modalTitle").textContent  = item ? "Edit Watchlist Item" : "Add Watchlist Item";
  document.getElementById("fieldItemName").value     = item?.item_name  ?? "";
  document.getElementById("fieldHypixelId").value    = item?.hypixel_id ?? "";
  document.getElementById("formError").textContent   = "";
  document.getElementById("saveBtn").textContent     = item ? "Save Changes" : "Add Item";

  document.getElementById("modalOverlay").style.display = "flex";
  document.getElementById("fieldItemName").focus();
}

function closeModal() {
  document.getElementById("modalOverlay").style.display = "none";
}

async function saveItem() {
  const item_name  = document.getElementById("fieldItemName").value.trim();
  const hypixel_id = document.getElementById("fieldHypixelId").value.trim();
  const errEl      = document.getElementById("formError");
  errEl.textContent = "";

  const isEditing = !!editingId;
  const btn       = document.getElementById("saveBtn");
  btn.disabled    = true;
  const origText  = btn.textContent;
  btn.textContent = "Saving...";

  try {
    const payload = { item_name, hypixel_id };

    if (isEditing) {
      await apiFetch(`/watchlist/${editingId}`, { method: "PUT",  body: JSON.stringify(payload) });
    } else {
      await apiFetch("/watchlist",              { method: "POST", body: JSON.stringify(payload) });
    }

    closeModal();
    await loadItems(currentSearch());
    showToast(isEditing ? "Watchlist item updated." : "Item added to watchlist.");

  } catch (err) {
    if (err.status === 422 && err.data?.errors) {
      errEl.textContent = Object.values(err.data.errors).flat().join(" - ");
    } else {
      errEl.textContent = err.message;
    }
  } finally {
    btn.disabled    = false;
    btn.textContent = origText;
  }
}

/* -- DELETE --------------------------------------------------------- */
async function deleteItem(id, name) {
  if (!confirm(`Remove "${name}" from your watchlist?`)) return;

  try {
    await apiFetch(`/watchlist/${id}`, { method: "DELETE" });
    await loadItems(currentSearch());
    showToast("Watchlist item deleted.");
  } catch (err) {
    alert(`Delete failed: ${err.message}`);
  }
}

/* -- SEARCH (debounced) --------------------------------------------- */
document.getElementById("search").addEventListener("input", e => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadItems(e.target.value.trim()), 300);
});

/* -- KEYBOARD ------------------------------------------------------- */
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

/* -- INIT ----------------------------------------------------------- */
loadItems();
