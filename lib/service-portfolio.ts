/** Public, verified Groovy Builds portfolio. Keep photos local and use descriptive alt text.
 * Add new photos to public/portfolio/service/, and add an entry to the matching gallery.
 * Only use images Groovy Builds is authorized to publish. Identify renders explicitly.
 */
export type PortfolioPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  kind?: "render" | "photo";
};

export type ServicePortfolio = {
  key: string;
  slug: string;
  label: string;
  title: string;
  description: string;
  headline: string;
  intro: string;
  scope: readonly { title: string; body: string }[];
  gallery: readonly PortfolioPhoto[];
};

const photo = (file: string, width: number, height: number, alt: string, caption: string, kind: PortfolioPhoto["kind"] = "photo"): PortfolioPhoto => ({
  src: `/portfolio/service/${file.endsWith(".jpg") ? file : `${file}.webp`}`, width, height, alt, caption, kind,
});

// Published Groovy Builds Instagram projects, sourced from authorized account downloads.
// East Nashville primary bathroom: completed photo + corresponding preconstruction render.
const eastBathVanity = photo("east-nashville-bath-finished-vanity", 1440, 1440, "Completed bathroom double vanity, arched mirrors, blue hexagonal floor tile, and brick chimney detail", "Completed Groovy Builds primary bathroom renovation in East Nashville — vanity and finish palette");
const eastBathShower = photo("east-nashville-bath-finished-shower", 1440, 1440, "Completed glass shower with patterned wall tile, sloping ceiling, blue hexagonal floor and white cabinet", "Completed East Nashville primary bathroom — custom shower, storage and blue hexagonal tile");
const eastBathInterior = photo("east-nashville-bath-shower-interior", 1440, 1440, "Tiled walk-in shower with a window and angled ceiling", "Completed East Nashville primary bathroom — shower tile and sloped ceiling detail");
const eastBathNiche = photo("east-nashville-bath-tile-niche", 1440, 1440, "Veined elongated hexagonal tile surrounding a metal-trimmed built-in shower niche", "Completed East Nashville primary bathroom — precisely laid tile and niche");
const eastVanityRender = photo("east-nashville-bath-vanity-render", 1194, 1194, "3D rendering of a proposed double vanity with arched mirrors, wood cabinetry, blue flooring and brick chimney detail", "Preconstruction 3D rendering (not a finished photograph) — East Nashville primary bathroom vanity", "render");
const eastShowerRender = photo("east-nashville-bath-shower-render", 1194, 1194, "3D rendering of proposed shower tile, blue floor and white cabinet", "Preconstruction 3D rendering (not a finished photograph) — East Nashville primary bathroom shower", "render");

// Sylvan Park: GB performed specialty tile work for Reformer Design Build.
const sylvanKitchen = photo("sylvan-park-kitchen-backsplash", 699, 699, "Navy range hood and blue cabinets with gray tile backsplash around windows", "Sylvan Park kitchen backsplash tile by Groovy Builds for Reformer Design Build");
const sylvanPattern = photo("sylvan-park-patterned-backsplash", 726, 726, "Gray and white patterned backsplash against dark cabinets and stone countertop", "Sylvan Park kitchen accent backsplash tile by Groovy Builds for Reformer Design Build");
const sylvanPatio = photo("sylvan-park-covered-patio-slate", 1440, 1440, "Covered patio interior with dark slate wall tile, a wood ceiling, pale floor and stone fireplace", "Covered patio slate tile work by Groovy Builds for Reformer Design Build — Sylvan Park");

const timberFrameWide = photo("mt-juliet-timber-frame-shower", 1440, 1440, "Primary shower with multi-format tile, tiled half wall, niche and wood timber-frame interior", "Mt. Juliet custom timber-frame home — primary shower tile installation by Groovy Builds, not whole-home construction");
const timberFrameNiche = photo("mt-juliet-timber-frame-tile-niche", 1440, 1440, "Close view of angled tile layout, recessed niche and metallic mosaic in timber-frame primary shower", "Mt. Juliet timber-frame home — Groovy Builds specialty shower tile detail, not whole-home construction");
const windowBench = photo("east-nashville-window-bench", 1080, 1080, "Wide double window above a custom built-in white bench with drawers", "East Nashville — wide replacement window and custom built-in window bench by Groovy Builds");

