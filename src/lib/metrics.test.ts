import test from "node:test";
import assert from "node:assert/strict";
import { profile } from "../content/profile.ts";
import { numbersIn, unbackedMetrics } from "./metrics.ts";

test("real profile metrics are backed by their bullets", () => {
  assert.deepEqual(unbackedMetrics(profile), []);
});

test("a planted project metric is caught", () => {
  const planted = structuredClone(profile);
  planted.projects[0].metrics.push({ value: "+42%", label: "fake lift" });
  const result = unbackedMetrics(planted);
  assert.deepEqual(result, ['yelp-recommender: 42 in "+42% fake lift"']);
});

test("numbers in metric labels are checked against the same experience", () => {
  const planted = structuredClone(profile);
  planted.experience[0].metrics.push({ value: "2x", label: "faster on 77 runs" });
  assert.deepEqual(unbackedMetrics(planted), [
    'bc-hydro-test: 2 in "2x faster on 77 runs"',
    'bc-hydro-test: 77 in "2x faster on 77 runs"',
  ]);
});

test("numbersIn preserves decimal and comma tokens", () => {
  assert.deepEqual(numbersIn("NDCG@10 0.0354 vs $20,000 p99 60→80%"), [
    "10", "0.0354", "20,000", "99", "60", "80",
  ]);
});

test("every item has metrics and every project has a pipeline", () => {
  for (const item of [...profile.experience, ...profile.projects]) {
    assert.ok(item.metrics.length > 0, `${item.slug} needs a metric`);
  }
  for (const project of profile.projects) {
    assert.ok(project.pipeline.length >= 2, `${project.slug} needs at least two pipeline steps`);
  }
});
