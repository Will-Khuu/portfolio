import test from "node:test";
import assert from "node:assert/strict";
import { profile } from "../content/profile.ts";
import { modes } from "./chat-guards.ts";
import { systemPrompt } from "./prompt.ts";

test("modes change the prompt while keeping profile and contact facts", () => {
  const prompts = modes.map(systemPrompt);
  assert.equal(new Set(prompts).size, 3);
  for (const prompt of prompts) {
    assert.ok(prompt.includes(JSON.stringify(profile)));
    assert.ok(prompt.includes(profile.email));
  }
  assert.ok(systemPrompt("recruiter").includes("three short sentences"));
  assert.ok(systemPrompt("recruiter").includes("under 60 words"));
  assert.ok(systemPrompt("deep").includes("Deep dive"));
});
