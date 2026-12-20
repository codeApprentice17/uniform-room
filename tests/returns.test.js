import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_TIMELINE, dueStatus, exceptionProblem, mightOwe, owed, timelineProblem } from "../src/data/returns.js";

const exception = (rest) => ({ name: "Keep", trigger: "any", categories: ["Boots"], match: "", branches: [], levels: [], ...rest });
const items = [{ code: "A", name: "Test Coat", category: "Coats" }, { code: "B", name: "Test Boot", category: "Boots" }];
const held = [{ item: "A", quantity: 2 }, { item: "B", quantity: 1 }];
const timeline = { month: 5, day: 1, after: 0, days: 14 };
const cadet = { classYear: 2028, branch: "Air Force" };
const left = { ...cadet, leftOn: "2027-01-25" };
const list = (who, exceptions = []) => owed({ timeline, exceptions, cadet: who, held, items });

test("everything held is due by graduation, in the cadet's class year", () => {
  assert.deepEqual(list(cadet).map((entry) => [entry.item, entry.due]), [["B", new Date(2028, 4, 1)], ["A", new Date(2028, 4, 1)]]);
  assert.ok(!mightOwe(timeline, cadet, new Date(2028, 3, 30)));
  assert.ok(mightOwe(timeline, cadet, new Date(2028, 4, 1)));
});

test("graduates have the set number of days after graduation", () => {
  assert.deepEqual(owed({ timeline: { ...timeline, after: 45 }, exceptions: [], cadet, held, items })[0].due, new Date(2028, 5, 15));
});

test("leaving early brings the date forward to some days after they leave", () => {
  assert.deepEqual(list(left)[0].due, new Date(2027, 1, 8));
});

test("an exception lets the cadets it applies to keep items", () => {
  const codes = (who, rest) => list(who, [exception(rest)]).map((entry) => entry.item);
  assert.deepEqual(codes(cadet), ["A"]);
  assert.deepEqual(codes(cadet, { branches: ["Space Force"] }), ["B", "A"]);
  assert.deepEqual(codes(cadet, { trigger: "graduation" }), ["A"]);
  assert.deepEqual(codes(left, { trigger: "graduation" }), ["B", "A"]);
});

test("an item missing from stock records is still owed", () => {
  const entries = owed({ timeline: DEFAULT_TIMELINE, exceptions: [], cadet, held: [{ item: "Z", quantity: 1 }], items });
  assert.equal(entries[0].name, "Z");
});

test("says how long is left", () => {
  const today = new Date(2027, 2, 10, 15);
  assert.equal(dueStatus(new Date(2027, 2, 9), today), "Overdue");
  assert.equal(dueStatus(new Date(2027, 2, 10), today), "Due today");
  assert.equal(dueStatus(new Date(2027, 2, 20), today), "Due in 10 days");
});

test("checks the timeline and exceptions before they are saved", () => {
  assert.match(timelineProblem({ month: 6, day: 31, after: 0, days: 1 }), /real month/);
  assert.match(timelineProblem({ month: 6, day: 1, after: 0, days: -1 }), /days/);
  assert.equal(timelineProblem({ month: 2, day: 29, after: 0, days: 0 }), "");
  assert.equal(exceptionProblem(exception({ name: "" })), "Name the exception.");
  assert.match(exceptionProblem(exception({ categories: [] })), /category/);
});
