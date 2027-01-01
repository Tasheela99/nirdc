import React from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import { PublicSectionHeader } from "@/components/public/PublicPrimitives";
import { Download, Calendar } from "lucide-react";

const publications = [
  {
    title: "NIRDC Annual Performance & Innovation Audit Report 2024",
    year: "2024",
    type: "Annual Review",
    summary:
      "A comprehensive audit detailing 120+ funded R&D projects, LKR 3.2B private capital commitments, and multi-sectoral economic yield.",
    readTime: "84 Pages",
  },
  {
    title: "Sri Lanka Deep-Tech Ecosystem Assessment: From Lab to Market",
    year: "2024",
    type: "Policy Whitepaper",
    summary:
      "An analytical survey of university spin-off bottlenecks, intellectual property retention, and venture funding availability.",
    readTime: "48 Pages",
  },
  {
    title: "Renewable Energy & Battery Storage: National Commercialisation Roadmap",
    year: "2023",
    type: "Sectoral Report",
    summary:
      "Strategic roadmap examining domestic graphite value addition, green hydrogen pilots, and export opportunities.",
    readTime: "62 Pages",
  },
  {
    title: "Agricultural Biotechnology & Food Security Commercial Review",
    year: "2023",
    type: "Market Study",
    summary:
      "Evaluation of indigenous biopesticides, post-harvest preservation technologies, and export certifications.",
    readTime: "36 Pages",
  },
  {
    title: "Quadruple-Helix Innovation Governance Manual for Sri Lanka",
    year: "2022",
    type: "Institutional Guideline",
    summary:
      "Standard operating protocols aligning universities, state departments, industrial corporations, and citizen beneficiaries.",
    readTime: "52 Pages",
  },
  {
    title: "National Intellectual Property Commercialisation Index (NIPCI)",
    year: "2022",
    type: "Statistical Bulletin",
    summary:
      "Empirical metrics measuring patent filing efficiency, tech transfer royalties, and enterprise spin-offs across 17 state universities.",
    readTime: "40 Pages",
  },
];

const ReportsPublicationsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Resources"
        title="Reports & Publications"
        subtitle="Authoritative market intelligence, statutory performance audits, and strategic policy research papers."
        breadcrumbs={[
          { label: "Resources", href: "/resources/reports-publications" },
          { label: "Reports & Publications" },
        ]}
      />

      <div className="pub-container py-14 sm:py-20 space-y-14">
        {/* Featured Release Card */}
        <div className="rounded-[4px] bg-[#0F172A] border-l-[3px] border-l-[#7B1E4A] text-white p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 shadow-sm">
          <div className="space-y-3 max-w-2xl">
            <span className="pub-eyebrow text-[#C85A91]">
              <span className="pub-eyebrow-dash" aria-hidden="true" />
              <span>Featured Release</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              NIRDC State of Innovation &amp; Commercialisation Report 2025
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Explore our landmark biennial publication analyzing the structural transformation of
              Sri Lanka&apos;s high-tech knowledge economy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => alert("Downloading State of Innovation Report 2025...")}
            className="pub-btn-primary shrink-0"
          >
            <Download size={16} aria-hidden="true" />
            <span>Download Full Report (PDF)</span>
          </button>
        </div>

        {/* Publications Grid */}
        <div className="space-y-10">
          <PublicSectionHeader
            title="Policy Papers & Bulletins"
            subtitle="Discover in-depth research papers authored by NIRDC economists, sector experts, and technical advisory committees."
          />

          <div className="pub-editorial-grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {publications.map((item, index) => (
              <div key={index} className="pub-editorial-cell flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-3.5">
                    <span className="text-[11px] font-bold text-[#7B1E4A] uppercase tracking-[0.1em]">
                      {item.type}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} aria-hidden="true" />
                      {item.year}
                    </span>
                  </div>

                  <h3 className="font-bold text-base sm:text-lg text-[#0F172A] mb-2.5 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-sm text-[#475569] leading-relaxed mb-6">{item.summary}</p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
                  <span className="text-xs font-medium text-[#64748B]">{item.readTime}</span>
                  <button
                    type="button"
                    onClick={() => alert(`Downloading ${item.title}...`)}
                    className="text-xs font-semibold text-[#7B1E4A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download size={13} aria-hidden="true" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPublicationsPage;
