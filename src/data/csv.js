// Reads comma-separated text, as spreadsheets save it: cells in quotes may hold commas, quotes and line breaks.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let at = 0; at < source.length; at++) {
    const char = source[at];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (source[at + 1] === '"') cell += source[++at];
      else quoted = false;
    } else if (char === '"' && cell === "") {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      rows.push([...row, cell]);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell !== "" || row.length) rows.push([...row, cell]);
  return rows;
}

// [{ row, values }] for the lines under the headings, with values keyed by the names in "columns".
// "row" is the line's number as a spreadsheet shows it. Headings may be in any order and any capitals.
export function readTable(text, columns) {
  const [headings = [], ...lines] = parseCsv(text);
  const found = headings.map((heading) => heading.trim().toLowerCase());
  const missing = columns.filter((column) => !found.includes(column.toLowerCase()));
  if (missing.length) throw new Error(`The file is missing these columns: ${missing.join(", ")}.`);
  return lines
    .map((cells, at) => ({
      row: at + 2,
      values: Object.fromEntries(columns.map((column) => [column, (cells[found.indexOf(column.toLowerCase())] ?? "").trim()]))
    }))
    .filter(({ values }) => Object.values(values).some(Boolean));
}
