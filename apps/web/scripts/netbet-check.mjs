// Checks the NetBet timeline page before a push.
// Usage (from the repo root):  node apps/web/scripts/netbet-check.mjs
// Compares the plan items in apps/web/public/netbet/index.html with the version on origin/main.
// Exit code 1 when an item id repeats, or when an id that people may have edited is gone
// (pass --allow-removed once you have decided that is intended).
import fs from "node:fs";
import vm from "node:vm";
import { execSync } from "node:child_process";

const FILE = "apps/web/public/netbet/index.html";

function plan(html) {
  const a = html.indexOf("var ROWS = "), b = html.indexOf("var DAY = ");
  if (a < 0 || b < 0) throw new Error("could not find ROWS / GATES in the page");
  const box = {};
  vm.runInNewContext(html.slice(a, b) + "\nthis.ROWS = ROWS; this.GATES = GATES;", box);
  return box;
}

const now = plan(fs.readFileSync(FILE, "utf8"));
let before = null;
try { before = plan(execSync(`git show origin/main:${FILE}`, { encoding: "utf8" })); } catch { /* first push */ }

const ids = new Map(), rows = new Set(), problems = [];
for (const r of now.ROWS) {
  if (rows.has(r.id)) problems.push(`row id "${r.id}" is used twice`);
  rows.add(r.id);
  if (!/^[a-z0-9]{1,20}$/.test(r.id)) problems.push(`row id "${r.id}" must be 1-20 lower-case letters or digits`);
  for (const x of r.a) {
    if (ids.has(x.id)) problems.push(`item id "${x.id}" is used twice`);
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(x.id)) problems.push(`item id "${x.id}" has characters the API won't accept`);
    ids.set(x.id, x.t);
  }
}

const removed = [], removedRows = [], renamed = [];
if (before) {
  for (const r of before.ROWS) {
    if (!rows.has(r.id)) removedRows.push(r.id);
    for (const x of r.a) {
      if (!ids.has(x.id)) removed.push(`${x.id}  "${x.t}"`);
      else if (ids.get(x.id) !== x.t) renamed.push(`${x.id}  "${x.t}"  ->  "${ids.get(x.id)}"`);
    }
  }
}

console.log(`${now.ROWS.length} rows, ${ids.size} items, ${now.GATES.length} gates`);
if (renamed.length) console.log(`\nText changed (edits stay on these):\n  ${renamed.join("\n  ")}`);
if (removedRows.length) console.log(`\nRows removed (items added under them go to the "no longer in the plan" list):\n  ${removedRows.join("\n  ")}`);
if (removed.length) console.log(`\nItems removed (their saved edits go to the "no longer in the plan" list):\n  ${removed.join("\n  ")}`);
if (problems.length) console.log(`\nProblems:\n  ${problems.join("\n  ")}`);

const allow = process.argv.includes("--allow-removed");
if (problems.length || ((removed.length || removedRows.length) && !allow)) process.exit(1);
console.log("\nOK to push.");
