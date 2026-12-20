// The admin's form for adding, changing and deleting one item
import { itemProblem } from "../data/item-edit.js";
import { $ } from "../ui/dom.js";

export function createItemEditor(backend, say) {
  let items = [];
  let original = null;

  const report = (text) => ($("item-message").textContent = text);
  const close = () => {
    original = null;
    $("item-form").hidden = true;
  };

  function edit(item) {
    original = item;
    report("");
    $("item-title").textContent = item ? `Edit ${item.code}` : "New item";
    $("item-code").value = item?.code ?? "";
    // History refers to an item by its barcode, so that stays as it is
    $("item-code").readOnly = Boolean(item);
    $("item-name").value = item?.name ?? "";
    $("item-category").value = item?.category ?? "";
    $("item-on-hand").value = item?.onHand ?? 0;
    $("item-unserviceable").value = item?.unserviceable ?? 0;
    $("item-delete").hidden = !item;
    $("item-form").hidden = false;
    $("item-form").scrollIntoView({ block: "nearest" });
  }

  async function act(work, done) {
    report("Saving…");
    try {
      await work();
      close();
      say(done);
    } catch (error) {
      console.warn(error);
      report("Could not save. Nothing was changed. Check your connection and try again.");
    }
  }

  $("item-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const item = {
      code: $("item-code").value.trim(),
      name: $("item-name").value.trim(),
      category: $("item-category").value.trim(),
      onHand: $("item-on-hand").value === "" ? NaN : Number($("item-on-hand").value),
      unserviceable: $("item-unserviceable").value === "" ? NaN : Number($("item-unserviceable").value)
    };
    const wrong = itemProblem(item, items, original);
    if (wrong) return report(wrong);
    const order = original?.order ?? items.reduce((most, other) => Math.max(most, other.order), 0) + 1;
    act(() => backend.saveItem({ ...item, order }, original), `Saved ${item.name}.`);
  });

  $("item-delete").addEventListener("click", () => {
    const item = original;
    if (!confirm(`Delete ${item.name} (${item.code})? Its history stays, showing only the barcode.`)) return;
    act(() => backend.deleteItem(item), `Deleted ${item.name}.`);
  });
  $("item-cancel").addEventListener("click", close);
  $("item-new").addEventListener("click", () => edit(null));

  return {
    edit,
    close,
    setItems(next) {
      items = next;
      const categories = [...new Set(next.map((item) => item.category))].sort();
      $("item-categories").replaceChildren(...categories.map((name) => new Option(name)));
    }
  };
}
