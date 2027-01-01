import React from "react";
import PublicPageHero from "@/components/public/PublicPageHero";

const ResearchAndInvestmentGuidelines: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Project Proposals"
        title="Research & Investment Guidelines"
        subtitle="Key submission requirements for combined research commercialisation and co-investment proposals."
        breadcrumbs={[
          { label: "Project Proposals", href: "/proposal" },
          { label: "Research & Investment Guidelines" },
        ]}
      />

      <section className="pub-container py-12 sm:py-16">
        <div className="max-w-4xl mx-auto pub-card divide-y divide-[#E5E7EB]">
          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Title of the Project</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Provide a clear and concise title that reflects the essence of your research.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Investment Objectives</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Define 1-5 objectives of your investment in 200 words or less. Focus on the goals and
              intended outcomes.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Market Demand</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Provide evidence of market demand (up to{" "}
              <span className="font-semibold text-[#7B1E4A]">100 words</span>). Use data to
              demonstrate that there is a need for your solution, whether in local or international
              markets. You can include market research, competitor analysis, or industry interest.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Required Assistance</h2>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1">
              <li>Funds</li>
              <li>Regulatory approvals</li>
              <li>Land</li>
              <li>Access to infrastructure/equipment</li>
              <li>Technical assistance</li>
              <li>Industry partnerships</li>
              <li>IP/Patent applications</li>
              <li>Other (please specify)</li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Research Gaps</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Explain the gaps preventing your research from reaching the market in the following
              areas:
            </p>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1.5">
              <li>Technical: Prototype refinement, testing, etc.</li>
              <li>Financial: Funding for production or marketing, etc.</li>
              <li>Regulatory: Certifications or approvals required, etc.</li>
              <li>Infrastructure: Need for specialized lab equipment or manufacturing setups, etc.</li>
              <li>Any other area</li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Research Objectives</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Define 1-5 objectives that align EXACTLY with the gap-filling needs mentioned above.
              Use <span className="font-semibold text-[#7B1E4A]">200 words</span> or less in total.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Significance for the Country and Expected Impact
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Describe how your research can contribute to the economic, social, or environmental
              development of the country, using no more than{" "}
              <span className="font-semibold text-[#7B1E4A]">100 words</span> in each category:
            </p>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1.5">
              <li>Economic Impact: GDP, export potential, tax revenue generation, etc.</li>
              <li>Social Impact: Benefits to society, e.g., improving public health or creating jobs.</li>
              <li>Environmental Impact: Address positive or negative environmental impacts.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ResearchAndInvestmentGuidelines;
