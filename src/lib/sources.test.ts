import test from "node:test";
import assert from "node:assert/strict";
import { profile } from "../content/profile.ts";
import { panelLabel, sourceIds } from "../content/sources.ts";

test("source ids contain every project and job without duplicates", () => {
  assert.deepEqual(sourceIds, [
    "about", "skills", "resume", "contact",
    ...profile.projects.map((project) => `projects/${project.slug}`),
    ...profile.experience.map((job) => `experience/${job.slug}`),
  ]);
  assert.equal(new Set(sourceIds).size, sourceIds.length);
});

test("panel labels name a project and the projects overview", () => {
  assert.deepEqual(panelLabel(`projects/${profile.projects[0].slug}`), {
    title: profile.projects[0].name, kind: "Project",
  });
  assert.deepEqual(panelLabel("projects"), { title: "Projects", kind: "Overview" });
});
