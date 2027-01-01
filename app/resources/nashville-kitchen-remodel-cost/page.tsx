import Image from "next/image";
import Link from "next/link";
import ResourceGuide, { guideMetadata, guideLink, guideSection, guideHeading, guideCta, guideSecondary } from "@/components/ResourceGuide";
import { defaultSelection, estimateBudget, formatPlanningRange, PRICING_MODEL } from "@/lib/remodel-budget";

const info = {
  path: "/resources/nashville-kitchen-remodel-cost",
  title: "What does a kitchen remodel cost in Nashville?",
  seoTitle: "Kitchen Remodel Cost in Nashville, TN",
  breadcrumb: "Kitchen remodel costs",
  description: "A Nashville design-build contractor explains realistic kitchen remodeling budgets, cabinets, finishes, layout changes and what to plan before construction.",
  intro: "A kitchen is one of the hardest-working rooms in a home. A useful budget needs to account for what happens behind the cabinets as much as what you see on the finished countertops.",
  image: "/portfolio/service/cooper-kitchen-overview.jpg",
  alt: "Finished Groovy Builds kitchen with warm wood cabinetry, dark green cabinets and large-format floor tile",
  width:1600,height:1200,
};
export const metadata = guideMetadata(info);

export default function KitchenCostGuide() {
  const reference = formatPlanningRange(PRICING_MODEL.kitchen.reference);
  const premium = estimateBudget({...defaultSelection("kitchen"),finish:"premium"}).estimate;
  return (
    <ResourceGuide info={info}
      caption={<><Link href="/services/kitchen-renovation/cooper-lane" className={guideLink}>Completed Nashville kitchen by Groovy Builds.</Link> Portfolio photograph; not a pricing example.</>}
      sections={[{id:"budget",label:"Typical investment"},{id:"included",label:"What goes into the work"},{id:"drivers",label:"What changes the budget"},{id:"planning",label:"Before you start"}]}
      related={[{href:"/services/kitchen-renovation",label:"Our kitchen portfolio"},{href:"/resources/nashville-bathroom-remodel-cost",label:"Bathroom remodel cost guide"},{href:"/services/3d-renders-and-design",label:"Measured design and rendering"}]}>
      <section id="budget" className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 sm:p-7">
        <h2 className={guideHeading}>A realistic starting point</h2>
        <p className="mt-3">Our planning reference for a complete kitchen renovation with quality materials and an existing layout is <strong className="text-white">{reference}</strong>. That is Groovy Builds’ starting benchmark, not a Nashville-wide average, an upper limit or a fixed quote.</p>
        {premium ? <div className="mt-5 rounded-xl border border-white/10 bg-black/35 p-4"><h3 className="font-medium text-white/80">Typical-size kitchen, premium finishes</h3><p className="mt-2 text-2xl font-semibold text-white">{formatPlanningRange({low:premium.low,high:null})}</p><p className="mt-2 text-sm leading-6">A complete remodel retaining the existing layout with premium selections, without additional specialty scope or concealed-condition work.</p></div> : null}
        <p className="mt-4 text-sm leading-6 text-white/60">Cabinet-only changes, a partial refresh, extensive custom fabrication and structural reconfiguration are different scopes. Explore the <Link href="/remodel-calculator?project=kitchen" className={guideLink}>Project Estimator</Link> to see how size, finishes and layout affect a preliminary budget.</p>
      </section>
      <section id="included" className={guideSection}>
        <h2 className={guideHeading}>What goes into a complete kitchen remodel?</h2>
        <p>A complete kitchen renovation may include home protection, demolition, framing, plumbing and electrical changes, ventilation, cabinets, cabinet hardware, countertops, backsplash, flooring, lighting, drywall, paint and finish work. Design, coordination and any required permits belong in the scope too.</p>
        <p>Clarify which appliances and materials the contractor supplies and which the homeowner provides. That matters when comparing proposals: a quote that excludes appliances, countertop fabrication or electrical upgrades is not equivalent to one that includes them.</p>
      </section>
      <section id="drivers" className={guideSection}>
        <h2 className={guideHeading}>Five decisions that change the budget</h2>
        <ol className="space-y-6">
          <li><h3 className="font-semibold text-white">1. Cabinet layout and construction</h3><p>Cabinet quantity, drawer configurations, pantry storage, specialty hardware, custom door styles and finish systems affect both materials and installation.</p></li>
          <li><h3 className="font-semibold text-white">2. Countertops and backsplash</h3><p>Slab selection, fabrication, edge details, seam locations, tile format and stone installation can change the scope considerably.</p></li>
          <li><h3 className="font-semibold text-white">3. Layout and structural work</h3><p>Moving a sink, range or island may change plumbing, ventilation and electrical routes. Removing a wall or altering structural supports needs a site-specific review, not a simple per-square-foot price.</p></li>
          <li><h3 className="font-semibold text-white">4. Appliances and infrastructure</h3><p>Appliance sizes, ventilation requirements, circuit capacity and utility connections influence the design. Set those requirements before cabinetry goes into production.</p></li>
          <li><h3 className="font-semibold text-white">5. Existing conditions and finish boundaries</h3><p>Uneven floors, hidden damage and old systems can affect work after demolition. An open kitchen also raises questions about flooring transitions, adjacent rooms and how far paint or trim work extends.</p></li>
        </ol>
        <figure className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]"><Image src="/portfolio/service/cooper-kitchen-range-wall.jpg" alt="Finished kitchen range wall with warm wood upper cabinets and green tile backsplash" width={1143} height={1440} sizes="(min-width:1024px) 620px, 100vw" className="h-auto max-h-[32rem] w-full object-cover" /><figcaption className="px-4 py-3 text-xs leading-5 text-white/65">Cabinet dimensions, appliance clearances, tile layout and lighting all need to work together.</figcaption></figure>
      </section>
      <section id="planning" className={guideSection}>
        <h2 className={guideHeading}>Before you start designing your kitchen</h2>
        <p>Photograph the existing room, make a list of storage and functional problems, identify walls or openings you want to change and collect a few finish references. Think about appliance needs and your comfortable investment range.</p>
        <p>For extensive reconfiguration, a measured design and a defined preconstruction scope can help resolve layout, trade requirements and material choices before a detailed construction proposal. To-scale renders make it easier to visualize the actual space rather than an idealized room with different dimensions.</p>
        <div className="flex flex-wrap gap-3 pt-2"><Link href="/remodel-calculator?project=kitchen" className={guideCta}>Open Project Estimator →</Link><Link href="/contact?service=kitchens" className={guideSecondary}>Tell us about your kitchen →</Link></div>
      </section>
    </ResourceGuide>
  );
}
