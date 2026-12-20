import { test } from "node:test";
import assert from "node:assert/strict";
import { cadetProblem, findCadets } from "../src/data/cadets.js";
import { changeQuantity, findByCode, holdings, problem, records } from "../src/data/transactions.js";

test("finds a scanned label whatever its capitals, spaces or asterisks", () => {
  const items = [{ code: "OCP 0001" }];
  assert.equal(findByCode(items, "*ocp  0001*"), items[0]);
  assert.equal(findByCode(items, "OCP 0002"), undefined);
});

test("scanning again adds to the line, and taking the last one away removes it", () => {
  let lines = changeQuantity(changeQuantity([], "A", 1), "A", 1);
  assert.deepEqual(lines, [{ item: "A", quantity: 2 }]);
  lines = changeQuantity(changeQuantity(lines, "A", -1), "A", -1);
  assert.deepEqual(lines, []);
});

test("asks for a cadet only where one is needed", () => {
  const lines = [{ item: "A", quantity: 1 }];
  assert.equal(problem({ type: "issue", lines }), "Choose the cadet.");
  assert.equal(problem({ type: "receive", lines }), "");
  assert.equal(problem({ type: "unserviceable", lines }), "");
  assert.equal(problem({ type: "receive", lines: [] }), "Add at least one item.");
});

test("each kind of transaction changes the right counts", () => {
  const changes = ["issue", "return", "receive", "unserviceable"].map(
    (type) => records({ type, cadet: "c1", lines: [{ item: "A", quantity: 2 }] })[0]
  );
  assert.deepEqual(changes.map((record) => record.change), [
    { onHand: -2, unserviceable: 0 },
    { onHand: 2, unserviceable: 0 },
    { onHand: 2, unserviceable: 0 },
    { onHand: 0, unserviceable: 2 }
  ]);
  assert.deepEqual(changes[2].movement, { item: "A", type: "receive", quantity: 2 });
});

test("what a cadet holds is what was issued less what came back", () => {
  assert.deepEqual(holdings([
    { item: "A", type: "issue", quantity: 3 },
    { item: "A", type: "return", quantity: 1 },
    { item: "A", type: "unserviceable", quantity: 1 },
    { item: "B", type: "issue", quantity: 1 },
    { item: "B", type: "return", quantity: 1 },
    { item: "C", type: "return", quantity: 1 }
  ]), [{ item: "A", quantity: 1 }]);
});

test("finds cadets by any part of name, year or branch", () => {
  const cadets = [
    { name: "Test, Bea", classYear: 2028, branch: "Space Force" },
    { name: "Test, Al", classYear: 2027, branch: "Air Force" }
  ];
  assert.deepEqual(findCadets(cadets, "test").map((cadet) => cadet.name), ["Test, Al", "Test, Bea"]);
  assert.deepEqual(findCadets(cadets, "space 2028").map((cadet) => cadet.name), ["Test, Bea"]);
});

test("what a cadet already had counts as held and leaves the stock alone", () => {
  const [record] = records({ type: "existing", cadet: "c1", lines: [{ item: "A", quantity: 2 }] });
  assert.deepEqual(record.change, { onHand: 0, unserviceable: 0 });
  assert.equal(problem({ type: "existing", lines: [{ item: "A", quantity: 1 }] }), "Choose the cadet.");
  assert.deepEqual(holdings([record.movement, { item: "A", type: "return", quantity: 1 }]), [{ item: "A", quantity: 1 }]);
});

test("cadets are found by student ID, and no two may share one", () => {
  const cadets = [{ id: "T100", studentId: "T100", name: "Test, Al", classYear: 2027, branch: "Air Force" }];
  assert.equal(findCadets(cadets, "t100").length, 1);
  assert.match(cadetProblem({ name: "Test, Bea", studentId: "T100" }, cadets), /already/);
  assert.equal(cadetProblem({ name: "Test, Al", studentId: "T100" }, cadets, cadets[0]), "");
  assert.match(cadetProblem({ name: "Test, Bea", studentId: "a/b" }, cadets), /student ID/);
});
