import React, { useState, useEffect } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Scale,
  Users,
  ChevronDown,
  Building,
  FileText,
  LucideIcon,
} from "lucide-react";
import aboutUsContentApi, { ResponsibilityData, getMultiLangText } from "@/api/AboutUsContentApi";
import { useTranslation } from "react-i18next";

const iconMap: Record<string, LucideIcon> = {
  DollarSign,
  Scale,
  ShieldCheck,
  Users,
  Building,
  FileText,
};

const defaultDuties = [
  {
    icon: "DollarSign",
    section: "Mandate 01",
    title: "Capital Allocation & Grant Governance",
    points: [
      "Disbursement of competitive research commercialisation grants with zero tolerance for bias.",
      "Auditing and ensuring financial stewardship across all co-invested initiatives.",
      "Structuring milestone-based funding tranches tied directly to proven deliverables.",
    ],
  },
  {
    icon: "Scale",
    section: "Mandate 02",
    title: "Intellectual Property Safeguarding",
    points: [
      "Providing institutional legal aid for national and PCT international patent applications.",
      "Protecting researcher equity and royalty allocations in licensing deals.",
      "Establishing sovereign IP protection protocols for indigenous biological and mineral resources.",
    ],
  },
  {
    icon: "ShieldCheck",
    section: "Mandate 03",
    title: "Regulatory & Ethical Compliance",
    points: [
      "Ensuring biological, medical, and technical research adheres to international safety standards.",
      "Enforcing strict environmental impact assessment before commercial pilots.",
      "Facilitating expedited approvals through streamlined national single-window clearing.",
    ],
  },
  {
    icon: "Users",
    section: "Mandate 04",
    title: "Capacity Building & Commercial Mentorship",
    points: [
      "Conducting intensive bootcamps on technology valuation, spin-off structuring, and pitch creation.",
      "Pairing scientists with seasoned industry C-suite executives and venture partners.",
      "Nurturing early-stage student innovators at universities across all nine provinces.",
    ],
  },
];

const ResponsibilitiesPage: React.FC = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "en";

  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [dbDuties, setDbDuties] = useState<ResponsibilityData[]>([]);

  useEffect(() => {
    let isMounted = true;
    aboutUsContentApi
      .getPublicResponsibilities()
      .then((res) => {
        if (isMounted && res?.data && Array.isArray(res.data) && res.data.length > 0) {
          setDbDuties(res.data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const items =
    dbDuties.length > 0
      ? dbDuties.map((d) => ({
          icon: d.icon || "ShieldCheck",
          section: getMultiLangText(d.section, currentLang, "Mandate"),
          title: getMultiLangText(d.title, currentLang),
          points: d.points.map((pt) => getMultiLangText(pt, currentLang)),
        }))
      : defaultDuties;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="What We Do"
        title="Our Responsibilities"
        subtitle="Upholding public trust through rigorous statutory oversight, ethical governance, and strategic facilitation."
        breadcrumbs={[
          { label: "About", href: "/about-us" },
          { label: "Our Responsibilities" },
        ]}
      />

      <div className="pub-container py-14 sm:py-20">
        <div className="pub-card overflow-hidden divide-y divide-[#E5E7EB]">
          {items.map((item, index) => {
            const IconComponent = iconMap[item.icon] || ShieldCheck;
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                className={isOpen ? "border-l-[3px] border-l-[#7B1E4A] bg-white" : "bg-white"}
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(index)}
                  className="w-full px-5 sm:px-7 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                      <IconComponent size={18} strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7B1E4A] block mb-0.5">
                        {item.section}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#7B1E4A]" : "text-[#64748B]"
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                    >
                      <div className="px-5 sm:px-7 pb-6 pt-1">
                        <ul className="space-y-2.5 sm:ml-14 pt-2 border-t border-[#F1F5F9]">
                          {item.points.map((pt, pIdx) => (
                            <li
                              key={pIdx}
                              className="flex items-start gap-2.5 text-sm text-[#475569]"
                            >
                              <CheckCircle2
                                size={15}
                                className="text-[#7B1E4A] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span className="leading-relaxed">{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ResponsibilitiesPage;
