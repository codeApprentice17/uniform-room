import { BRANCHES } from "../data/cadets.js";
import { rolloverProblem } from "../data/levels.js";
import { audience, counts, LEVELS, problem, ready, samples } from "../data/requirements.js";
import { boxes, categoryPicker } from "../ui/choices.js";
import { $, element } from "../ui/dom.js";

export function createRequirementsView(backend) {
  let requirements = [];
  let items = [];
  let editing = null;
  const report = (text) => ($("requirement-message").textContent = text);
  const branches = boxes("requirement-branches", BRANCHES);
  const levels = boxes("requirement-levels", LEVELS);
  const categories = categoryPicker("requirement-categories", preview);
  $("rollover-month").replaceChildren(...Array.from({ length: 12 }, (_, month) =>
    new Option(new Date(2001, month, 1).toLocaleDateString([], { month: "long" }), month + 1)));

  const entry = () => ({
    name: $("requirement-name").value.trim(),
    quantity: Number($("requirement-quantity").value),
    categories: categories.chosen(),
    match: $("requirement-match").value.trim(),
    branches: branches.ticked(),
    levels: levels.ticked()
  });

  // How many items the choices take in, so a mistake shows before saving
  function preview() {
    const found = items.filter((item) => counts(entry(), item));
    $("requirement-preview").textContent = categories.chosen().length
      ? `${found.length} item${found.length === 1 ? "" : "s"} in stock records count towards this.`
      : "";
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
    branches.set(requirement?.branches);
    levels.set(requirement?.levels);
    $("requirement-delete").hidden = !requirement;
    categories.set(requirement?.categories);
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

  $("rollover-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const rollover = { month: Number($("rollover-month").value), day: Number($("rollover-day").value) };
    const wrong = rolloverProblem(rollover);
    if (wrong) return ($("rollover-message").textContent = wrong);
    try {
      await backend.saveRollover(rollover);
      $("rollover-message").textContent = "Saved.";
    } catch (error) {
      console.warn(error);
      $("rollover-message").textContent = "Could not save. Check your connection and try again.";
    }
  });

  $("requirement-new").addEventListener("click", () => edit(null));
  $("requirement-match").addEventListener("input", preview);

  return {
    setItems(next) {
      items = next;
      categories.setItems(next);
    },
    setRequirements(next) {
      requirements = next;
      show();
    },
    setRollover({ month, day }) {
      $("rollover-month").value = month;
      $("rollover-day").value = day;
    },
    reset() {
      $("rollover-message").textContent = "";
      edit(null);
    }
  };
}
