import { FC } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";

const InvestorGuidelinesScreen: FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Project Proposals"
        title="Guidelines for Filling Out the Investor Application"
        subtitle="Essential criteria, evaluation expectations, and documentation standards for commercialization investors."
        breadcrumbs={[
          { label: "Project Proposals", href: "/proposal" },
          { label: "Investor Guidelines" },
        ]}
      />

      <section className="pub-container py-12 sm:py-16">
        <div className="max-w-4xl mx-auto pub-card divide-y divide-[#E5E7EB]">
          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Objectives</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Define <span className="font-semibold text-[#7B1E4A]">1-5 objectives</span> of your
              investment in <span className="font-semibold text-[#7B1E4A]">200 words or less</span>.
              Focus on the goals and intended outcomes.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Market Demand</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Provide evidence of market demand (up to{" "}
              <span className="font-semibold text-[#7B1E4A]">100 words</span>). Use data such as
              market research, competitor analysis, or industry interest to demonstrate the need for
              your solution in local or international markets.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Significance for the Country and Expected Impact
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Describe how your research can contribute to the economic, social, or environmental
              development of the country. Use up to{" "}
              <span className="font-semibold text-[#7B1E4A]">100 words</span> for each category:
            </p>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1.5">
              <li>
                <span className="font-semibold text-[#0F172A]">Economic Impact:</span> Contributions
                to GDP, export potential, foreign exchange savings, tax revenue generation, etc.
              </li>
              <li>
                <span className="font-semibold text-[#0F172A]">Social Impact:</span> Improving
                public health, enhancing education, creating jobs, etc.
              </li>
              <li>
                <span className="font-semibold text-[#0F172A]">Environmental Impact:</span>{" "}
                Addressing positive or negative environmental impacts.
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Total Project Investment</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Indicate the source of funding and whether the value is in{" "}
              <span className="font-semibold text-[#7B1E4A]">USD</span> or{" "}
              <span className="font-semibold text-[#7B1E4A]">LKR</span>. Provide details of
              investment timelines and intended KPIs.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Expected Return on Investment
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Provide forecasts such as <span className="font-semibold text-[#7B1E4A]">IRR</span>,{" "}
              <span className="font-semibold text-[#7B1E4A]">NPV</span>, Payback Period, Cost-Benefit
              Ratio, etc., to estimate returns.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Existing Resources &amp; Collaborations
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              List local and international collaborations, partnerships, or agreements. Specify the
              nature and financial contributions of each partnership, as well as the benefit-sharing
              process.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Required Assistance from the Government
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              List all forms of support needed from the government, such as:
            </p>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] leading-relaxed space-y-1">
              <li>Regulatory approvals</li>
              <li>Land</li>
              <li>Financial assistance</li>
              <li>Access to infrastructure/equipment</li>
              <li>Industry partnerships</li>
              <li>IP/Patent applications</li>
            </ul>
            <p className="text-sm text-[#475569]">
              This helps the government allocate resources appropriately.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Risk and Assumptions</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Describe the key risks associated with your project, such as technical challenges or
              market adoption issues, and outline assumptions made in estimating success (
              <span className="font-semibold text-[#7B1E4A]">100 words max</span>).
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Supporting Documents</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Attach certifications and other relevant documents. Be prepared to provide detailed
              plans, budgets, and benefit-sharing details if selected for the next level.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default InvestorGuidelinesScreen;
