/**
 * Budget planning only, not a quote or cost-per-square-foot schedule.
 * Reference amounts are Groovy Builds' approved public ranges.
 * An uncalibrated option is deliberately null: it cannot produce an invented price.
 * A bespoke/structural/uncertain scope always requires consultation.
 */
export type ProjectType = "hall-bath" | "primary-bath" | "kitchen";
export type SizeBand = "compact" | "typical" | "large" | "unsure";
export type Layout = "same" | "moderate" | "major";
export type Scope = "full" | "selective" | "unsure";
export type Finish = "quality" | "premium" | "custom";
export type Complexity = "none" | "features" | "conditions";

export type Selection = {
  project: ProjectType;
  size: SizeBand;
  layout: Layout;
  scope: Scope;
  finish: Finish;
  complexity: Complexity;
};

export type PlanningRange = { low: number; high: number | null };
type Adjustment = { low: number; high: number };
type Factor<T extends string> = Record<T, Adjustment | null>;
export type ProjectPricing = {
  reference: PlanningRange;
  /** Optional broader planning ranges, only populate after Kyle approves them. */
  standardTier?: PlanningRange;
  complexTier?: PlanningRange;
  /** Specific anchor for a typical-size, same-layout premium full remodel without specialty features. */
  typicalPremiumAnchor?: PlanningRange;
  size: Factor<"compact" | "typical" | "large">;
  layout: Factor<"same" | "moderate">;
  finish: Factor<"quality" | "premium">;
  complexity: Factor<"none" | "features">;
};
export type PricingModel = Record<ProjectType, ProjectPricing>;

const unchanged = { low: 0, high: 0 } as const;
const referenceFactors = {
  size: { compact: unchanged, typical: unchanged, large: null },
  layout: { same: unchanged, moderate: null },
  finish: { quality: unchanged, premium: null },
  complexity: { none: unchanged, features: null },
} as const;

export const PRICING_MODEL: PricingModel = {
  "hall-bath": { reference: { low: 30000, high: 45000 }, ...referenceFactors },
  "primary-bath": { reference: { low: 35000, high: null }, ...referenceFactors },
  kitchen: { reference: { low: 45000, high: null }, ...referenceFactors, typicalPremiumAnchor: { low: 55000, high: null } },
};

export const PROJECTS: Record<ProjectType, { label: string; detail: string; service: "bathrooms" | "kitchens"; path: string; sizes: [string, string, string] }> = {
  "hall-bath": {
    label: "Hall bathroom",
    detail: "Shared, guest or secondary bath",
    service: "bathrooms",
    path: "/services/bathroom-renovation",
    sizes: ["Under 40 sq ft", "40–60 sq ft", "Over 60 sq ft"],
  },
  "primary-bath": {
    label: "Primary bathroom",
    detail: "Suite or larger main bath",
    service: "bathrooms",
    path: "/services/bathroom-renovation",
    sizes: ["Under 80 sq ft", "80–130 sq ft", "Over 130 sq ft"],
  },
  kitchen: {
    label: "Kitchen",
    detail: "A complete kitchen remodel",
    service: "kitchens",
    path: "/services/kitchen-renovation",
    sizes: ["Under 120 sq ft", "120–220 sq ft", "Over 220 sq ft"],
  },
};

export const PROJECT_TYPES = Object.keys(PROJECTS) as ProjectType[];

export function projectFromQuery(value: string | string[] | undefined): ProjectType {
  return typeof value === "string" && PROJECT_TYPES.includes(value as ProjectType)
    ? value as ProjectType
    : "hall-bath";
}

export function defaultSelection(project: ProjectType = "hall-bath"): Selection {
  return { project, size: "typical", layout: "same", scope: "full", finish: "quality", complexity: "none" };
}

export type BudgetResult = {
  kind: "range" | "starting-point" | "consultation";
  reference: PlanningRange;
  estimate: PlanningRange | null;
  reasons: readonly string[];
};

export const choiceLabels = {
  size: { compact: "Compact", typical: "Typical size", large: "Large", unsure: "Not sure" },
  layout: { same: "Keep the current layout", moderate: "Reconfigure some elements", major: "Major changes or not sure" },
  scope: { full: "Complete remodel", selective: "Selective update", unsure: "Still exploring" },
  finish: { quality: "High-quality finishes", premium: "Premium finishes", custom: "Highly custom" },
  complexity: { none: "None identified", features: "Additional specialty features", conditions: "Unknown existing conditions" },
} as const;

function validRange(range: PlanningRange) {
  return Number.isFinite(range.low) && range.low > 0 &&
    (range.high === null || (Number.isFinite(range.high) && range.high >= range.low));
}

function addRule(adjustment: Adjustment | null | undefined, reason: string, reasons: string[], adjustments: Adjustment[]) {
  if (!adjustment || !Number.isFinite(adjustment.low) || !Number.isFinite(adjustment.high) ||
      adjustment.low < 0 || adjustment.high < adjustment.low) {
    reasons.push(reason);
  } else {
    adjustments.push(adjustment);
  }
}

