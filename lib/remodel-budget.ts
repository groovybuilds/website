/** Preliminary planning bands; review against current Groovy Builds estimates before publishing. */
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
type Band = { low: number; high: number };
type RateTable = {
  reference: PlanningRange;
  sizes: Record<"compact" | "typical" | "large", Band>;
  layout: Band;
  premium: Band;
  custom: Band;
  specialty: Band;
};
const band = (low: number, high: number): Band => ({ low: low * 1000, high: high * 1000 });
export const PRICING_MODEL: Record<ProjectType, RateTable> = {
  "hall-bath": {
    reference: band(30,45), sizes: {compact:band(30,40),typical:band(30,45),large:band(35,55)},
    layout:band(4,8),premium:band(5,10),custom:band(10,20),specialty:band(3,6),
  },
  "primary-bath": {
    reference:{low:35000,high:null},sizes:{compact:band(35,45),typical:band(35,50),large:band(45,65)},
    layout:band(6,12),premium:band(8,15),custom:band(15,30),specialty:band(5,10),
  },
  kitchen:{
    reference:{low:45000,high:null},sizes:{compact:band(45,55),typical:band(45,65),large:band(55,80)},
    layout:band(8,15),premium:band(10,15),custom:band(25,40),specialty:band(6,12),
  },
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
  kind: "range" | "consultation";
  reference: PlanningRange;
  estimate: Band | null;
  breakdown: readonly {label: string; amount: Band}[];
  reasons: readonly string[];
};
export const choiceLabels = {
  size: { compact: "Compact", typical: "Typical size", large: "Large", unsure: "Not sure" },
  layout: { same: "Keep the current layout", moderate: "Reconfigure some elements", major: "Major changes or not sure" },
  scope: { full: "Complete remodel", selective: "Selective update", unsure: "Still exploring" },
  finish: { quality: "High-quality finishes", premium: "Premium finishes", custom: "Highly custom" },
  complexity: { none: "None identified", features: "Additional specialty features", conditions: "Unknown existing conditions" },
} as const;


export function estimateBudget(selection: Selection): BudgetResult {
  const pricing = PRICING_MODEL[selection.project];
  const reference = pricing.reference;
  const reasons: string[] = [];
  if (selection.scope !== "full") reasons.push("This calculator is for complete renovations; selective work needs a separate scope.");
  if (selection.size === "unsure") reasons.push("Confirm room dimensions to calculate its starting range.");
  if (selection.layout === "major") reasons.push("Structural changes, expansions and major service relocation need a site-specific design and estimate.");
  if (selection.complexity === "conditions") reasons.push("Concealed damage, structural issues or outdated systems must be assessed separately.");
  const breakdown: {label: string; amount: Band}[] = [];
  if (selection.size !== "unsure") breakdown.push({label: "Complete remodel · " + choiceLabels.size[selection.size], amount: pricing.sizes[selection.size]});
  if (selection.layout === "moderate") breakdown.push({label: "Nonstructural layout changes", amount: pricing.layout});
  if (selection.finish === "premium") breakdown.push({label: "Premium finishes", amount: pricing.premium});
  if (selection.finish === "custom") breakdown.push({label: "Custom finish allowance", amount: pricing.custom});
  if (selection.complexity === "features") breakdown.push({label: "Additional feature allowance", amount: pricing.specialty});
  if (reasons.length) return {kind:"consultation",reference,estimate:null,breakdown:[],reasons};
  const estimate = breakdown.reduce((sum, item) => ({
    low: sum.low + item.amount.low, high: sum.high + item.amount.high
  }), {low:0,high:0});
  return {kind:"range", reference,estimate,breakdown,reasons};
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
