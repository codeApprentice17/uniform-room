// Reads cell values from an .xlsx file, which is a zip of XML parts. Only what the import needs:
// no styles, and formulas give the value the spreadsheet last saved.

async function unzip(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = new TextDecoder();

  // The list of files is found through a record near the end
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("This is not an .xlsx file.");

  const files = new Map();
  let at = view.getUint32(end + 16, true);
  for (let i = view.getUint16(end + 10, true); i > 0; i--) {
    const method = view.getUint16(at + 10, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const name = text.decode(bytes.subarray(at + 46, at + 46 + nameLength));
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    files.set(name, { method, data: bytes.subarray(start, start + size) });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }

  return async (name) => {
    const file = files.get(name);
    if (!file) return "";
    if (file.method === 0) return text.decode(file.data);
    const stream = new Blob([file.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(stream).text();
  };
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decode(value) {
  return value.replace(/&(#x?[0-9a-f]+|\w+);/gi, (match, entity) => {
    if (entity[0] !== "#") return ENTITIES[entity] ?? match;
    const hex = entity[1].toLowerCase() === "x";
    return String.fromCodePoint(parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10));
  });
}

const attribute = (tag, name) => decode(tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "");

const textOf = (xml) =>
  [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((match) => decode(match[1])).join("");

function readRows(xml, shared) {
  const rows = new Map();
  for (const [, tag, body = ""] of xml.matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const [, column, row] = attribute(tag, "r").match(/^([A-Z]+)(\d+)$/);
    const type = attribute(tag, "t");
    const saved = body.match(/<v>([\s\S]*?)<\/v>/)?.[1];
    let value;
    if (type === "inlineStr") value = textOf(body);
    else if (saved !== undefined) value = type === "s" ? shared[Number(saved)] : decode(saved);
    if (value === undefined || value === "") continue;
    if (!rows.has(Number(row))) rows.set(Number(row), {});
    rows.get(Number(row))[column] = value;
  }
  return rows;
}

// Returns a Map of row number to { column letter: text } for each named sheet
export async function readSheets(buffer, names) {
  const read = await unzip(buffer);
  const shared = [...(await read("xl/sharedStrings.xml")).matchAll(/<si>([\s\S]*?)<\/si>/g)]
    .map((match) => textOf(match[1].replace(/<rPh[\s\S]*?<\/rPh>/g, "")));
  const targets = new Map(
    [...(await read("xl/_rels/workbook.xml.rels")).matchAll(/<Relationship\s[^>]*>/g)]
      .map(([tag]) => [attribute(tag, "Id"), attribute(tag, "Target")])
  );
  const paths = new Map(
    [...(await read("xl/workbook.xml")).matchAll(/<sheet\s[^>]*>/g)].map(([tag]) => {
      const target = targets.get(attribute(tag, "r:id"));
      return [attribute(tag, "name"), target.startsWith("/") ? target.slice(1) : `xl/${target}`];
    })
  );

  const sheets = {};
  for (const name of names) {
    if (!paths.has(name)) throw new Error(`The workbook has no "${name}" sheet.`);
    sheets[name] = readRows(await read(paths.get(name)), shared);
  }
  return sheets;
}
