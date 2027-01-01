import PublicPageHero from "@/components/public/PublicPageHero";

const ResearchProposalGuidelines = () => {
  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Project Proposals"
        title="Guidelines for Research Proposal (R&D) Application"
        subtitle="Structured instructions for preparing and submitting research commercialisation proposals to NIRDC."
        breadcrumbs={[
          { label: "Project Proposals", href: "/proposal" },
          { label: "Research Proposal Guidelines" },
        ]}
      />

      <section className="pub-container py-12 sm:py-16">
        <div className="max-w-4xl mx-auto pub-card divide-y divide-[#E5E7EB]">
          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Research Gaps</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Identify the gaps preventing your research from reaching the market in the following
              areas (up to 100 words total):
            </p>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1.5">
              <li>Technical (prototype refinement, testing, etc.)</li>
              <li>Financial (funding for production or marketing, etc.)</li>
              <li>Regulatory (certifications or approvals required, etc.)</li>
              <li>Infrastructure (specialized lab equipment or manufacturing setups, etc.)</li>
              <li>Any other relevant areas</li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Innovation/Novelty (Scientific and Technical)
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Explain how your research is innovative or unique in{" "}
              <span className="font-semibold text-[#7B1E4A]">100 words</span>. Highlight any
              scientific breakthroughs, technological advancements, or novel applications.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Current Outputs</h2>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1.5">
              <li>Patent status (applied/granted)</li>
              <li>Patent details (number, date, local/international)</li>
              <li>Technology Readiness Level (TRL 1-9)</li>
              <li>Publications or Google Scholar link</li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Research Plan</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Attach a write-up (not exceeding 3 pages) covering:
            </p>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1.5">
              <li>Background and introduction with relevant references</li>
              <li>Specific aims/actions matching your objectives</li>
              <li>Experimental methodologies</li>
              <li>Timeline and major milestones</li>
              <li>Expected challenges and alternative approaches</li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Total Project Cost</h2>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1.5">
              <li>Total cost to date (specify USD or LKR)</li>
              <li>Expected total funding for gap filling</li>
              <li>Cost breakdown per milestone</li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Research Location(s)</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              List all locations where key research activities will be conducted (e.g., University,
              research institute, private company, etc.).
            </p>
          </div>

          <div className="p-6 sm:p-8 bg-[#FDF2F7]/60 border-l-[3px] border-l-[#7B1E4A] space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-[#7B1E4A]">
              Required Documents for Next Level
            </h3>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1.5">
              <li>Detailed business/commercialization plan</li>
              <li>Detailed research methodologies</li>
              <li>Comprehensive budget breakdown (equipment, consumables, workforce, etc.)</li>
              <li>Collaboration details (agency names, interventions, financial contributions)</li>
              <li>Research team information</li>
              <li>Risk assessment and contingency plan</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ResearchProposalGuidelines;
