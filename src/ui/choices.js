// The tick boxes that requirements and return rules share
import { folderTree } from "../data/folders.js";
import { $, element } from "./dom.js";

function checkbox(label, checked, onChange) {
  const input = element("input", { type: "checkbox", checked });
  input.addEventListener("change", () => onChange(input.checked));
  return element("label", { className: "check" }, input, label);
}

// A fixed set of boxes, such as the branches
export function boxes(id, names) {
  const inputs = names.map((name) => checkbox(name, false, () => {}));
  $(id).append(...inputs);
  const byName = new Map(names.map((name, at) => [name, inputs[at].firstChild]));
  return {
    ticked: () => [...byName].filter(([, input]) => input.checked).map(([name]) => name),
    set: (chosen = []) => {
      for (const [name, input] of byName) input.checked = chosen.includes(name);
    }
  };
}

// The categories, grouped as on the stock screen. What is ticked is kept apart from the boxes, so that
// new stock arriving does not clear them.
export function categoryPicker(id, onChange) {
  const chosen = new Set();
  let items = [];
  const show = () => {
    $(id).replaceChildren(...folderTree(items).map((group) => element("div", {},
      element("b", { textContent: group.name }),
      ...group.folders.map(({ name }) => checkbox(name, chosen.has(name), (checked) => {
        if (checked) chosen.add(name);
        else chosen.delete(name);
        onChange();
      })))));
    onChange();
  };
  return {
    chosen: () => [...chosen],
    set: (names = []) => {
      chosen.clear();
      for (const name of names) chosen.add(name);
      show();
    },
    setItems: (next) => {
      items = next;
      show();
    }
  };
}
