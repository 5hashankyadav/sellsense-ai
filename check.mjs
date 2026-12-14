import assert from "node:assert/strict";
import { reply, classify } from "./agent.mjs";
import { seed, report } from "./data.mjs";
const l = { id: 123 };
assert.match(reply(l, "I need a laptop"), /use/);
assert.match(reply(l, "Gaming under 70k"), /Victus/);
assert.match(reply(l, "compare with amazon"), /external/);
assert.match(reply(l, "20% discount"), /listed/);
assert.match(reply(l, "undecided"), /reminder/);
reply(l, "remind me tomorrow", false, 100);
assert.equal(l.due, 86400100);
assert.match(reply(structuredClone(l), "confirm booking"), /Victus/);
reply(l, "stop");
reply(l, "remind me tomorrow");
assert.equal(l.due, 0);
assert.match(reply({}, "gaming 50k or 70k"), /maximum/);
assert.match(reply({}, "hello", true), /review/);
const samples = [
  "gaming laptop",
  "gaming under 70k",
  "student",
  "college laptop",
  "python developer",
  "coding",
  "office work",
  "excel",
  "portable",
  "travel",
  "video editing",
  "photoshop",
  "gamings",
  "programmin",
  "portability",
  "accounting",
];
const expected =
  "Gaming Gaming Study Study Coding Coding Office Office Travel Travel Editing Editing Gaming Coding Travel Office".split(
    " ",
  );
for (let words of [true, false]) {
  let t = performance.now(),
    correct = 0;
  for (let i = 0; i < 100; i++)
    samples.forEach(
      (s, j) => (correct += Number(classify(s, words) === expected[j])),
    );
  console.log(
    words ? "word" : "trigram",
    correct / 100,
    "/16",
    ((performance.now() - t) / 1600).toFixed(4),
    "ms per inference",
  );
}
console.log("10 workflow checks passed");
console.log(report(seed().leads));
