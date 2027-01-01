import Link from "next/link";
import ResourceGuide, { guideMetadata, guideLink, guideSection, guideHeading, guideCta, guideSecondary } from "@/components/ResourceGuide";

const info = {
  path: "/resources/nashville-dadu-conversion-guide",
  title: "Planning a DADU conversion in Nashville",
  seoTitle: "Nashville DADU Conversion & Planning Guide",
  breadcrumb: "DADU conversions",
  description: "What Nashville homeowners should check before converting a detached garage or accessory structure into a dwelling: zoning, permits, existing conditions, design and budgeting.",
  intro: "Turning an existing detached garage or accessory building into a small home takes more than adding a kitchen and bathroom. A successful conversion starts with the property, the structure and a realistic plan for how someone will live there.",
  image: "/portfolio/service/basement-bath-vanity-render.webp",
  alt: "Groovy Builds 3D design visualization of a compact bathroom layout with a vanity and glass shower",
  width:671,height:671,
};
export const metadata = guideMetadata(info);
const metro = {
  dadu: "https://www.nashville.gov/departments/codes/construction-and-permits/building-permits-central/detached-accessory-dwelling-unit",
  parcel: "https://maps.nashville.gov/ParcelViewer/",
  permits: "https://www.nashville.gov/departments/codes/construction-and-permits/residential-building-permits",
  covenants: "https://www.nashville.gov/departments/codes/construction-and-permits/land-use-and-zoning-information/zoning-examinations/restrictive-covenants",
  codes: "https://www.nashville.gov/departments/codes/codes-administration/adopted-codes-list",
};

export default function DaduGuide() {
  return (
    <ResourceGuide info={info}
      caption={<><Link href="/services/3d-renders-and-design/basement-bath-laundry" className={guideLink}>Groovy Builds design visualization.</Link> An example of measured space planning from a basement bathroom, not a DADU project.</>}
      sections={[{id:"eligibility",label:"Property eligibility"},{id:"existing",label:"Existing structure"},{id:"permits",label:"Permit planning"},{id:"investment",label:"Budget and design"},{id:"next",label:"Getting started"}]}
      related={[{href:"/services/home-additions",label:"Additions and expanded living spaces"},{href:"/services/3d-renders-and-design",label:"Our design and rendering work"},{href:"/resources/nashville-kitchen-remodel-cost",label:"Kitchen remodel costs"}]}>
      <section id="eligibility" className="space-y-4 rounded-2xl border border-white/15 bg-white/[0.05] p-5 sm:p-7">
        <h2 className={guideHeading}>Can I convert a detached building on my lot?</h2>
        <p>A detached accessory dwelling unit (DADU) is a separate living unit on the same lot as the main home. Whether you can create one depends on the property’s zoning, lot dimensions, location and applicable overlays. Metro also regulates the unit’s size, location and use, including ownership, occupancy and short-term rental restrictions.</p>
        <p>Check the property in <a href={metro.parcel} className={guideLink}>Metro’s Parcel Viewer</a> and review the <a href={metro.dadu} className={guideLink}>official DADU permitting guide</a> before investing in a construction design. Eligibility is parcel-specific; this is a planning overview, not a determination that a particular property qualifies.</p>
      </section>
      <section id="existing" className={guideSection}>
        <h2 className={guideHeading}>What should we learn about the existing structure?</h2>
        <p>A garage, workshop or accessory structure that already exists is not necessarily approved for residential occupancy. Find its permit history and any existing site plan, survey or recorded restrictions before assuming its current footprint or use can carry forward.</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Confirm the footprint and building location relative to the property lines and easements. An accurate survey may be needed if boundaries are uncertain.</li>
          <li>Document the existing foundation, framing, roof and wall assemblies, especially moisture damage and inaccessible insulation.</li>
          <li>Assess whether there is practical space for a kitchen, bathroom, sleeping and living areas, storage, mechanical equipment and safe access.</li>
          <li>Review the existing plumbing, electrical, heating and cooling infrastructure and the feasibility of upgrades.</li>
        </ul>
        <p>Check whether the structure has a recorded covenant limiting its use. Metro maintains distinct <a href={metro.covenants} className={guideLink}>restrictive covenant forms for detached structures and accessory dwellings</a>; the appropriate next step depends on the records and proposed use.</p>
      </section>
      <section id="permits" className={guideSection}>
        <h2 className={guideHeading}>How the Nashville permit process fits the project</h2>
        <p>Under Metro’s published DADU procedure, a registered contractor must apply for the permit to convert a garage into a DADU. Plan on assembling a residential permit application, a scaled drawing showing the structure’s relationship to boundaries and easements, exterior elevation drawings, and a proposed floor plan identifying fixtures and appliances.</p>
        <p>Metro’s review identifies any other required agency approvals. Historic districts and design overlays may have separate requirements; utility or drainage work can require additional review. Resolve required approvals before beginning construction, coordinate inspections during the work and verify the required occupancy approval before residential use.</p>
        <p>Refer to Metro’s <a href={metro.permits} className={guideLink}>residential building permit procedures</a> and <a href={metro.codes} className={guideLink}>current adopted building codes</a>. Requirements can change; contact Metro directly for parcel-specific and current guidance.</p>
      </section>
      <section id="investment" className={guideSection}>
        <h2 className={guideHeading}>What affects the conversion budget?</h2>
        <p>A DADU is a complete dwelling, not just a set of finish selections. A building with a sound foundation, adequate ceiling heights and reachable utilities may need a different scope from one requiring structural repairs, extensive new plumbing, insulation or a service upgrade.</p>
        <ul className="list-disc space-y-2 pl-6"><li>Survey, measured drawings, design, engineering and permitting as needed.</li><li>Foundation, framing, roof, moisture management, insulation and safe openings.</li><li>Electrical, plumbing, ventilation, heating and cooling, and utility connections.</li><li>Kitchen and bathroom construction, fixtures, cabinetry, flooring and storage.</li><li>Site access, drainage, external improvements and inspections.</li></ul>
        <p>Our <Link href="/remodel-calculator" className={guideLink}>Project Estimator</Link> is designed for standalone kitchen and bathroom renovations, not entire dwellings. We do not apply those room prices or a flat square-foot rate to a DADU conversion. The project needs a measured scope and site-specific estimate.</p>
      </section>
      <section id="next" className={guideSection}>
        <h2 className={guideHeading}>Bring the right information to the first conversation</h2>
        <p>Gather photos of the building and interior, the approximate dimensions, a recent survey or site plan if available, and any previous permits. Tell us what the new space should do, who will use it, your intended timeline and the investment you are considering.</p>
        <p>We can then discuss feasibility, measured design and preconstruction planning, with the applicable Metro approvals informing the scope before a detailed proposal.</p>
        <div className="flex flex-wrap gap-3 pt-2"><Link href="/contact" className={guideCta}>Tell us about your DADU →</Link><Link href="/services/3d-renders-and-design" className={guideSecondary}>Explore our design process →</Link></div>
        <p className="text-xs leading-6 text-white/55">Metro Nashville references reviewed for this guide: December 2026. Local requirements may change and other jurisdictions have their own rules.</p>
      </section>
    </ResourceGuide>
  );
}
