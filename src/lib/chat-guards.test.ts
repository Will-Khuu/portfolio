import test from "node:test";
import assert from "node:assert/strict";
import { validBody, rateLimit } from "./chat-guards.ts";

test("valid body passes", () => {
  assert.equal(validBody({ messages: [{ role: "user", content: "Projects?" }, { role: "assistant", content: "My projects." }, { role: "user", content: "Skills?" }] }), true);
});
test("five user messages rejected", () => {
  assert.equal(validBody({ messages: Array.from({ length: 9 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "hello" })) }), false);
});
test("501 character user content rejected", () => {
  assert.equal(validBody({ messages: [{ role: "user", content: "x".repeat(501) }] }), false);
});
test("wrong role order rejected", () => {
  assert.equal(validBody({ messages: [{ role: "assistant", content: "hello" }] }), false);
  assert.equal(validBody({ messages: [{ role: "user", content: "hello" }, { role: "user", content: "hello" }, { role: "user", content: "hello" }] }), false);
});
test("non-array rejected", () => {
  assert.equal(validBody({ messages: "hello" }), false);
});
test("rolling hourly limit", () => {
  let timestamps: number[] = [];
  const now = 1000;
  for (let i = 0; i < 20; i++) {
    const result = rateLimit(timestamps, now);
    assert.equal(result.allowed, true);
    timestamps = result.timestamps;
  }
  assert.equal(rateLimit(timestamps, now).allowed, false);
  assert.equal(rateLimit(timestamps, now + 3_600_000 - 1).allowed, false);
  assert.equal(rateLimit(timestamps, now + 3_600_000).allowed, true);
});

test("answer modes accept deep and omitted mode, and reject unknown modes", () => {
  const messages = [{ role: "user", content: "Projects?" }];
  assert.equal(validBody({ messages, mode: "deep" }), true);
  assert.equal(validBody({ messages }), true);
  assert.equal(validBody({ messages, mode: "pirate" }), false);
});
