import { importWorkbook } from "../data/import.js";
import { filterStock, status } from "../data/stock.js";
import { $, element } from "../ui/dom.js";

export function createStockView(backend, say) {
  let list = [];
  let setUp = true;

  function show() {
    const found = filterStock(list, {
      search: $("search").value,
      category: $("category").value,
      state: $("state").value
    });
    $("rows").replaceChildren(...found.map((item) => {
      const cells = [item.code, item.name, item.category, item.onHand, item.unserviceable, status(item)];
      const row = element("tr", {}, ...cells.map((value) => element("td", { textContent: value })));
      row.classList.toggle("needs-count", item.onHand < 0);
      return row;
    }));
    $("count").textContent = `${found.length} of ${list.length} items`;
  }

  function refresh() {
    $("setup").hidden = setUp;
    $("stock").hidden = list.length === 0;
    $("empty").hidden = list.length > 0 || !setUp;
    const chosen = $("category").value;
    const categories = [...new Set(list.map((item) => item.category))];
    $("category").replaceChildren(new Option("All categories", ""), ...categories.map((name) => new Option(name)));
    $("category").value = chosen;
    show();
  }

  $("file").addEventListener("change", async () => {
    const [file] = $("file").files;
    if (!file) return;
    say("Reading the workbook…");
    try {
      const inventory = await importWorkbook(await file.arrayBuffer());
      if (!confirm(`Set up the shared stock with ${inventory.items.length} items? This can only be done once.`)) {
        say("Import cancelled.");
        return;
      }
      say("Saving. Keep this page open…");
      await backend.saveImport(inventory);
      say(`Imported ${inventory.items.length} items.` +
        (inventory.skipped ? ` Log rows left out for an unknown item, quantity or type: ${inventory.skipped}.` : ""));
    } catch (error) {
      say(`Could not import: ${error.message}`);
    } finally {
      $("file").value = "";
    }
  });

  for (const id of ["search", "category", "state"]) $(id).addEventListener("input", show);
  // The next scan replaces the last one
  $("search").addEventListener("keydown", (event) => {
    if (event.key === "Enter") event.target.select();
  });

  return {
    setItems(items) {
      list = items;
      refresh();
    },
    setSetUp(value) {
      setUp = value;
      refresh();
    }
  };
}
