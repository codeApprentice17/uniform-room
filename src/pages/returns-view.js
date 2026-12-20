import { BRANCHES } from "../data/cadets.js";
import { audience, LEVELS } from "../data/requirements.js";
import { DEFAULT_TIMELINE, dueStatus, exceptionProblem, mightOwe, owed, startOfDay, timelineProblem } from "../data/returns.js";
import { holdings } from "../data/transactions.js";
import { boxes, categoryPicker } from "../ui/choices.js";
import { $, element } from "../ui/dom.js";

const MONTHS = Array.from({ length: 12 }, (_, at) => new Date(2028, at).toLocaleString("en", { month: "long" }));
const shortDate = (date) => date.toLocaleDateString([], { dateStyle: "medium" });

export function createReturnsView(backend) {
  let cadets = [];
  let items = [];
  let timeline = DEFAULT_TIMELINE;
  let exceptions = [];
  let editing = null;
  // What each cadet holds, read when the tab is opened
  let held = new Map();
  // Counts redraws, so that a slower earlier one is dropped
  let turn = 0;

  const report = (text) => ($("rule-message").textContent = text);
  const branches = boxes("rule-branches", BRANCHES);
  const levels = boxes("rule-levels", LEVELS);
  const categories = categoryPicker("rule-categories", () => {});
  $("timeline-month").replaceChildren(...MONTHS.map((name, at) => new Option(name, at + 1)));

  // Only the cadets with something due in the chosen time are read, to keep database reads low
  async function showOwed() {
    if ($("returns-tab").hidden) return;
    const asked = ++turn;
    const today = startOfDay(new Date());
    const ahead = Number($("due-within").value);
    const by = new Date(today.getFullYear(), today.getMonth(), today.getDate() + ahead);
    const due = cadets.filter((cadet) => mightOwe(timeline, cadet, by));
    $("owed-count").textContent = "Loading…";
    try {
      await Promise.all(due.filter((cadet) => !held.has(cadet.id)).map(async (cadet) =>
        held.set(cadet.id, holdings(await backend.cadetMovements(cadet.id)))));
    } catch (error) {
      console.warn(error);
      if (asked === turn) $("owed-count").textContent = "Could not load. Check your connection and press Refresh.";
      return;
    }
    if (asked !== turn) return;
    const rows = due
      .map((cadet) => ({ cadet, list: owed({ timeline, exceptions, cadet, held: held.get(cadet.id) ?? [], items }) }))
      .filter((row) => row.list.length > 0)
      .sort((a, b) => a.list[0].due - b.list[0].due || a.cadet.name.localeCompare(b.cadet.name));
    $("owed-rows").replaceChildren(...rows.map(({ cadet, list }) => {
      const state = dueStatus(list[0].due, today);
      const what = element("ul", {}, ...list.map((entry) =>
        element("li", { textContent: `${entry.quantity} × ${entry.name}` })));
      const row = element("tr", {},
        element("td", { textContent: cadet.name }),
        element("td", { textContent: cadet.classYear || "" }),
        element("td", { textContent: cadet.branch }),
        element("td", {}, what),
        element("td", { textContent: shortDate(list[0].due) }),
        element("td", { textContent: state }));
      row.classList.toggle("overdue", state === "Overdue");
      return row;
    }));
    $("owed-count").textContent = `${rows.length} cadet${rows.length === 1 ? "" : "s"} with items to return.`;
  }

  const WHEN = { any: "However they leave", graduation: "Only if they graduate", leaving: "Only if they leave early" };

  function showExceptions() {
    const sorted = [...exceptions].sort((a, b) => a.name.localeCompare(b.name));
    $("rule-rows").replaceChildren(...sorted.map((rule) => {
      const open = element("button", { type: "button", textContent: rule.name });
      open.addEventListener("click", () => edit(rule));
      return element("tr", {}, element("td", {}, open),
        element("td", { textContent: WHEN[rule.trigger] }), element("td", { textContent: audience(rule) }));
    }));
    $("rule-none").hidden = exceptions.length > 0;
  }

  function showTimeline() {
    $("timeline-month").value = timeline.month;
    $("timeline-day").value = timeline.day;
    $("timeline-after").value = timeline.after ?? 0;
    $("timeline-days").value = timeline.days;
  }

  $("timeline-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const entry = {
      month: Number($("timeline-month").value),
      day: Number($("timeline-day").value),
      after: Number($("timeline-after").value),
      days: Number($("timeline-days").value)
    };
    const wrong = timelineProblem(entry);
    if (wrong) return ($("timeline-message").textContent = wrong);
    try {
      await backend.saveReturnRule({ ...entry, id: "timeline" });
      $("timeline-message").textContent = "Saved the return dates.";
    } catch (error) {
      console.warn(error);
      $("timeline-message").textContent = "Could not save. Check your connection and try again.";
    }
  });

  function edit(rule) {
    editing = rule;
    report("");
    $("rule-title").textContent = rule ? rule.name : "New exception";
    $("rule-name").value = rule?.name ?? "";
    $("rule-trigger").value = rule?.trigger ?? "any";
    $("rule-match").value = rule?.match ?? "";
    branches.set(rule?.branches);
    levels.set(rule?.levels);
    categories.set(rule?.categories);
    $("rule-delete").hidden = !rule;
  }

  $("rule-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const rule = {
      name: $("rule-name").value.trim(),
      trigger: $("rule-trigger").value,
      categories: categories.chosen(),
      match: $("rule-match").value.trim(),
      branches: branches.ticked(),
      levels: levels.ticked()
    };
    const wrong = exceptionProblem(rule);
    if (wrong) return report(wrong);
    try {
      await backend.saveReturnRule(editing ? { ...rule, id: editing.id } : rule);
      edit(null);
      report(`Saved ${rule.name}.`);
    } catch (error) {
      console.warn(error);
      report("Could not save. Check your connection and try again.");
    }
  });

  $("rule-delete").addEventListener("click", async () => {
    const { id, name } = editing;
    if (!confirm(`Delete the exception "${name}"?`)) return;
    try {
      await backend.deleteReturnRule(id);
      edit(null);
      report(`Deleted ${name}.`);
    } catch (error) {
      console.warn(error);
      report("Could not delete. Check your connection and try again.");
    }
  });

  const refresh = () => {
    held = new Map();
    showOwed();
  };

  $("rule-new").addEventListener("click", () => edit(null));
  $("due-within").addEventListener("change", showOwed);
  $("owed-refresh").addEventListener("click", refresh);

  return {
    // Reads afresh each time, since returns may have been logged since
    open: refresh,
    setItems(next) {
      items = next;
      categories.setItems(next);
      showOwed();
    },
    setCadets(next) {
      cadets = next;
      showOwed();
    },
    // The return dates are saved alongside the exceptions, under their own name
    setRules(next) {
      timeline = next.find((entry) => entry.id === "timeline") ?? DEFAULT_TIMELINE;
      exceptions = next.filter((entry) => entry.id !== "timeline");
      showTimeline();
      showExceptions();
      showOwed();
    },
    reset() {
      turn += 1;
      held = new Map();
      $("owed-rows").replaceChildren();
      $("due-within").value = "90";
      $("timeline-message").textContent = "";
      edit(null);
    }
  };
}
