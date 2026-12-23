import test from "node:test";
import assert from "node:assert/strict";
import { profile } from "../content/profile.ts";
import { sourceIds } from "../content/sources.ts";
import { modes } from "./chat-guards.ts";
import { systemPrompt } from "./prompt.ts";

test("modes change the prompt while keeping sources and contact facts", () => {
  const prompts = modes.map(systemPrompt);
  assert.equal(new Set(prompts).size, 3);
  for (const prompt of prompts) {
    for (const id of sourceIds) assert.ok(prompt.includes(id), `${id} must be in every prompt`);
    assert.ok(prompt.includes(profile.email));
  }
  assert.ok(systemPrompt("recruiter").includes("three short sentences"));
  assert.ok(systemPrompt("recruiter").includes("under 60 words"));
  assert.ok(systemPrompt("deep").includes("Deep dive"));
});
