/** Public, verified Groovy Builds portfolio. Keep photos local and use descriptive alt text.
 * Add authorized new photos to public/portfolio/service/, then group only verified matching project images.
 * List the cover first. Renders must be paired with actual photos of the same project when possible.
 * Only use images Groovy Builds is authorized to publish. Identify renders explicitly.
 */
export type PortfolioPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  kind?: "render" | "photo";
  phase?: "pre-demo" | "during-construction" | "post-construction" | "design-render";
};

export type PortfolioProject = {
  slug: string;
  title: string;
  /** Omit if the location is not confirmed. */
  location?: string;
  description: string;
  /** Brief attribution/scope to show on the card as well as the project page. */
  scopeNote?: string;
  /** Cover photo first; a project's images must be verified as the same work. */
  photos: readonly PortfolioPhoto[];
  /** Explicit matching views; never infer a pairing from similar styling. */
  comparisons?: readonly { render: PortfolioPhoto; finished: PortfolioPhoto }[];
  /** Pre-demo or in-progress photos, identified clearly and kept out of covers. */
  beforePhotos?: readonly PortfolioPhoto[];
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
  projects?: readonly PortfolioProject[];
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

const eastBathWindow = photo("east-nashville-bath-shower-window",1440,1440,"Shower fixture beside a natural-light window within textured stone-look shower tile","Window, shower fixture and detailed tile layout.");
const eastBathBeforeVanity = {...photo("east-nashville-bath-pre-demo-vanity",790,710,"Original twin freestanding vanity cabinets and tiled floor","Original paired vanities before the renovation."),phase:"pre-demo" as const};
const eastBathBeforeTub = {...photo("east-nashville-bath-pre-demo-tub",1440,1440,"Original bathtub and shower curtain beneath the sloping ceiling","The original bathtub and shower layout."),phase:"pre-demo" as const};
const eastBathBeforeToilet = {...photo("east-nashville-bath-pre-demo-toilet",1440,1440,"Original toilet area and bathroom door beneath a sloping ceiling","Original toilet area and existing roofline."),phase:"pre-demo" as const};

const eastBathProject: PortfolioProject = {
  slug: "east-nashville-primary-bath",
  title: "Primary Bathroom",
  location: "East Nashville",
  description: "A primary bathroom renovation with a double vanity, distinctive blue hexagonal floor tile, a glass shower and custom storage under a sloping ceiling.",
  photos: [eastBathVanity, eastBathShower, eastBathNiche, eastBathInterior, eastBathWindow],
  beforePhotos: [eastBathBeforeVanity, eastBathBeforeTub, eastBathBeforeToilet],
};

const cooperKitchenProject: PortfolioProject = {
  slug: "cooper-lane",
  title: "Cooper Lane",
  location: "Nashville",
  description: "A kitchen renovation with warm wood cabinetry, deep green finishes, integrated pantry storage and an arched opening into the dining room.",
  photos: cooperKitchenPhotos,
};

const eastBathDesignProject: PortfolioProject = {
  ...eastBathProject,
  description: "A look at the design renderings alongside the finished primary bathroom: arched mirrors, warm wood, blue hexagonal floor tile and a custom shower.",
  photos: [eastBathVanity, eastVanityRender, eastShowerRender, eastBathShower, eastBathNiche, eastBathInterior, eastBathWindow],
  comparisons: [
    {render: eastVanityRender, finished: eastBathVanity},
    {render: eastShowerRender, finished: eastBathShower},
  ],
};

// No full-home claim: these are photographs of the tile work, not the home's construction.
const timberFrameTileProject: PortfolioProject = {
  slug: "timber-frame-shower",
  title: "Timber-Frame Shower",
  location: "Mt. Juliet",
  description: "Specialty primary-shower tile installation by Groovy Builds within a custom timber-frame home. Groovy Builds did not build the entire home.",
  scopeNote: "Specialty tile installation",
  photos: [timberFrameWide, timberFrameNiche],
};

// Published November 21, 2023, carousel: matching completed photos, design views and pre-demo.
const ribbonBathOverview = photo("ribbon-bath-overview", 1440, 1440, "Finished bathroom with maple ribbon tile walls, window, bathtub, wood vanity and small blue penny-round floor tile", "Maple ribbon tile, a bright window and a blue penny-round floor anchor the finished bathroom.");
const ribbonBathVanity = photo("ribbon-bath-vanity", 1440, 1440, "Wood custom vanity with vessel sink, floating shelves, blue penny-round tile and wood-look wall tile", "Custom vanity, vessel sink and floating shelving.");
const ribbonBathNiche = photo("ribbon-bath-niche", 1440, 1440, "Recessed blue penny-tile niche inset into vertical wood-look tile above bathtub", "Precisely mitered niche detail in the tiled tub surround.");
const ribbonBathLaundry = photo("ribbon-bath-laundry-doors", 1440, 1440, "Wood laundry closet doors across from the tiled bathroom", "Wood doors conceal the laundry closet within the bathroom.");
const ribbonBathLaundryShelves = photo("ribbon-bath-laundry-shelves", 1440, 1440, "Completed laundry closet with wood-look tiled shelving above washer and dryer", "Finished floating shelving above the laundry appliances.");
const ribbonBathVanityRender = photo("ribbon-bath-vanity-render", 1440, 1440, "3D design drawing showing planned custom vanity, floating shelves and penny tile floor", "Design study for the custom vanity, vessel sink and shelves.", "render");
const ribbonBathTubRender = photo("ribbon-bath-tub-render", 1440, 1440, "3D design drawing showing bathtub, tiled wall and adjacent laundry closet", "Design study for the tub, niche and adjacent laundry closet.", "render");
const ribbonBathBeforeLaundry = {...photo("ribbon-bath-pre-demo-laundry", 1440, 1440, "Original laundry closet with wire shelving and bifold doors", "Original laundry closet with wire shelving and folding doors."), phase: "pre-demo" as const};
const ribbonBathBeforeMain = {...photo("ribbon-bath-pre-demo-bath", 1020, 1440, "Original bathroom vanity, tub shower partition and painted walls", "Original tub and vanity arrangement before renovation."), phase: "pre-demo" as const};
const ribbonBathProject: PortfolioProject = {
  slug: "ribbon-tile-bathroom",
  title: "Ribbon Tile Bathroom",
  location: "East Nashville",
  description: "This bathroom and laundry closet renovation brings together maple ribbon tile, blue penny-round tile, a custom wood vanity, integrated niches and floating shelves.",
  photos: [ribbonBathOverview, ribbonBathVanity, ribbonBathNiche, ribbonBathLaundry, ribbonBathLaundryShelves],
  beforePhotos: [ribbonBathBeforeMain, ribbonBathBeforeLaundry],
};
const ribbonBathDesignProject: PortfolioProject = {
  ...ribbonBathProject,
  description: "Original design renderings and finished photographs show how the custom vanity, wood-look tile, penny-round flooring, tub surround and laundry closet came together.",
  photos: [ribbonBathOverview, ribbonBathNiche, ribbonBathLaundry, ribbonBathLaundryShelves],
  comparisons: [
    {render: ribbonBathVanityRender, finished: ribbonBathVanity},
    {render: ribbonBathTubRender, finished: ribbonBathOverview},
  ],
};

// Published September 3, 2024, Groovy Builds carousel: basement bathroom + laundry.
const basementBathOverview = photo("basement-bath-overview", 1440, 1440, "Completed basement bathroom with midcentury wood double vanity, mirror, blue tiled walls and custom curbless shower", "Finished vanity and shower, with blue tile and a hexagonal mosaic floor.");
const basementBathShower = photo("basement-bath-shower", 1440, 1440, "Curbless walk-in shower with vertical blue tile, glass screen, dark shower fittings and long bench", "5 × 5-foot curbless shower with a full-length bench and niche.");
const basementBathBench = photo("basement-bath-bench", 1440, 1440, "Long blue tiled shower bench beside hand shower", "Full-length tiled bench and shower fixtures.");
const basementBathNiche = photo("basement-bath-niche", 1440, 1440, "Long recessed tiled storage niche in a blue walk-in shower", "Continuous recessed niche with carefully aligned tile.");
const basementBathFloor = photo("basement-bath-curbless-floor", 1440, 1440, "Hexagonal shower floor mosaic and square drain beside a blue tiled bench", "Curbless entry, hexagonal mosaic floor and drain.");
const basementBathShelving = photo("basement-bath-shelving", 1440, 1440, "White toilet beside built-in wooden shelves within a dark blue alcove", "Built-in shelves maximize the available storage beside the toilet.");
const basementBathPocketDoor = photo("basement-bath-pocket-door", 1440, 1440, "Warm wood pocket door beside a wood vanity, against blue painted walls", "Wood pocket door provides access to the adjacent laundry.");
const basementBathLaundry = photo("basement-bath-laundry", 1440, 1440, "Finished laundry with stacked appliances, hexagonal floor tile and blue-trimmed entry", "Laundry closet with hexagonal floor tile and stacked appliances.");
const basementBathBeforeInsulation = {...photo("basement-bath-pre-demo-insulation", 1440, 1440, "Unfinished basement walls with exposed framing and insulation before remodeling", "The unfinished basement with original framing and insulation."), phase:"pre-demo" as const};
const basementBathBeforeLaundry = {...photo("basement-bath-pre-demo-laundry", 1440, 1440, "Original basement laundry area with exposed framing and concrete floor", "Original laundry and utility space before construction."), phase:"pre-demo" as const};

const basementBathProject: PortfolioProject = {
  slug: "basement-bath-laundry",
  title: "Basement Bath & Laundry",
  location: "East Nashville, Nashville",
  description: "An unfinished basement transformed into a bathroom with a spacious 5 × 5-foot curbless shower, full-length bench and niche, hexagonal mosaic flooring and a laundry closet with pocket-door access.",
  photos: [basementBathOverview, basementBathShower, basementBathBench, basementBathNiche, basementBathFloor, basementBathShelving, basementBathPocketDoor, basementBathLaundry],
  beforePhotos: [basementBathBeforeInsulation, basementBathBeforeLaundry],
};

const basementVanityRender = photo("basement-bath-vanity-render",671,671,"3D rendering of planned midcentury vanity and adjacent glass shower with blue walls","Vanity and shower design visualization.","render");
const basementShowerRender = photo("basement-bath-shower-render",671,671,"3D rendering of the planned glass shower and adjacent toilet","Design visualization for the bathroom layout and shower enclosure.","render");
const basementBenchRender = photo("basement-bath-bench-render",671,671,"3D rendering of blue tiled shower bench, niche and brass fixtures","Design rendering of the tiled bench and shower storage.","render");
const basementLaundryRender = photo("basement-bath-laundry-render",671,671,"3D rendering of the wood pocket doorway into the laundry","Design visualization for the laundry doorway.","render");
const basementBathDesignProject: PortfolioProject = {
  ...basementBathProject,
  description: "A true-to-scale design exploration alongside completed photographs of the basement bathroom and laundry, showing how the shower, vanity, storage and circulation developed from plan to build.",
  comparisons: [
    {render:basementVanityRender,finished:basementBathOverview},
    {render:basementShowerRender,finished:basementBathShower},
    {render:basementBenchRender,finished:basementBathBench},
    {render:basementLaundryRender,finished:basementBathPocketDoor},
  ],
};

// Published Groovy Builds bathroom project: a partial shower repair and finish update.
const mossRoseProject: PortfolioProject = {
  slug: "moss-rose",
  title: "Moss Rose",
  location: "East Nashville, Nashville",
  scopeNote: "Partial shower and bathroom update",
  description: "A partial bathroom renovation focused on repairing the shower, installing a heated floor, updating the recessed niche finish and refreshing the vanity.",
  photos: [
    photo("moss-rose-bathroom-overview",1440,1440,"Finished Moss Rose bathroom with white vanity, white subway tile and dark stone-look tile floor","Finished bathroom with a refreshed vanity, niche and heated floor."),
    photo("moss-rose-shower",1440,1440,"Finished shower with white subway wall tile, dark tile floor, black trim and lined recessed niche","Shower repair and coordinated floor and niche finishes."),
    photo("moss-rose-floor-detail",1440,1440,"Dark stone-look floor tile laid in an offset rectangular pattern","Completed floor tile and layout detail."),
  ],
  beforePhotos: [
    {...photo("moss-rose-pre-demo",1334,1440,"Original glass shower and white hexagonal mosaic floor with black threshold","Original shower floor and threshold."),phase:"pre-demo"},
    {...photo("moss-rose-shower-demolition",480,480,"Demolition of the shower threshold and white hexagonal mosaic floor","Shower and floor demolition in progress."),phase:"during-construction"},
    {...photo("moss-rose-floor-installation",480,480,"Dark rectangular floor tiles during installation with yellow tile leveling clips","New floor tile installation in progress."),phase:"during-construction"},
  ],
};

const electricAvenueProject: PortfolioProject = {
  slug: "electric-avenue",
  title: "Electric Avenue",
  location: "Nashville",
  description: "A Japanese-inspired hall bathroom with a custom Tansu-inspired vanity, brass basin, striking lava stone tub and shower surround, and a detailed fish, leaf and pebble mosaic floor.",
  photos: [
    photo("electric-avenue-bathroom-overview",1440,1440,"Japanese-inspired bathroom with deep blue glazed tile around a tub, brass fixtures and brass vessel sink","Finished hall bathroom with a deep blue and brass finish palette."),
    photo("electric-avenue-lava-stone-surround",1440,1440,"Blue lava stone shower surround and brass shower hardware","Lava stone tile and recessed niche at the tub shower."),
    photo("electric-avenue-custom-vanity",1440,1440,"Custom dark wood Tansu-inspired vanity with brass vessel basin and arched mirror","Custom Tansu-inspired vanity, brass basin and coordinated lighting."),
    photo("electric-avenue-mosaic-floor",1440,1440,"Intricate pebble mosaic floor with fish and leaf inlay","Hand-detailed fish, leaf and pebble floor inlay."),
  ],
  beforePhotos: [
    {...photo("electric-avenue-pre-demo",1440,1440,"Original hall bathroom with pedestal sink, white tub surround and penny tile floor","Original bath layout with pedestal sink and tub."),phase:"pre-demo"},
  ],
};

const whiteHouseProject: PortfolioProject = {
  slug: "white-house",
  title: "White House",
  location: "Tennessee",
  description: "A tub-to-shower conversion with dark teal tile, custom stone mosaic niche and shower floor, clear frameless glass and a lighter finish palette around the vanity.",
  photos: [
    photo("white-house-bathroom-overview",1440,1440,"Renovated bathroom with light wood vanity, gray walls and a glass shower shown in the vanity mirror","Completed bathroom, with a light wood vanity and deep teal shower tile."),
    photo("white-house-shower-glass",1440,1440,"Dark teal tiled walk-in shower with frameless glass and stone mosaic floor","Frameless shower glass and distinctive dark teal tile."),
    photo("white-house-shower-niche",1440,1440,"Shower wall with a recessed stone mosaic niche and shower fixture","Custom stone mosaic niche coordinated with the shower tile."),
    photo("white-house-shower-floor",1440,1440,"Stone hexagonal mosaic shower floor and drain","Stone mosaic shower floor detail."),
  ],
  beforePhotos: [
    {...photo("white-house-pre-demo-tub",1440,1440,"Original tub surround and yellow bathroom walls","Original tub and shower curtain before the conversion."),phase:"pre-demo"},
    {...photo("white-house-pre-demo-vanity",1440,1440,"Original vanity and yellow-painted hall bathroom","Original vanity and room layout before the renovation."),phase:"pre-demo"},
  ],
};

const sylvanPatioProject: PortfolioProject = {
  slug: "sylvan-park-covered-patio",
  title: "Sylvan Park",
  location: "Nashville",
  scopeNote: "Tile work for Reformer Design Build",
  description: "Covered patio addition constructed by Reformer Design Build. Groovy Builds installed the slate wall tile and porcelain floor tile, with a warm wood ceiling and stone fireplace as part of the finished space.",
  photos: [
    sylvanPatio,
    photo("sylvan-park-patio-wall-floor",990,990,"Dark slate wall tile and pale large-format porcelain patio floor near glass doors","Completed slate wall and porcelain floor tile by Groovy Builds for Reformer Design Build."),
    photo("sylvan-park-patio-ceiling-fireplace",990,990,"Finished slate wall tile, wood ceiling and stone fireplace in covered patio","Tile work within the covered patio constructed by Reformer Design Build."),
  ],
  beforePhotos: [
    {...photo("sylvan-park-patio-in-progress",392,480,"Substrate panels on the patio wall before slate tile installation","Patio wall preparation during construction."),phase:"during-construction"},
  ],
};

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
    ], gallery: bathPhotos, projects: [electricAvenueProject, eastBathProject, ribbonBathProject, basementBathProject, whiteHouseProject, mossRoseProject],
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
    ], gallery: cooperKitchenPhotos, projects: [cooperKitchenProject],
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
    ], gallery: [], projects: [sylvanPatioProject],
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
    ], gallery: [timberFrameWide, timberFrameNiche], projects: [timberFrameTileProject],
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
    ], gallery: [eastVanityRender, eastBathVanity, eastShowerRender, eastBathShower], projects: [eastBathDesignProject, ribbonBathDesignProject, basementBathDesignProject],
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

export function projectHref(serviceSlug: string, projectSlug: string) {
  return `/services/${serviceSlug}/${projectSlug}`;
}

export function projectTitle(project: PortfolioProject) {
  return project.location ? `${project.title} | ${project.location}` : project.title;
}

export function getServiceProject(serviceSlug: string, projectSlug: string) {
  const service = getServiceBySlug(serviceSlug);
  const project = service?.projects?.find((item) => item.slug === projectSlug);
  return service && project ? { service, project } : undefined;
}

// Preserve previously published material when we cannot assign it to a named project.
export function getUngroupedPhotos(service: ServicePortfolio) {
  const assigned = new Set((service.projects ?? []).flatMap((project) => [
    ...project.photos,
    ...(project.beforePhotos ?? []),
    ...(project.comparisons ?? []).flatMap(({render, finished}) => [render, finished]),
  ]).map((item) => item.src));
  return service.gallery.filter((item) => !assigned.has(item.src));
}

export function serviceHref(key: string) {
  const service = SERVICE_PORTFOLIOS.find((item) => item.key === key);
  return service ? `/services/${service.slug}` : `/contact?service=${encodeURIComponent(key)}`;
}
