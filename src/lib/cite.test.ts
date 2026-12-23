import test from "node:test";
import assert from "node:assert/strict";
import { parseCite } from "./cite.ts";

test("valid cite keeps its sources and panel", () => {
  const input = {
    sources: ["projects/yelp-recommender", "skills"],
    panel: "projects/yelp-recommender",
  };
  assert.deepEqual(parseCite(input), input);
});

test("unknown and duplicate sources are dropped in order", () => {
  assert.deepEqual(parseCite({ sources: ["skills", "projects/nope", "skills", "resume"] }), {
    sources: ["skills", "resume"], panel: null,
  });
});

test("only the first four valid sources are kept", () => {
  assert.deepEqual(parseCite({ sources: ["skills", "resume", "about", "contact", "projects/yelp-recommender"] }), {
    sources: ["skills", "resume", "about", "contact"], panel: null,
  });
});

test("unknown and missing panels become null", () => {
  assert.deepEqual(parseCite({ sources: ["skills"], panel: "projects/nope" }), { sources: ["skills"], panel: null });
  assert.deepEqual(parseCite({ sources: ["skills"] }), { sources: ["skills"], panel: null });
});

test("cites without valid sources are rejected", () => {
  for (const input of [{ sources: ["projects/nope"] }, { sources: [] }, { sources: "skills" }, null, "skills"]) {
    assert.equal(parseCite(input), null);
  }
});
