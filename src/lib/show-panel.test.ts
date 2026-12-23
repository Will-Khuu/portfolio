import test from "node:test";
import assert from "node:assert/strict";
import { parseShowPanel } from "./show-panel.ts";

test("a valid panel is returned", () => {
  assert.equal(parseShowPanel({ panel: "projects/yelp-recommender" }), "projects/yelp-recommender");
});

test("an unknown panel is rejected", () => {
  assert.equal(parseShowPanel({ panel: "projects/nope" }), null);
});

test("a missing panel is rejected", () => {
  assert.equal(parseShowPanel({}), null);
});

test("null input is rejected", () => {
  assert.equal(parseShowPanel(null), null);
});

test("string input is rejected", () => {
  assert.equal(parseShowPanel("projects"), null);
});
