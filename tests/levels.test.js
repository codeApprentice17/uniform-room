import assert from "node:assert/strict";
import { test } from "node:test";
import { currentLevel, DEFAULT_ROLLOVER, rolloverProblem, schoolYear } from "../src/data/levels.js";

test("a school year starts on the rollover date", () => {
  assert.equal(schoolYear(new Date(2027, 6, 31), DEFAULT_ROLLOVER), 2026);
  assert.equal(schoolYear(new Date(2027, 7, 1), DEFAULT_ROLLOVER), 2027);
});

test("levels move up once for each school year since they were set", () => {
  const at = (asLevel, year, levelYear) => currentLevel({ asLevel, levelYear }, DEFAULT_ROLLOVER, new Date(year, 8, 1));
  assert.equal(at("AS100", 2026), "AS100");
  assert.equal(at("AS100", 2027), "AS200");
  assert.equal(at("AS150", 2027), "AS250");
  assert.equal(at("AS250", 2027), "AS300");
  assert.equal(at("AS100", 2032), "AS400");
  assert.equal(at("AS500", 2030), "AS500");
  assert.equal(at("AS100", 2028, 2028), "AS100");
  assert.equal(at("", 2030), "");
});

test("the rollover date has to exist every year", () => {
  assert.equal(rolloverProblem({ month: 8, day: 1 }), "");
  assert.match(rolloverProblem({ month: 2, day: 29 }), /day/);
});
