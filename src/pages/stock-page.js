import { importWorkbook } from "../data/import.js";
import { filterStock, status, stockList } from "../data/stock.js";
import { loadInventory, saveInventory } from "../data/storage.js";

const $ = (id) => document.getElementById(id);
let list = [];

function show() {
  const found = filterStock(list, {
    search: $("search").value,
    category: $("category").value,
    state: $("state").value
  });
  $("rows").replaceChildren(...found.map((item) => {
    const row = document.createElement("tr");
    for (const value of [item.code, item.name, item.category, item.onHand, item.unserviceable, status(item)]) {
      row.insertCell().textContent = value;
    }
    row.classList.toggle("needs-count", item.onHand < 0);
    return row;
  }));
  $("count").textContent = `${found.length} of ${list.length} items`;
}

function start() {
  const inventory = loadInventory();
  list = inventory ? stockList(inventory) : [];
  $("empty").hidden = list.length > 0;
  $("stock").hidden = list.length === 0;
  const categories = [...new Set(list.map((item) => item.category))];
  $("category").replaceChildren(new Option("All categories", ""), ...categories.map((name) => new Option(name)));
  show();
}

$("file").addEventListener("change", async () => {
  const [file] = $("file").files;
  if (!file) return;
  $("message").textContent = "Importing…";
  try {
    const { items, movements, skipped } = await importWorkbook(await file.arrayBuffer());
    if (list.length && !confirm("Replace the stock shown here with this workbook?")) {
      $("message").textContent = "Import cancelled.";
      return;
    }
    saveInventory({ items, movements });
    start();
    $("message").textContent = `Imported ${items.length} items.` +
      (skipped ? ` Log rows left out for an unknown item, quantity or type: ${skipped}.` : "");
  } catch (error) {
    $("message").textContent = `Could not import: ${error.message}`;
  } finally {
    $("file").value = "";
  }
});

for (const id of ["search", "category", "state"]) $(id).addEventListener("input", show);
// The next scan replaces the last one
$("search").addEventListener("keydown", (event) => {
  if (event.key === "Enter") event.target.select();
});

start();
