import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

// Rosters hold personal information, so only the anonymized sample may be committed
test("no spreadsheet or CSV is committed besides the sample", () => {
  const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0");
  const data = tracked.filter((file) => /\.(xlsx?|xlsm|csv|tsv|ods|numbers)$/i.test(file));
  assert.deepEqual(data, ["sample_cadet_inventory.xlsx"]);
});
