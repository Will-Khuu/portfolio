import test from "node:test";
import assert from "node:assert/strict";
import { profile, work } from "../content/profile.ts";
import { sourceIds } from "../content/sources.ts";

test("work tiles point at sources with the selected metric", () => {
  for (const tile of work.tiles) {
    assert.ok(sourceIds.includes(tile.source), `${tile.source} must be a source`);
    const project = profile.projects.find((project) => `projects/${project.slug}` === tile.source);
    const job = profile.experience.find((job) => `experience/${job.slug}` === tile.source);
    assert.ok((project ?? job)?.metrics[tile.metric], `${tile.source} needs metric ${tile.metric}`);
  }
});

test("work experience metrics point at jobs with the selected metric", () => {
  for (const [slug, index] of Object.entries(work.experienceMetric)) {
    const job = profile.experience.find((job) => job.slug === slug);
    assert.ok(job, `${slug} must be an experience slug`);
    assert.ok(job.metrics[index], `${slug} needs metric ${index}`);
  }
});

test("work skills are present in the profile skill groups", () => {
  const skills = profile.skills.flatMap((group) => group.items);
  for (const skill of work.skills) {
    assert.ok(skills.includes(skill), `${skill} must be a profile skill`);
  }
});
