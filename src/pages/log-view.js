import { cadetLabel, findCadets } from "../data/cadets.js";
import { filterStock } from "../data/stock.js";
import { changeQuantity, findByCode, problem, recountNote, records, TYPES } from "../data/transactions.js";
import { $, element } from "../ui/dom.js";
import { startScanner } from "../ui/scanner.js";

export function createLogView(backend) {
  let items = [];
  let cadets = [];
  let type = "issue";
  let cadet = null;
  let lines = [];
  // The item added last, which the confirmation shows
  let last = null;
  // The item being recounted, and the note last filled in for it
  let counting = null;
  let autoNote = "";
  let stopCamera = null;
  // Counts camera requests, so that one answered after the camera was closed is turned off again
  let asked = 0;
  let saving = false;

  const report = (text) => ($("log-message").textContent = text);
  const button = (text, onClick, label) => {
    const node = element("button", { type: "button", textContent: text });
    if (label) node.setAttribute("aria-label", label);
    node.addEventListener("click", onClick);
    return node;
  };

  // Sets how many of one item the transaction holds. None takes it off.
  function setQuantity(code, quantity) {
    const now = lines.find((line) => line.item === code)?.quantity ?? 0;
    lines = changeQuantity(lines, code, quantity - now);
    show();
  }

  // − [number] +, where the number can also be typed
  function stepper(code, name, quantity) {
    const input = element("input", { type: "number", min: "0", step: "1", inputMode: "numeric", value: quantity });
    input.setAttribute("aria-label", `Quantity of ${name}`);
    input.addEventListener("change", () => {
      const typed = Number(input.value);
      // Anything but a whole number puts the old quantity back
      setQuantity(code, input.value !== "" && Number.isInteger(typed) && typed >= 0 ? typed : quantity);
    });
    return element("span", { className: "quantity" },
      button("−", () => setQuantity(code, quantity - 1), `One less ${name}`),
      input,
      button("+", () => setQuantity(code, quantity + 1), `One more ${name}`));
  }

  // The number typed, or null until it is a whole number of zero or more
  const counted = () => (/^\d+$/.test($("counted").value) ? Number($("counted").value) : null);

  function showRecount() {
    const found = type === "recount" && counting ? findByCode(items, counting) : null;
    $("recount").hidden = !found;
    if (found) {
      $("recount-name").textContent = `${found.name} (${found.code})`;
      $("recount-old").textContent = `Recorded now: ${found.onHand}`;
    }
    // The note says the old and new counts, unless something else has been typed
    const filled = found && counted() !== null ? recountNote(found.onHand, counted()) : "";
    if ($("note").value === "" || $("note").value === autoNote) $("note").value = filled;
    autoNote = filled;
  }

  function showAdded() {
    const line = type === "recount" ? null : lines.find((entry) => entry.item === last);
    $("added").hidden = !line;
    $("scan").textContent = line ? "Scan next item" : "Scan with camera";
    if (!line) return;
    const { name } = findByCode(items, last);
    $("added-name").textContent = `${name} (${last})`;
    $("added-quantity").replaceChildren(stepper(last, name, line.quantity));
  }

  function show() {
    for (const input of document.querySelectorAll('input[name="type"]')) input.checked = input.value === type;
    const needs = TYPES[type].cadet;
    $("cadet-field").hidden = needs === "none";
    $("cadet-hint").textContent = needs === "optional" ? "Cadet (if one handed it in)" : "Cadet";
    $("chosen").hidden = !cadet;
    $("cadet-search").hidden = Boolean(cadet);
    if (cadet) $("chosen-name").textContent = cadetLabel(cadet);
    const matches = !cadet && $("cadet-search").value.trim() ? findCadets(cadets, $("cadet-search").value).slice(0, 6) : [];
    $("cadet-matches").replaceChildren(...matches.map((match) => button(cadetLabel(match), () => {
      cadet = match;
      $("cadet-search").value = "";
      show();
    })));

    $("lines").replaceChildren(...lines.map(({ item, quantity }) => {
      const found = findByCode(items, item);
      const left = found.onHand + TYPES[type].onHand * quantity;
      return element("li", {},
        element("span", {}, `${found.name} (${item})`,
          element("small", { textContent: TYPES[type].onHand && left < 0 ? " Count shows too few; it will need a recount." : "" })),
        stepper(item, found.name, quantity));
    }));
    $("lines").hidden = type === "recount";
    showAdded();
    showRecount();
    if (type === "recount") {
      $("save").textContent = "Save recount";
      $("save").disabled = saving || !counting || counted() === null;
      return;
    }
    const total = lines.reduce((sum, line) => sum + line.quantity, 0);
    $("save").textContent = total ? `${type === "existing" ? "Record as already had" : `Save ${TYPES[type].label.toLowerCase()}`}: ${total} item${total === 1 ? "" : "s"}` : "Save";
    $("save").disabled = saving || total === 0;
  }

  function add(code) {
    const found = findByCode(items, code);
    if (!found) {
      report(`No item has the barcode ${code}.`);
      return false;
    }
    if (type === "recount") {
      // A recount is of one item, and scanning it again changes nothing
      if (counting !== found.code) $("counted").value = "";
      counting = found.code;
    } else {
      lines = changeQuantity(lines, found.code, 1);
      last = found.code;
    }
    report("");
    navigator.vibrate?.(60);
    show();
    return true;
  }

  // Typing part of a name offers the items; a barcode followed by Enter adds it at once
  function suggest() {
    const text = $("code").value.trim();
    const matches = text.length > 1 ? filterStock(items, { search: text }).slice(0, 6) : [];
    $("item-matches").replaceChildren(...matches.map((item) => button(`${item.name} (${item.code})`, () => {
      add(item.code);
      $("code").value = "";
      suggest();
    })));
  }

  function closeCamera() {
    asked += 1;
    stopCamera?.();
    stopCamera = null;
    $("camera").hidden = true;
    $("scan").hidden = false;
  }

  $("scan").addEventListener("click", async () => {
    closeCamera();
    const turn = asked;
    $("camera").hidden = false;
    $("scan").hidden = true;
    report("Starting the camera…");
    try {
      const scanned = (code) => {
        closeCamera();
        if (add(code)) $(type === "recount" ? "recount" : "added").scrollIntoView({ block: "nearest" });
      };
      const stop = await startScanner($("video"), scanned, () => {
        closeCamera();
        report("The scanner is not working. Type the barcode instead.");
      });
      if (turn !== asked) return stop();
      stopCamera = stop;
      report("Point the camera at a label.");
    } catch (error) {
      if (turn !== asked) return;
      closeCamera();
      report(error?.name === "NotAllowedError"
        ? "Camera access was not allowed. Type the barcode instead."
        : "The camera is not available. Type the barcode instead.");
    }
  });
  $("stop").addEventListener("click", closeCamera);
  // The camera should not stay on behind another app
  document.addEventListener("visibilitychange", () => document.hidden && closeCamera());

  $("code").addEventListener("input", suggest);
  $("code").addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (add($("code").value)) $("code").value = "";
    else event.target.select();
    suggest();
  });

  for (const input of document.querySelectorAll('input[name="type"]')) {
    input.addEventListener("change", () => {
      type = input.value;
      show();
    });
  }
  $("cadet-search").addEventListener("input", show);
  $("cadet-clear").addEventListener("click", () => {
    cadet = null;
    show();
  });

  async function saveRecount() {
    if (!counting || counted() === null) return report("Scan the item and enter how many are on the shelf.");
    const typed = $("note").value.trim();
    // A note left as filled in is written by the save itself, from the count it replaces
    const recount = { item: counting, counted: counted(), note: typed === autoNote ? "" : typed };
    const { name } = findByCode(items, counting);
    closeCamera();
    saving = true;
    show();
    report("Saving…");
    try {
      await backend.saveRecount(recount);
      report(`Saved: recount of ${name}, now ${recount.counted}.`);
      counting = null;
      autoNote = "";
      $("counted").value = $("note").value = "";
    } catch (error) {
      console.warn(error);
      report("Could not save. Nothing was changed. Check your connection and try again.");
    }
    saving = false;
    show();
  }

  $("counted").addEventListener("input", show);

  $("save").addEventListener("click", async () => {
    if (type === "recount") return saveRecount();
    const transaction = { type, cadet: cadet?.id, note: $("note").value, lines };
    const wrong = problem(transaction);
    if (wrong) return report(wrong);
    closeCamera();
    saving = true;
    show();
    report("Saving…");
    try {
      await backend.saveTransaction(transaction);
      const total = records(transaction).reduce((sum, { movement }) => sum + movement.quantity, 0);
      report(`Saved: ${TYPES[type].label.toLowerCase()}, ${total} item${total === 1 ? "" : "s"}.`);
      lines = [];
      cadet = null;
      last = null;
      $("note").value = "";
    } catch (error) {
      console.warn(error);
      report("Could not save. Nothing was changed. Check your connection and try again.");
    }
    saving = false;
    show();
  });

  return {
    setItems(next) {
      items = next;
      show();
    },
    setCadets(next) {
      cadets = next;
      cadet = cadets.find((entry) => entry.id === cadet?.id) ?? null;
      show();
    },
    leave: closeCamera,
    reset() {
      closeCamera();
      lines = [];
      cadet = null;
      last = null;
      counting = null;
      autoNote = "";
      type = "issue";
      $("counted").value = "";
      $("code").value = $("cadet-search").value = $("note").value = "";
      suggest();
      report("");
    }
  };
}
