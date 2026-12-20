// The transaction log: movements with names filled in, and how they are filtered
import { TYPES } from "./transactions.js";

// The days picked, as the moments that bound them: from the start of "from" up to the end of "to"
export function dayRange({ from = "", to = "" }) {
  const start = (day, later = 0) => {
    if (!day) return null;
    const [year, month, date] = day.split("-").map(Number);
    return new Date(year, month - 1, date + later);
  };
  return { from: start(from), before: start(to, 1) };
}

// The import's own records set the starting counts and are not transactions
export const fromImport = ({ id }) => /^(opening|unserviceable)-/.test(id);

// The day where the reader is, as YYYY-MM-DD
export function localDay(date) {
  const two = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function historyRows(movements, { items, cadets }) {
  const itemNames = new Map(items.map((item) => [item.code, item.name]));
  const cadetNames = new Map(cadets.map((cadet) => [cadet.id, cadet.name]));
  return movements.filter((movement) => !fromImport(movement)).map((movement) => ({
    record: movement,
    at: movement.at,
    cadet: movement.cadet ? cadetNames.get(movement.cadet) ?? "Unknown cadet" : "",
    code: movement.item,
    item: itemNames.get(movement.item) ?? "",
    type: movement.type,
    typeLabel: TYPES[movement.type]?.label ?? movement.type,
    quantity: movement.quantity,
    by: movement.byName ?? "",
    note: movement.note ?? ""
  }));
}

export function filterHistory(rows, { search = "", type = "", from = "", to = "" } = {}) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((row) => {
    const text = [row.cadet, row.code, row.item, row.by, row.note].join(" ").toLowerCase();
    const day = localDay(row.at);
    return words.every((word) => text.includes(word))
      && (!type || row.type === type)
      && (!from || day >= from)
      && (!to || day <= to);
  });
}
