import test from "node:test";
import assert from "node:assert/strict";
import {
  defaultSelection, estimateBudget, formatPlanningRange, inquiryHref, projectFromQuery,
  PROJECT_TYPES, PROJECTS, PRICING_MODEL, selectionSummary,
} from "../lib/remodel-budget.ts";

test("only currently approved public references are offered for unmodified straightforward selections", () => {
  const hall = estimateBudget(defaultSelection("hall-bath"));
  assert.equal(hall.kind, "range");
  assert.deepEqual(hall.estimate, { low: 30000, high: 45000 });
  const primary = estimateBudget(defaultSelection("primary-bath"));
  assert.equal(primary.kind, "starting-point");
  assert.deepEqual(primary.estimate, { low: 35000, high: null });
  const kitchen = estimateBudget(defaultSelection("kitchen"));
  assert.equal(kitchen.kind, "starting-point");
  assert.deepEqual(kitchen.estimate, { low: 45000, high: null });
  assert.equal(formatPlanningRange(hall.estimate), "$30,000–$45,000");
  assert.equal(formatPlanningRange(primary.estimate), "$35,000+");
  assert.equal(formatPlanningRange(kitchen.estimate), "$45,000+");
});

test("compact rooms don't generate fake proportional savings", () => {
  for (const project of PROJECT_TYPES) {
    assert.deepEqual(estimateBudget({ ...defaultSelection(project), size: "compact" }).estimate, PRICING_MODEL[project].reference);
  }
});

test("uncalibrated add-ons require consultation and a public reference is not presented as their customized estimate", () => {
  for (const project of PROJECT_TYPES) {
    for (const extra of [{ size: "large" }, { layout: "moderate" }, { finish: "premium" }, { complexity: "features" }]) {
      if (project === "kitchen" && extra.finish === "premium") continue;
      const result = estimateBudget({ ...defaultSelection(project), ...extra });
      assert.equal(result.kind, "consultation");
      assert.equal(result.estimate, null);
      assert.deepEqual(result.reference, PRICING_MODEL[project].reference);
      assert.ok(result.reasons.length > 0);
    }
  }
});

test("hall bath size bands reflect actual typical footprint", () => {
  assert.deepEqual(PROJECTS["hall-bath"].sizes, ["Under 40 sq ft", "40–60 sq ft", "Over 60 sq ft"]);
});

test("premium kitchen anchor only applies to typical-size, same-layout full scope without specialty additions", () => {
  const premium = { ...defaultSelection("kitchen"), finish: "premium" };
  const result = estimateBudget(premium);
  assert.equal(result.kind, "starting-point");
  assert.deepEqual(result.estimate, { low: 55000, high: null });
  assert.deepEqual(result.reference, { low: 45000, high: null });
  assert.equal(formatPlanningRange(result.estimate), "$55,000+");
  for (const extra of [{ size: "compact" }, { size: "large" }, { size: "unsure" }, { layout: "moderate" }, { layout: "major" }, { scope: "selective" }, { scope: "unsure" }, { finish: "custom" }, { complexity: "features" }, { complexity: "conditions" }]) {
    assert.equal(estimateBudget({ ...premium, ...extra }).kind, "consultation");
  }
});

test("a calibrated per-factor model can add validated positive dollars without inventing a ceiling", () => {
  const model = structuredClone(PRICING_MODEL);
  model["primary-bath"].finish.premium = { low: 6000, high: 10000 };
  const result = estimateBudget({ ...defaultSelection("primary-bath"), finish: "premium" }, model);
  assert.deepEqual(result.estimate, { low: 41000, high: null });
  model["hall-bath"].layout.moderate = { low: -3000, high: 5000 };
  assert.equal(estimateBudget({ ...defaultSelection("hall-bath"), layout: "moderate" }, model).kind, "consultation");
});

test("optional configured tiers are selected once, and never override hard consultation gates", () => {
  const model = structuredClone(PRICING_MODEL);
  // Synthetic test fixture, not an approved price table.
  model["hall-bath"].standardTier = { low: 39000, high: 51000 };
  model["hall-bath"].complexTier = { low: 53000, high: 71000 };
  model["hall-bath"].finish.premium = { low: 8000, high: 12000 };
  assert.deepEqual(estimateBudget(defaultSelection("hall-bath"), model).estimate, { low: 39000, high: 51000 });
  assert.deepEqual(estimateBudget({ ...defaultSelection("hall-bath"), size: "large", finish: "premium", layout: "moderate", complexity: "features" }, model).estimate, { low: 53000, high: 71000 });
  for (const hard of [{ scope: "selective" }, { scope: "unsure" }, { size: "unsure" }, { layout: "major" }, { finish: "custom" }, { complexity: "conditions" }]) {
    const result = estimateBudget({ ...defaultSelection("hall-bath"), finish: "premium", ...hard }, model);
    assert.equal(result.kind, "consultation");
    assert.equal(result.estimate, null);
  }
});

test("validated project query and explicit contact link carry only service type; no notes or budget values", () => {
  assert.equal(projectFromQuery("kitchen"), "kitchen");
  assert.equal(projectFromQuery(["kitchen", "hall-bath"]), "hall-bath");
  assert.equal(projectFromQuery("unknown"), "hall-bath");
  assert.equal(inquiryHref("primary-bath"), "/contact?service=bathrooms");
  assert.equal(inquiryHref("kitchen"), "/contact?service=kitchens");
  const notes = selectionSummary(defaultSelection("kitchen"));
  assert.match(notes, /Project: Kitchen/);
  assert.match(notes, /120–220 sq ft/);
  assert.doesNotMatch(notes, /\$|quote/);
});
