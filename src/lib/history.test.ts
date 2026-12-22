import test from "node:test";
import assert from "node:assert/strict";
import { validBody } from "./chat-guards.ts";
import { buildHistory, stripMarkdown } from "./history.ts";

test("history with a long assistant reply passes validation", () => {
  const messages = buildHistory([
    { role: "user", content: "Projects?" },
    { role: "assistant", content: "x".repeat(6000), sources: [], panel: null },
  ], "Tell me more");
  assert.equal(messages[1].content, "x".repeat(4000));
  assert.equal(validBody({ messages, mode: "default" }), true);
});

test("history with an empty panel reply passes validation", () => {
  const messages = buildHistory([
    { role: "user", content: "Projects?" },
    { role: "assistant", content: "", sources: [], panel: "projects" },
  ], "Tell me more");
  assert.equal(messages[1].content, "(Opened my Projects panel.)");
  assert.equal(validBody({ messages, mode: "default" }), true);
});

test("history with an empty reply without a panel or sources passes validation", () => {
  const messages = buildHistory([
    { role: "user", content: "Projects?" },
    { role: "assistant", content: "", sources: [], panel: null },
  ], "Tell me more");
  assert.equal(messages[1].content, "(No reply.)");
  assert.equal(validBody({ messages, mode: "default" }), true);
});

test("markdown markers are removed while keeping their words", () => {
  assert.equal(stripMarkdown("**BC Hydro** did __this__"), "BC Hydro did this");
});
