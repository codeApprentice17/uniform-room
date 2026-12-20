import { dayRange, filterHistory, fromImport, historyRows } from "../data/history.js";
import { TYPES } from "../data/transactions.js";
import { $, element } from "../ui/dom.js";

// How many records are read at a time. Each one costs a database read.
const PAGE = 50;

export function createHistoryView(backend) {
  let records = [];
  let items = [];
  let cadets = [];
  let range = {};
  // The last record of the oldest page read, and whether anything older is left
  let oldest = null;
  let more = false;
  let loading = false;
  let opened = false;
  let stop = null;
  // Counts restarts, so that a page asked for earlier is ignored
  let turn = 0;

  $("history-type").replaceChildren(
    new Option("All types", ""),
    ...Object.entries(TYPES).map(([value, { label }]) => new Option(label, value))
  );

  function show() {
    const all = historyRows(records, { items, cadets });
    const found = filterHistory(all, {
      search: $("history-search").value,
      type: $("history-type").value,
      from: $("history-from").value,
      to: $("history-to").value
    });
    $("history-rows").replaceChildren(...found.map((row) => {
      const when = row.at.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
      const cells = [when, row.cadet, row.code, row.item, row.typeLabel, row.quantity, row.by, row.note];
      return element("tr", {}, ...cells.map((value) => element("td", { textContent: value })));
    }));
    $("history-count").textContent = loading && all.length === 0
      ? "Loading…"
      : `${found.length} of ${all.length} loaded transactions shown.` +
        (more ? " Search and type cover only these; load older ones to look further back." : "");
    $("history-older").hidden = !more;
    $("history-older").disabled = loading;
  }

  const failed = (error) => {
    console.warn(error);
    $("history-message").textContent = "Could not load the log. Check your connection and open the tab again.";
  };

  async function loadPage() {
    const asked = turn;
    loading = true;
    show();
    try {
      const page = await backend.historyPage({ ...range, after: oldest }, PAGE);
      if (asked !== turn) return;
      records = [...records, ...page];
      oldest = page.at(-1) ?? oldest;
      // The import came before every transaction, so reaching it means there are no more
      more = page.length === PAGE && !page.some(fromImport);
      if (!stop) {
        let newer = [];
        stop = backend.watchNewer({ ...range, newest: page[0] }, (added) => {
          const known = new Set(newer.map((record) => record.id));
          records = [...added, ...records.filter((record) => !known.has(record.id))];
          newer = added;
          show();
        }, failed);
      }
    } catch (error) {
      if (asked !== turn) return;
      // Opening the tab again starts over
      opened = false;
      failed(error);
    }
    loading = false;
    show();
  }

  function restart() {
    turn += 1;
    stop?.();
    stop = null;
    records = [];
    oldest = null;
    more = false;
    loading = false;
    $("history-message").textContent = "";
  }

  function load() {
    restart();
    range = dayRange({ from: $("history-from").value, to: $("history-to").value });
    opened = true;
    loadPage();
  }

  for (const id of ["history-search", "history-type"]) $(id).addEventListener("input", show);
  // A date range is asked of the database, so old records can be reached directly
  for (const id of ["history-from", "history-to"]) $(id).addEventListener("change", load);
  $("history-older").addEventListener("click", loadPage);

  return {
    // Nothing is read until the log is first opened
    open() {
      if (!opened) load();
    },
    setItems(next) {
      items = next;
      show();
    },
    setCadets(next) {
      cadets = next;
      show();
    },
    reset() {
      restart();
      opened = false;
      for (const id of ["history-search", "history-type", "history-from", "history-to"]) $(id).value = "";
      show();
    }
  };
}
