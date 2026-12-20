// Choosing a CSV file for a bulk import: it is checked in full, summed up for a yes, and then saved
import { $, element } from "./dom.js";

const SHOWN = 10;

export function importFile(prefix, { plan, describe, save }) {
  const input = $(`${prefix}-file`);
  const report = (text, errors = []) => {
    $(`${prefix}-message`).textContent = text;
    $(`${prefix}-errors`).replaceChildren(...errors.slice(0, SHOWN).map((error) => element("li", { textContent: error })));
    if (errors.length > SHOWN) $(`${prefix}-errors`).append(element("li", { textContent: `And ${errors.length - SHOWN} more.` }));
  };
  input.addEventListener("change", async () => {
    const [file] = input.files;
    if (!file) return;
    input.disabled = true;
    try {
      const planned = plan(await file.text());
      if (planned.errors.length) report("Nothing was imported. Fix these and choose the file again:", planned.errors);
      else if (planned.changes.length === 0) report("Nothing in the file differs from what is saved.");
      else if (!confirm(describe(planned))) report("Import cancelled.");
      else {
        report("Importing. Keep this page open…");
        report(await save(planned));
      }
    } catch (error) {
      console.warn(error);
      // A file that cannot be read says why; anything else is the database
      report(error.code ? "The import did not finish. Check your connection and choose the file again." : error.message);
    }
    input.value = "";
    input.disabled = false;
  });
  return () => report("");
}
