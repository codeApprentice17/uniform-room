import { planCadets, shortfall } from "../data/bulk.js";
import { BRANCHES, cadetProblem, findCadets, SIZES } from "../data/cadets.js";
import { DEFAULT_ROLLOVER, schoolYear } from "../data/levels.js";
import { LEVELS, needs, ready } from "../data/requirements.js";
import { DEFAULT_TIMELINE, dueDate, dueStatus, owed } from "../data/returns.js";
import { findByCode, holdings } from "../data/transactions.js";
import { $, element } from "../ui/dom.js";
import { importFile } from "../ui/import-file.js";

export function createCadetsView(backend) {
  let cadets = [];
  let items = [];
  let requirements = [];
  let returnRules = [];
  let rollover = DEFAULT_ROLLOVER;
  let editing = null;
  // What the open cadet holds, once loaded
  let held = null;
  // What each cadet holds, for the roster, read only when asked for; null until then
  let roster = null;
  // Counts which cadet is open, so that a slow answer about another is ignored
  let turn = 0;

  $("cadet-branch").replaceChildren(...BRANCHES.map((name) => new Option(name)));
  $("cadet-level").replaceChildren(new Option("Not set", ""), ...LEVELS.map((name) => new Option(name)));
  const sizes = new Map(SIZES.map((name) => [name, element("input", { autocomplete: "off" })]));
  $("sizes").append(...[...sizes].map(([name, input]) => element("label", {}, name, input)));

  const report = (text) => ($("cadet-message").textContent = text);

  function show() {
    $("cadet-rows").replaceChildren(...findCadets(cadets, $("cadet-filter").value).map((cadet) => {
      const open = element("button", { type: "button", textContent: cadet.name });
      open.addEventListener("click", () => edit(cadet));
      const sizes = SIZES.filter((size) => cadet.sizes?.[size]).map((size) => `${size} ${cadet.sizes[size]}`).join("; ");
      const holds = roster?.get(cadet.id);
      const holding = !holds ? "Not shown"
        : holds.map(({ item, quantity }) => `${quantity} × ${findByCode(items, item)?.name ?? item}`).join("; ") || "Nothing";
      const cells = [cadet.classYear || "", cadet.branch, cadet.asLevel ?? "", sizes, holding];
      return element("tr", {}, element("td", { textContent: cadet.studentId ?? "Missing" }), element("td", {}, open),
        ...cells.map((value) => element("td", { textContent: value })));
    }));
  }

  // What the open cadet is required to have, against what they hold
  function showNeeds() {
    $("needs").replaceChildren();
    $("needs-note").textContent = "";
    if (!editing || !held) return;
    const list = needs({ requirements, cadet: editing, held, items });
    $("needs").replaceChildren(...list.map(({ name, required, has, missing }) => {
      const row = element("li", { textContent: `${name}: ${has} of ${required}${missing ? `, needs ${missing}` : ""}` });
      row.classList.toggle("missing", missing > 0);
      return row;
    }));
    const unlevelled = !editing.asLevel && requirements.some((requirement) => ready(requirement) && requirement.levels.length > 0);
    $("needs-note").textContent = unlevelled ? "Set the AS level and save to see the requirements for that level."
      : list.length === 0 ? "No requirements apply to this cadet." : "";
  }

  // What the open cadet has to give back, and by when
  function showReturns() {
    $("to-return").replaceChildren();
    $("return-date").textContent = "";
    if (!editing || !held) return;
    const timeline = returnRules.find((entry) => entry.id === "timeline") ?? DEFAULT_TIMELINE;
    const due = dueDate(timeline, editing);
    if (!due) {
      $("return-date").textContent = "Set the class year and save to see the return date.";
      return;
    }
    const state = dueStatus(due, new Date());
    const list = owed({ timeline, exceptions: returnRules.filter((entry) => entry.id !== "timeline"), cadet: editing, held, items });
    $("return-date").textContent = list.length
      ? `Due by ${due.toLocaleDateString([], { dateStyle: "medium" })} (${state.toLowerCase()}).`
      : "Nothing to return.";
    $("return-date").classList.toggle("missing", list.length > 0 && state === "Overdue");
    $("to-return").replaceChildren(...list.map(({ name, quantity }) => element("li", { textContent: `${quantity} × ${name}` })));
  }

  async function edit(cadet) {
    const asked = ++turn;
    editing = cadet;
    held = null;
    showNeeds();
    showReturns();
    report("");
    $("cadet-title").textContent = cadet ? cadet.name : "New cadet";
    $("cadet-name").value = cadet?.name ?? "";
    $("cadet-student-id").value = cadet?.studentId ?? "";
    $("cadet-year").value = cadet?.classYear ?? "";
    $("cadet-branch").value = cadet?.branch ?? BRANCHES[0];
    $("cadet-level").value = cadet?.asLevel ?? "";
    $("cadet-left").value = cadet?.leftOn ?? "";
    for (const [name, input] of sizes) input.value = cadet?.sizes?.[name] ?? "";
    $("held").replaceChildren();
    $("held-section").hidden = !cadet;
    $("cadet-delete").hidden = !cadet;
    if (!cadet) return;
    $("held").append(element("li", { textContent: "Loading…" }));
    try {
      const found = holdings(await backend.cadetMovements(cadet.id));
      if (asked !== turn) return;
      held = found;
      showNeeds();
      showReturns();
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
    const entry = {
      name,
      studentId: $("cadet-student-id").value.trim(),
      classYear: Number($("cadet-year").value),
      branch: $("cadet-branch").value,
      asLevel: $("cadet-level").value,
      levelYear: schoolYear(new Date(), rollover),
      leftOn: $("cadet-left").value,
      // Empty sizes are left out
      sizes: Object.fromEntries([...sizes].map(([key, input]) => [key, input.value.trim()]).filter(([, value]) => value))
    };
    const wrong = cadetProblem(entry, cadets, editing);
    if (wrong) return report(wrong);
    try {
      await backend.saveCadet(entry, editing?.id);
      await edit(null);
      report(`Saved ${name}.`);
    } catch (error) {
      console.warn(error);
      report(error?.code === "id-taken"
        ? "Another cadet already has that student ID."
        : "Could not save. Check your connection and try again.");
    }
  });

  $("cadet-delete").addEventListener("click", async () => {
    const { id, name } = editing;
    const holds = held?.length ? " They still hold items, which will no longer be tracked." : "";
    if (!confirm(`Delete ${name}?${holds} Their past transactions stay, without their name.`)) return;
    try {
      await backend.deleteCadet(id);
      await edit(null);
      report(`Deleted ${name}.`);
    } catch (error) {
      console.warn(error);
      report("Could not delete. Check your connection and try again.");
    }
  });

  // Reading what everyone holds costs a database read for each of their transactions
  async function showHoldings() {
    $("holdings-button").disabled = true;
    try {
      const found = await Promise.all(cadets.map(async (cadet) =>
        [cadet.id, holdings(await backend.cadetMovements(cadet.id))]));
      roster = new Map(found);
      show();
    } catch (error) {
      console.warn(error);
      report("Could not load what cadets hold. Check your connection and try again.");
    }
    $("holdings-button").disabled = false;
  }
  $("holdings-button").addEventListener("click", showHoldings);

  const clearImport = importFile("cadet-import", {
    plan: (text) => planCadets(text, cadets, items),
    describe: ({ added, updated }) => `Import cadets? ${added} new and ${updated} already listed. ` +
      "Holdings in the file are recorded as Already has, which leaves stock counts alone.",
    async save({ changes, added, updated }) {
      let recorded = 0;
      for (const { cadet, previous, holdings: wanted } of changes) {
        await backend.saveCadet({ ...cadet, levelYear: schoolYear(new Date(), rollover) }, previous);
        if (!wanted.length) continue;
        const lines = shortfall(wanted, holdings(await backend.cadetMovements(cadet.studentId)));
        if (!lines.length) continue;
        await backend.saveTransaction({ type: "existing", cadet: cadet.studentId, note: "Bulk import", lines });
        recorded += lines.reduce((sum, line) => sum + line.quantity, 0);
      }
      if (roster) await showHoldings();
      return `Imported: ${added} new and ${updated} already listed. Items recorded as held: ${recorded}.`;
    }
  });

  $("cadet-new").addEventListener("click", () => edit(null));
  $("cadet-filter").addEventListener("input", show);

  return {
    setItems(next) {
      items = next;
      showNeeds();
      showReturns();
    },
    setRollover(next) {
      rollover = next;
    },
    setReturnRules(next) {
      returnRules = next;
      showReturns();
    },
    setRequirements(next) {
      requirements = next;
      showNeeds();
    },
    setCadets(next) {
      cadets = next;
      show();
    },
    reset() {
      roster = null;
      clearImport();
      return edit(null);
    }
  };
}