// Original finished Cooper Lane project photography (Groovy Builds).
const cooperKitchenPhotos: readonly PortfolioPhoto[] = [
  photo("cooper-kitchen-overview.jpg", 1600, 1200, "Finished kitchen with warm wood cabinets, deep green lower cabinets and tile backsplash, dark countertops and pale floor tile", "Cooper Lane kitchen renovation by Groovy Builds — warm wood cabinetry, green finishes and large-format floor tile"),
  photo("cooper-kitchen-pantry-sink.jpg", 1600, 1200, "Full-height wood pantry with drawers, green base cabinets, brass faucet and green pendant over the sink", "Cooper Lane kitchen — pantry storage, sink and window details"),
  photo("cooper-kitchen-range-wall.jpg", 1143, 1440, "Kitchen range wall with wood upper cabinets, dark green square tile backsplash, brass cabinet hardware and green lower cabinets", "Cooper Lane kitchen — range wall and coordinated finishes"),
  photo("cooper-kitchen-dining-arch.jpg", 1600, 1200, "Dining room with warm wood flooring and a wide arched opening into the renovated kitchen", "Cooper Lane kitchen — the arched opening connects the kitchen and dining room"),
];

const bathPhotos: readonly PortfolioPhoto[] = [
  eastBathVanity,
  eastBathShower,
  eastBathNiche,
  eastBathInterior,
  photo("charcoal-tile-shower", 1164, 1500, "Glass shower with charcoal wall tile, recessed niche and dark fixtures", "Dark tile, frameless glass and a sculpted niche"),
  photo("terracotta-bathroom", 1135, 1500, "Terracotta wall tile, a wood vanity and small white hexagonal floor tile", "Warm tile and wood tones"),
  photo("green-tile-niche", 1030, 1500, "Recessed shower niche set within narrow vertical green tile", "The details: precisely aligned tile and niche"),
  photo("checkerboard-bathroom", 512, 768, "White freestanding bathtub beside a black-and-white checkerboard floor", "Classic checkerboard and a freestanding tub"),
  photo("stone-tile-shower", 1169, 1500, "Stone-look tiled shower with pebble floor and built-in niches", "Custom tile and integrated storage"),
  timberFrameWide,
];

