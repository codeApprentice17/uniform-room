import { BRANCHES } from "../data/cadets.js";
import { folderTree } from "../data/folders.js";
import { audience, counts, LEVELS, problem, ready, samples } from "../data/requirements.js";
import { $, element } from "../ui/dom.js";

export function createRequirementsView(backend) {
  let requirements = [];
  let items = [];
  let editing = null;
  // What is ticked, kept apart from the boxes so that new stock arriving does not clear them
  const categories = new Set();

  const report = (text) => ($("requirement-message").textContent = text);

  function checkbox(label, checked, onChange) {
    const input = element("input", { type: "checkbox", checked });
    input.addEventListener("change", () => onChange(input.checked));
    return element("label", { className: "check" }, input, label);
  }

  const boxes = (id, names) => {
    const inputs = names.map((name) => checkbox(name, false, () => {}));
    $(id).append(...inputs);
    return new Map(names.map((name, at) => [name, inputs[at].firstChild]));
  };
  const branches = boxes("requirement-branches", BRANCHES);
  const levels = boxes("requirement-levels", LEVELS);
  const ticked = (inputs) => [...inputs].filter(([, input]) => input.checked).map(([name]) => name);

  const entry = () => ({
    name: $("requirement-name").value.trim(),
    quantity: Number($("requirement-quantity").value),
    categories: [...categories],
    match: $("requirement-match").value.trim(),
    branches: ticked(branches),
    levels: ticked(levels)
  });

  // How many items the choices take in, so a mistake shows before saving
  function preview() {
    const found = items.filter((item) => counts(entry(), item));
    $("requirement-preview").textContent = categories.size
      ? `${found.length} item${found.length === 1 ? "" : "s"} in stock records count towards this.`
      : "";
  }

  function showCategories() {
    $("requirement-categories").replaceChildren(...folderTree(items).map((group) => element("div", {},
      element("b", { textContent: group.name }),
      ...group.folders.map(({ name }) => checkbox(name, categories.has(name), (checked) => {
        if (checked) categories.add(name);
        else categories.delete(name);
        preview();
      })))));
    preview();
  }

  function show() {
    const sorted = [...requirements].sort((a, b) => a.name.localeCompare(b.name));
    $("requirement-rows").replaceChildren(...sorted.map((requirement) => {
      const open = element("button", { type: "button", textContent: requirement.name });
      open.addEventListener("click", () => edit(requirement));
      return element("tr", {}, element("td", {}, open),
        element("td", { textContent: requirement.quantity }), element("td", { textContent: audience(requirement) + (ready(requirement) ? "" : " (no category chosen yet)") }));
    }));
    $("requirement-none").hidden = requirements.length > 0;
    // Offered until there are samples, so that pressing it cannot undo anyone's edits
    $("requirement-samples").hidden = requirements.some((requirement) => requirement.id.startsWith("sample-"));
  }

  function edit(requirement) {
    editing = requirement;
    report("");
    $("requirement-title").textContent = requirement ? requirement.name : "New requirement";
    $("requirement-name").value = requirement?.name ?? "";
    $("requirement-quantity").value = requirement?.quantity ?? 1;
    $("requirement-match").value = requirement?.match ?? "";
    for (const [name, input] of branches) input.checked = Boolean(requirement?.branches.includes(name));
    for (const [name, input] of levels) input.checked = Boolean(requirement?.levels.includes(name));
    categories.clear();
    for (const name of requirement?.categories ?? []) categories.add(name);
    $("requirement-delete").hidden = !requirement;
    showCategories();
  }

  $("requirement-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const requirement = entry();
    const wrong = problem(requirement);
    if (wrong) return report(wrong);
    try {
      await backend.saveRequirement(editing ? { ...requirement, id: editing.id } : requirement);
      edit(null);
      report(`Saved ${requirement.name}.`);
    } catch (error) {
      console.warn(error);
      report("Could not save. Check your connection and try again.");
    }
  });

  $("requirement-delete").addEventListener("click", async () => {
    const { id, name } = editing;
    if (!confirm(`Delete the requirement "${name}"?`)) return;
    try {
      await backend.deleteRequirement(id);
      edit(null);
      report(`Deleted ${name}.`);
    } catch (error) {
      console.warn(error);
      report("Could not delete. Check your connection and try again.");
    }
  });

  $("requirement-samples").addEventListener("click", async () => {
    try {
      await backend.addRequirements(samples(BRANCHES));
      report("Added the samples. Open each one to choose what counts, or delete it.");
    } catch (error) {
      console.warn(error);
      report("Could not add the samples. Check your connection and try again.");
    }
  });

  $("requirement-new").addEventListener("click", () => edit(null));
  $("requirement-match").addEventListener("input", preview);

  return {
    setItems(next) {
      items = next;
      showCategories();
    },
    setRequirements(next) {
      requirements = next;
      show();
    },
    reset: () => edit(null)
  };
}
