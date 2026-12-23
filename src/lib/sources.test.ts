import test from "node:test";
import assert from "node:assert/strict";
import { profile } from "../content/profile.ts";
import { isSourceId, panelLabel, sourceIds } from "../content/sources.ts";

test("source ids contain every project and job without duplicates", () => {
  assert.deepEqual(sourceIds, [
    "about", "skills", "resume", "contact",
    ...profile.projects.map((project) => `projects/${project.slug}`),
    ...profile.experience.map((job) => `experience/${job.slug}`),
  ]);
  assert.equal(new Set(sourceIds).size, sourceIds.length);
});

test("featured sources point at projects or jobs with metrics", () => {
  for (const id of profile.featured) {
    assert.ok(isSourceId(id), `${id} must be a source`);
    const project = profile.projects.find((project) => `projects/${project.slug}` === id);
    const job = profile.experience.find((job) => `experience/${job.slug}` === id);
    assert.ok((project ?? job)?.metrics.length, `${id} needs a metric`);
  }
});

test("panel labels name a project and the projects overview", () => {
  assert.deepEqual(panelLabel(`projects/${profile.projects[0].slug}`), {
    title: profile.projects[0].name, kind: "Project",
  });
  assert.deepEqual(panelLabel("projects"), { title: "Projects", kind: "Overview" });
});