export const SERVICE_PORTFOLIOS: readonly ServicePortfolio[] = [
  {
    key: "bathrooms", slug: "bathroom-renovation", label: "Bathrooms",
    title: "Bathroom Remodeling & Custom Tile Showers in Nashville, TN",
    description: "Explore Groovy Builds bathroom renovations in Nashville, from custom tiled showers to complete bathroom remodels, thoughtful layouts and tailored finishes.",
    headline: "A bathroom built around the way you live.",
    intro: "A great bathroom feels effortless, but getting there takes careful planning. From a custom tiled shower to a complete renovation, we work through the layout, finishes and construction details so the finished room feels intentional and holds up to daily use.",
    scope: [
      { title: "Layout & function", body: "Make the most of the room, with attention to circulation, storage, lighting, plumbing and the way each fixture is used." },
      { title: "Custom tile & showers", body: "Plan tile layouts, shower niches, benches, waterproofing and glass so the details work together, inside and out." },
      { title: "Finish selections", body: "Coordinate tile, cabinetry, countertops, fixtures and lighting into a cohesive design before construction." },
    ], gallery: bathPhotos,
  },
  {
    key: "kitchens", slug: "kitchen-renovation", label: "Kitchens",
    title: "Kitchen Remodeling & Design in Nashville, TN",
    description: "Plan a custom kitchen remodel with Groovy Builds in Nashville, Franklin and surrounding communities: space planning, cabinetry, tile, surfaces and construction.",
    headline: "A kitchen that works as beautifully as it looks.",
    intro: "The kitchen is where everyday routines and good company come together. Our design-build approach starts with understanding how you cook, gather and use every part of the space, then works toward a layout and finish palette that fit the home.",
    scope: [
      { title: "Layout & preconstruction", body: "Explore workflow, clearances, islands, storage, appliance locations and any proposed structural changes before locking in the scope." },
      { title: "Cabinetry & surfaces", body: "Coordinate cabinetry, hardware, countertops, backsplashes and flooring for a design that feels like one complete space." },
      { title: "Construction coordination", body: "Bring the design and trades together with a well-organized construction plan, material selections and project communication." },
    ], gallery: cooperKitchenPhotos,
  },
  {
    key: "additions", slug: "home-additions", label: "Additions",
    title: "Home Additions & ADU Planning in Nashville, TN",
    description: "Explore thoughtfully planned home additions, expanded living spaces and accessory dwelling unit projects with Groovy Builds in Middle Tennessee.",
    headline: "More room, designed to belong.",
    intro: "Whether you need a larger living area, a new suite or a detached accessory dwelling space, the best addition feels like it belongs to the rest of the property. We help work through the existing home, design direction and construction requirements before building.",
    scope: [
      { title: "Existing home & site", body: "Review the layout, property access, structural connections and the physical constraints that shape a feasible addition." },
      { title: "Design & approvals", body: "Coordinate the planning and design considerations, including engineering, permits and inspections where required." },
      { title: "Integrated construction", body: "Plan structural work, exterior connections, utilities and interior finishes as one coordinated project." },
    ], gallery: [],
  },
  {
    key: "ground-up", slug: "custom-home-construction", label: "Ground Up Construction",
    title: "Ground-Up Residential Construction in Nashville, TN",
    description: "Discuss ground-up residential construction with Groovy Builds in Middle Tennessee. Review site, design, budget, project fit and construction planning.",
    headline: "Built once. Built thoughtfully.",
    intro: "A ground-up project starts long before the first day on the site. We take an intentional approach to scope, drawings, selections and the practical decisions that make a residential building project possible. Each project is evaluated for fit, feasibility and applicable requirements.",
    scope: [
      { title: "Feasibility & scope", body: "Begin with the site, project goals, drawings, anticipated investment and the conditions that influence what can be built." },
      { title: "Preconstruction planning", body: "Coordinate design development, trade scopes, engineering and permit requirements before moving into construction." },
      { title: "Construction details", body: "Approach the building envelope, structure, systems and finishes as parts of a whole, with careful sequencing and communication." },
    ], gallery: [timberFrameWide, timberFrameNiche],
  },
  {
    key: "renders", slug: "3d-renders-and-design", label: "3D Renders + Design",
    title: "3D Renderings & Residential Design Planning in Nashville, TN",
    description: "Visualize your Nashville remodel or addition with Groovy Builds true-to-scale space planning, material direction and 3D design renderings.",
    headline: "See it clearly before you build it.",
    intro: "A beautiful rendering is only useful if the design can work in the actual space. Our process uses real dimensions, layout planning and finish direction to help you make informed decisions before construction, whether you’re remodeling a single room or planning something larger.",
    scope: [
      { title: "Measured space planning", body: "Start with the dimensions and existing conditions so layout options are grounded in the space, not an idealized room." },
      { title: "Materials & visual direction", body: "Explore cabinetry, fixtures, lighting and finishes in a way that helps communicate the intended design." },
      { title: "Visualize decisions", body: "Use 3D renderings to compare ideas, communicate scope and refine details before construction begins. Renderings are design visuals, not finished-project photographs." },
    ], gallery: [eastVanityRender, eastBathVanity, eastShowerRender, eastBathShower],
  },
  {
    key: "tile", slug: "other-services", label: "Tile & Other Services",
    title: "Custom Tile Installation & Residential Remodeling in Nashville, TN",
    description: "Discover Groovy Builds custom tile work, showers, backsplashes and residential remodeling services in Nashville and the surrounding area.",
    headline: "Craftsmanship in every detail.",
    intro: "Thoughtful remodeling often comes down to the smallest decisions: a tile alignment, a clean transition or a detail that makes the finished space feel complete. We offer custom tile work and residential remodeling across a range of scopes, with an emphasis on careful preparation and precision.",
    scope: [
      { title: "Specialty tile work", body: "Discuss shower tile, floor tile, backsplashes, natural stone and specialty layouts that need careful preparation and planning." },
      { title: "Interior improvements", body: "Explore residential remodel scopes such as cabinetry, trim, millwork and coordinated finish updates." },
      { title: "Project fit", body: "Send details, inspiration and the location through our project form so we can discuss the right approach for your scope." },
    ], gallery: [eastBathNiche, sylvanPatio, sylvanKitchen, sylvanPattern, windowBench, timberFrameNiche, ...bathPhotos.filter((item) => item.src.includes("green-tile-niche") || item.src.includes("stone-tile-shower"))],
  },
];

export function getServiceBySlug(slug: string) {
  return SERVICE_PORTFOLIOS.find((service) => service.slug === slug);
}

export function serviceHref(key: string) {
  const service = SERVICE_PORTFOLIOS.find((item) => item.key === key);
  return service ? `/services/${service.slug}` : `/contact?service=${encodeURIComponent(key)}`;
}
