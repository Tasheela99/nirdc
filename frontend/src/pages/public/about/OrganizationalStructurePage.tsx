import React, { useState, useEffect } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import { PublicSectionHeader } from "@/components/public/PublicPrimitives";
import { Shield, Cpu, Briefcase, FileCheck, Building, LucideIcon } from "lucide-react";
import aboutUsContentApi, {
  OrganizationalStructureData,
  getMultiLangText,
} from "@/api/AboutUsContentApi";
import { useTranslation } from "react-i18next";

const iconMap: Record<string, LucideIcon> = {
  FileCheck,
  Briefcase,
  Shield,
  Cpu,
  Building,
};

const defaultDivisions = [
  {
    title: "1. Research Evaluation & Scientific Advisory Directorate",
    icon: "FileCheck",
    focus: "Technical feasibility, peer review boards, scientific integrity, academic partner liaison.",
    subUnits: [
      "Peer-Review Expert Panels",
      "Sectoral Advisory Sub-Committees",
      "Laboratory Accreditation & Testing Validation",
    ],
  },
  {
    title: "2. Commercialisation & Venture Directorate",
    icon: "Briefcase",
    focus: "Deal structuring, private investor syndication, startup incubation, market validation.",
    subUnits: [
      "Angel & Venture Fund Alliance Unit",
      "Technology Incubation & Accelerator Hubs",
      "Export & Industrial Market Linkage",
    ],
  },
  {
    title: "3. Legal, IP & Policy Directorate",
    icon: "Shield",
    focus: "Patent protection, licensing frameworks, statutory compliance, national policy input.",
    subUnits: [
      "National & PCT Patent Registry Unit",
      "Contractual & Licensing Advisory",
      "Regulatory Single-Window Clearance",
    ],
  },
  {
    title: "4. Operations & Strategic Finance Directorate",
    icon: "Cpu",
    focus: "Grant disbursements, audit compliance, digital platforms, stakeholder engagement.",
    subUnits: [
      "Public Grant & Fund Disbursement",
      "Digital Platform & Portal Operations",
      "Public Relations & Communications",
    ],
  },
];

const OrganizationalStructurePage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "en";

  const [dbDivisions, setDbDivisions] = useState<OrganizationalStructureData[]>([]);

  useEffect(() => {
    let isMounted = true;
    aboutUsContentApi
      .getPublicDivisions()
      .then((res) => {
        if (res?.data && Array.isArray(res.data) && res.data.length > 0 && isMounted) {
          setDbDivisions(res.data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const items =
    dbDivisions.length > 0
      ? dbDivisions.map((d) => ({
          title: getMultiLangText(d.title, currentLang),
          icon: d.icon || "Building",
          focus: getMultiLangText(d.focus, currentLang),
          subUnits: d.subUnits.map((u) => getMultiLangText(u, currentLang)),
        }))
      : defaultDivisions;

  return (
    <div className={(embedded ? "" : "min-h-screen ") + "bg-[#F5F6F8] text-[#0F172A]"}>
      <PublicPageHero
        variant={embedded ? "section" : "hero"}
        badge={t("header.about", "Governance")}
        title={t("header.aboutOrganizationalStructure", "Organizational Structure")}
        subtitle="Transparent governance architecture designed for efficiency, accountability, and seamless execution."
        breadcrumbs={[
          { label: t("header.about", "About"), href: "/about-us" },
          { label: t("header.aboutOrganizationalStructure", "Organizational Structure") },
        ]}
      />

      <div className="pub-container py-14 sm:py-20 space-y-12">
        <PublicSectionHeader
          eyebrow="Governance Hierarchy"
          title="Structured for Agile Impact"
          subtitle="NIRDC operates under a streamlined hierarchy ensuring robust checks and balances while expediting the flow of innovation from lab to market."
        />

        {/* Apex Governance Tier */}
        <div className="max-w-3xl mx-auto text-center">
          <div className="rounded-[4px] bg-[#0F172A] border-t-[3px] border-t-[#7B1E4A] text-white px-7 py-6 shadow-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#C85A91] block mb-1.5">
              Supreme Oversight
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold">
              Presidential Secretariat &amp; Board of Governors
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2">
              National policy direction, statutory approvals, and inter-ministerial coordination.
            </p>
          </div>

          <div className="w-[2px] h-7 bg-[#CBD5E1] mx-auto" aria-hidden="true" />

          <div className="pub-card px-7 py-6">
            <span className="text-[11px] uppercase tracking-[0.14em] font-bold text-[#7B1E4A] block mb-1">
              Executive Leadership
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Office of the Director General
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              Day-to-day strategic steering, stakeholder alignment, and operational execution.
            </p>
          </div>

          <div className="w-[2px] h-7 bg-[#CBD5E1] mx-auto" aria-hidden="true" />
        </div>

        {/* Operational Directorates */}
        <div className="pub-editorial-grid grid-cols-1 md:grid-cols-2">
          {items.map((divItem, index) => {
            const IconComponent = iconMap[divItem.icon] || Building;

            return (
              <div key={index} className="pub-editorial-cell flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-11 h-11 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                      <IconComponent size={20} strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug pt-0.5">
                      {divItem.title}
                    </h4>
                  </div>

                  <p className="text-sm text-[#475569] mb-5 leading-relaxed">
                    {divItem.focus}
                  </p>

                  <div className="space-y-2 pt-4 border-t border-[#E5E7EB]">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B] block mb-2">
                      Operational Sub-Units
                    </span>
                    {divItem.subUnits.map((unit, uIdx) => (
                      <div
                        key={uIdx}
                        className="px-3.5 py-2.5 rounded-[4px] bg-[#F8FAFC] border border-[#E5E7EB] text-xs font-medium text-[#334155] flex items-center gap-2.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7B1E4A] shrink-0" aria-hidden="true" />
                        <span>{unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OrganizationalStructurePage;
