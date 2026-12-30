import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { getServiceProject, getUngroupedPhotos, projectHref, projectTitle, SERVICE_PORTFOLIOS } from "../lib/service-portfolio.ts";

test("project paths are unique and include an actual finished photo as cover", () => {
  const paths = new Set();
  for (const service of SERVICE_PORTFOLIOS) {
    for (const project of service.projects ?? []) {
      const href = projectHref(service.slug, project.slug);
      assert(!paths.has(href), href);
      paths.add(href);
      assert(project.photos.length >= 2 || project.comparisons?.length, href);
      assert(project.photos[0]);
      assert.notEqual(project.photos[0].kind, "render", href);
      assert.notEqual(project.photos[0].phase, "pre-demo", href);
      assert.notEqual(project.photos[0].phase, "during-construction", href);
      assert(!/^\d+\s/.test(project.title), href + ": use a street name, not a full address");
      assert.equal(projectTitle(project), project.location ? project.title + " | " + project.location : project.title);
      assert.equal(getServiceProject(service.slug, project.slug)?.project, project);
    }
  }
});

test("portfolio files exist and render/finish pairs and before phases are explicit", () => {
  for (const service of SERVICE_PORTFOLIOS) {
    for (const project of service.projects ?? []) {
      const pairs = project.comparisons ?? [];
      const before = project.beforePhotos ?? [];
      for (const { render, finished } of pairs) {
        assert.equal(render.kind, "render");
        assert.notEqual(finished.kind, "render");
        assert.notEqual(render.src, finished.src);
      }
      for (const photo of before) assert(["pre-demo", "during-construction"].includes(photo.phase));
      const all = [...project.photos, ...before, ...pairs.flatMap(({ render, finished }) => [render, finished])];
      for (const photo of all) {
        assert(photo.alt.length > 0);
        assert(photo.caption?.length > 0);
        assert(photo.width > 0 && photo.height > 0);
        assert(existsSync(resolve("public", "." + photo.src)), photo.src);
      }
      const remaining = getUngroupedPhotos(service);
      assert(!remaining.some((item) => all.some((photo) => photo.src === item.src)));
    }
  }
});
