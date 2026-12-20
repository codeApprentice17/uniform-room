import { planStock } from "../data/bulk.js";
import { folderTree, groupOf } from "../data/folders.js";
import { importWorkbook } from "../data/import.js";
import { filterStock, status } from "../data/stock.js";
import { $, element } from "../ui/dom.js";
import { importFile } from "../ui/import-file.js";
import { createItemEditor } from "./item-editor.js";

// How a status reads after a number of items
const wording = (state) => (state === "Needs count" ? "to recount" : state.toLowerCase());

export function createStockView(backend, say) {
  let list = [];
  let setUp = true;
  const editor = createItemEditor(backend, say);
  const clearImport = importFile("stock-import", {
    plan: (text) => planStock(text, list),
    describe: ({ added, updated }) => `Import stock? ${added} new and ${updated} changed. ` +
      "Counts in the file replace the saved counts, with no record in the transaction log.",
    save: async ({ changes, added, updated }) => {
      await backend.importStock(changes);
      return `Imported: ${added} new and ${updated} changed.`;
    }
  });
  // The folder that is open, or "" for the list of folders
  let open = "";

  // "found" is the items the folders are to hold, and "state" the status they were picked by
  function showFolders(found, state) {
    const matching = state ? ` ${wording(state)}` : "";
    $("folders").replaceChildren(...folderTree(found).map((group) => element("section", {},
      element("h3", { textContent: group.name }),
      element("div", { className: "folder-list" }, ...group.folders.map(({ name, count, needsCount }) => {
        const button = element("button", { type: "button" },
          element("b", { textContent: name }),
          element("small", { textContent: `${count} item${count === 1 ? "" : "s"}` +
            (state ? matching : needsCount ? `, ${needsCount} to recount` : "") }));
        button.addEventListener("click", () => {
          open = name;
          show();
        });
        return button;
      })))));
  }

  function show() {
    const search = $("search").value;
    const state = $("state").value;
    // Only a search looks through the folders and lists the items. A status keeps the folders.
    const listed = Boolean(open || search.trim());
    $("folders").hidden = listed;
    $("stock-table").hidden = !listed;
    // Searching covers everything, whichever folder is open
    const category = search.trim() ? "" : open;
    $("crumbs").hidden = !listed;
    $("crumb").textContent = category ? `› ${groupOf(category)} › ${category}` : "› Search results";
    if (!listed) {
      const found = filterStock(list, { state });
      showFolders(found, state);
      const folders = new Set(found.map((item) => item.category)).size;
      $("count").textContent = `${found.length} item${found.length === 1 ? "" : "s"}` +
        `${state ? ` ${wording(state)}` : ""} in ${folders} folder${folders === 1 ? "" : "s"}`;
      return;
    }
    const found = filterStock(list, { search, category, state });
    $("rows").replaceChildren(...found.map((item) => {
      const cells = [item.code, item.name, item.category, item.onHand, item.unserviceable, status(item)];
      const row = element("tr", {}, ...cells.map((value) => element("td", { textContent: value })));
      row.classList.toggle("needs-count", item.onHand < 0);
      const change = element("button", { type: "button", textContent: "Edit" });
      change.setAttribute("aria-label", `Edit ${item.name}`);
      change.addEventListener("click", () => editor.edit(item));
      row.append(element("td", { className: "admin-only" }, change));
      return row;
    }));
    $("count").textContent = `${found.length} of ${list.length} items`;
  }

  function refresh() {
    // Stock saved before folders is set up but not yet in them
    const unmoved = setUp && list.length === 0;
    $("setup").hidden = setUp;
    $("stock").hidden = list.length === 0;
    $("move").hidden = !unmoved;
    show();
  }

  $("all-folders").addEventListener("click", () => {
    open = "";
    // The status stays, so that each folder that has such items can be gone through in turn
    $("search").value = "";
    show();
  });

  $("move-button").addEventListener("click", async () => {
    $("move-button").disabled = true;
    say("Moving the stock. Keep this page open…");
    try {
      await backend.moveToFolders();
      say("The stock is now in folders.");
    } catch (error) {
      console.warn(error);
      say("Could not move the stock. Nothing was changed. Check your connection and try again.");
    }
    $("move-button").disabled = false;
  });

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

  for (const id of ["search", "state"]) $(id).addEventListener("input", show);
  // The next scan replaces the last one
  $("search").addEventListener("keydown", (event) => {
    if (event.key === "Enter") event.target.select();
  });

  return {
    closeEditor() {
      editor.close();
      clearImport();
    },
    setItems(items) {
      editor.setItems(items);
      // Signing out empties the list, and the next person starts at the folders
      if (items.length === 0) {
        open = "";
        $("search").value = $("state").value = "";
      }
      list = items;
      refresh();
    },
    setSetUp(value) {
      setUp = value;
      refresh();
    }
  };
}