export function estimateBudget(selection: Selection, model: PricingModel = PRICING_MODEL): BudgetResult {
  const pricing = model[selection.project];
  if (!pricing || !validRange(pricing.reference)) {
    throw new Error("Invalid or missing project pricing reference");
  }
  const reference = { ...pricing.reference };
  const reasons: string[] = [];
  const adjustments: Adjustment[] = [];

  // Hard consultation gates always beat optional numeric pricing tiers.
  if (selection.scope !== "full") reasons.push("Selective or still-undefined work needs a defined scope before we can estimate it.");
  if (selection.size === "unsure") reasons.push("We'll need to confirm the room's dimensions.");
  if (selection.layout === "major") reasons.push("Structural, major plumbing or otherwise uncertain layout changes need a site-specific design and scope.");
  if (selection.finish === "custom") reasons.push("Bespoke cabinetry, specialty materials or custom fabrication need project-specific selections and pricing.");
  if (selection.complexity === "conditions") reasons.push("Unknown conditions such as moisture damage, structural issues or outdated systems must be evaluated before pricing.");
  if (reasons.length) return { kind: "consultation", reference, estimate: null, reasons };

  // This is a narrowly calibrated starting point, not a universal premium surcharge.
  if (selection.size === "typical" && selection.layout === "same" &&
      selection.finish === "premium" && selection.complexity === "none" &&
      pricing.typicalPremiumAnchor && validRange(pricing.typicalPremiumAnchor)) {
    const estimate = { ...pricing.typicalPremiumAnchor };
    return { kind: estimate.high === null ? "starting-point" : "range", reference, estimate, reasons };
  }

  // A confirmed complex tier is used once, never compounded with size/finish/layout surcharges.
  const isComplex = selection.size === "large" || selection.layout === "moderate" ||
    selection.finish === "premium" || selection.complexity === "features";
  const tier = isComplex ? pricing.complexTier : pricing.standardTier;
  if (tier) {
    if (!validRange(tier)) return { kind: "consultation", reference, estimate: null, reasons: ["This project needs an individual planning estimate."] };
    const estimate = { low: Math.floor(tier.low / 1000) * 1000, high: tier.high === null ? null : Math.ceil(tier.high / 1000) * 1000 };
    return { kind: tier.high === null ? "starting-point" : "range", reference, estimate, reasons };
  }

  // Without a confirmed complex tier, only explicitly calibrated additive amounts may be applied.
  if (selection.size !== "unsure") addRule(pricing.size[selection.size], "Larger rooms need a closer review of quantities and the layout.", reasons, adjustments);
  if (selection.layout !== "major") addRule(pricing.layout[selection.layout], "Reconfigured fixtures or cabinetry need a closer review of layout and trade work.", reasons, adjustments);
  if (selection.finish !== "custom") addRule(pricing.finish[selection.finish], "Premium selections can vary considerably in price and installation requirements.", reasons, adjustments);
  if (selection.complexity !== "conditions") addRule(pricing.complexity[selection.complexity], "Specialty features need a defined scope before their cost can be estimated.", reasons, adjustments);
  if (reasons.length) return { kind: "consultation", reference, estimate: null, reasons };

  const base = pricing.standardTier && validRange(pricing.standardTier) ? pricing.standardTier : reference;
  const low = base.low + adjustments.reduce((sum, item) => sum + item.low, 0);
  const high = base.high === null ? null : base.high + adjustments.reduce((sum, item) => sum + item.high, 0);
  // Broad planning results, never a dollar-exact quote.
  const estimate = { low: Math.floor(low / 1000) * 1000, high: high === null ? null : Math.ceil(high / 1000) * 1000 };
  return { kind: high === null ? "starting-point" : "range", reference, estimate, reasons };
}

export function formatPlanningRange(range: PlanningRange): string {
  const dollars = (value: number) => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: 0,
  }).format(value);
  return range.high === null ? `${dollars(range.low)}+` : `${dollars(range.low)}–${dollars(range.high)}`;
}

/** Only room type is passed to the contact page, after an intentional click. */
export function inquiryHref(project: ProjectType): string {
  return `/contact?service=${PROJECTS[project].service}`;
}

export function selectionSummary(selection: Selection): string {
  const { project, size, layout, scope, finish, complexity } = selection;
  const sizeText = size === "unsure" ? "Not sure" : PROJECTS[project].sizes[["compact", "typical", "large"].indexOf(size)];
  return [
    "Remodel planning notes",
    `Project: ${PROJECTS[project].label}`,
    `Room size: ${sizeText}`,
    `Scope: ${choiceLabels.scope[scope]}`,
    `Layout: ${choiceLabels.layout[layout]}`,
    `Finishes: ${choiceLabels.finish[finish]}`,
    `Additional considerations: ${choiceLabels.complexity[complexity]}`,
  ].join("\n");
}
