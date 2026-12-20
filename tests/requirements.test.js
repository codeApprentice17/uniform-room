import assert from "node:assert/strict";
import { test } from "node:test";
import { appliesTo, LEVELS, needs, problem, samples } from "../src/data/requirements.js";

const requirement = (name, rest) => ({ name, quantity: 1, categories: [], match: "", branches: [], levels: [], ...rest });
const items = [
  { code: "A", name: "Test Coat Mens", category: "Coats Mens" },
  { code: "B", name: "Test Coat Womens", category: "Coats Womens" },
  { code: "C", name: "Test Belt", category: "Misc." },
  { code: "D", name: "Test Bag", category: "Misc." }
];

test("a requirement applies to its branches and AS levels, or to everyone if none are chosen", () => {
  const cadet = { branch: "Space Force", asLevel: "AS100" };
  assert.ok(appliesTo(requirement("Any"), cadet));
  assert.ok(appliesTo(requirement("Both", { branches: ["Space Force"], levels: ["AS100"] }), cadet));
  assert.ok(!appliesTo(requirement("Other branch", { branches: ["Air Force"] }), cadet));
  assert.ok(!appliesTo(requirement("Other level", { levels: ["AS300"] }), cadet));
  assert.ok(!appliesTo(requirement("Level unknown", { levels: ["AS100"] }), { branch: "Air Force" }));
});

test("counts what is held in any of the categories, and can be narrowed by name", () => {
  const list = needs({
    requirements: [
      requirement("Coat", { quantity: 2, categories: ["Coats Mens", "Coats Womens"] }),
      requirement("Belt", { categories: ["Misc."], match: "belt" })
    ],
    cadet: { branch: "Air Force" },
    held: [{ item: "A", quantity: 1 }, { item: "B", quantity: 2 }, { item: "D", quantity: 1 }],
    items
  });
  assert.deepEqual(list, [
    { name: "Belt", required: 1, has: 0, missing: 1 },
    { name: "Coat", required: 2, has: 3, missing: 0 }
  ]);
});

test("asks for a name, a whole number and a category", () => {
  assert.equal(problem(requirement("")), "Name the requirement.");
  assert.match(problem(requirement("Coat", { quantity: 0 })), /whole number/);
  assert.match(problem(requirement("Coat")), /category/);
  assert.equal(problem(requirement("Coat", { categories: ["Coats Mens"] })), "");
});

test("there is a sample for every AS level and branch, held against no one until a category is chosen", () => {
  const list = samples(["Air Force", "Space Force"]);
  assert.equal(new Set(list.map((sample) => sample.id)).size, LEVELS.length * 2);
  const cadet = { branch: "Space Force", asLevel: "AS100" };
  assert.deepEqual(needs({ requirements: list, cadet, held: [], items }), []);
  const chosen = list.map((sample) => ({ ...sample, categories: ["Misc."] }));
  assert.deepEqual(needs({ requirements: chosen, cadet, held: [], items }).map((need) => need.name), ["AS100 Space Force (sample)"]);
});
