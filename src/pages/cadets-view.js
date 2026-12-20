import { BRANCHES, findCadets, SIZES } from "../data/cadets.js";
import { findByCode, holdings } from "../data/transactions.js";
import { $, element } from "../ui/dom.js";

export function createCadetsView(backend) {
  let cadets = [];
  let items = [];
  let editing = null;
  // Counts which cadet is open, so that a slow answer about another is ignored
  let turn = 0;

  $("cadet-branch").replaceChildren(...BRANCHES.map((name) => new Option(name)));
  const sizes = new Map(SIZES.map((name) => [name, element("input", { autocomplete: "off" })]));
  $("sizes").append(...[...sizes].map(([name, input]) => element("label", {}, name, input)));

  const report = (text) => ($("cadet-message").textContent = text);

  function show() {
    $("cadet-rows").replaceChildren(...findCadets(cadets, $("cadet-filter").value).map((cadet) => {
      const open = element("button", { type: "button", textContent: cadet.name });
      open.addEventListener("click", () => edit(cadet));
      return element("tr", {}, element("td", {}, open),
        element("td", { textContent: cadet.classYear }), element("td", { textContent: cadet.branch }));
    }));
  }

  async function edit(cadet) {
    const asked = ++turn;
    editing = cadet;
    report("");
    $("cadet-title").textContent = cadet ? cadet.name : "New cadet";
    $("cadet-name").value = cadet?.name ?? "";
    $("cadet-year").value = cadet?.classYear ?? "";
    $("cadet-branch").value = cadet?.branch ?? BRANCHES[0];
    for (const [name, input] of sizes) input.value = cadet?.sizes?.[name] ?? "";
    $("held").replaceChildren();
    $("held-section").hidden = !cadet;
    if (!cadet) return;
    $("held").append(element("li", { textContent: "Loading…" }));
    try {
      const held = holdings(await backend.cadetMovements(cadet.id));
      if (asked !== turn) return;
      $("held").replaceChildren(...held.map(({ item, quantity }) =>
        element("li", { textContent: `${quantity} × ${findByCode(items, item)?.name ?? item}` })));
      if (held.length === 0) $("held").append(element("li", { textContent: "Nothing issued." }));
    } catch (error) {
      console.warn(error);
      if (asked === turn) $("held").replaceChildren(element("li", { textContent: "Could not load. Try again." }));
    }
  }

  $("cadet-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = $("cadet-name").value.trim();
    if (!name) return report("Enter the cadet's name.");
    const entry = {
      name,
      classYear: Number($("cadet-year").value),
      branch: $("cadet-branch").value,
      // Empty sizes are left out
      sizes: Object.fromEntries([...sizes].map(([key, input]) => [key, input.value.trim()]).filter(([, value]) => value))
    };
    try {
      await backend.saveCadet(editing ? { ...entry, id: editing.id } : entry);
      await edit(null);
      report(`Saved ${name}.`);
    } catch (error) {
      console.warn(error);
      report("Could not save. Check your connection and try again.");
    }
  });

  $("cadet-new").addEventListener("click", () => edit(null));
  $("cadet-filter").addEventListener("input", show);

  return {
    setItems(next) {
      items = next;
    },
    setCadets(next) {
      cadets = next;
      show();
    },
    reset: () => edit(null)
  };
}
