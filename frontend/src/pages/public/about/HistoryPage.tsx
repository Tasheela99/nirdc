import React, { useState, useEffect } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import { PublicSectionHeader } from "@/components/public/PublicPrimitives";
import {
  Calendar,
  CheckCircle2,
  Flag,
} from "lucide-react";
import aboutUsContentApi, {
  HistoryMilestoneData,
  getMultiLangText,
} from "@/api/AboutUsContentApi";
import { useTranslation } from "react-i18next";

const defaultMilestones = [
  {
    year: "2020",
    title: "Conception & Policy Foundation",
    description:
      "A national taskforce identified the critical disconnect between laboratory research and commercial industries, proposing a dedicated statutory commercialisation authority.",
  },
  {
    year: "2021",
    title: "Cabinet Approval & Charter",
    description:
      "Government endorsement ratified the NIRDC charter, aligning national R&D agendas with industrial revival and intellectual property protections.",
  },
  {
    year: "2022",
    title: "Inaugural Research-Investor Summit",
    description:
      "NIRDC hosted Sri Lanka's first tripartite innovation summit connecting 50+ leading researchers with top venture capitalists and corporate leaders.",
  },
  {
    year: "2023",
    title: "Digital Commercialisation Portal Launch",
    description:
      "Deployment of the integrated digital portal allowing researchers nationwide to submit proposals and access automated peer-review workflows.",
  },
  {
    year: "2024",
    title: "Global Venture Acceleration",
    description:
      "Establishment of international IP cross-licensing partnerships and cross-border innovation corridors to take Sri Lankan technologies global.",
  },
  {
    year: "2025 & Beyond",
    title: "Renaissance Era Expansion",
    description:
      "Scaling up state-of-the-art regional incubation centers and multi-million-dollar co-investment funds across emerging high-tech domains.",
  },
];

const HistoryPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "en";

  const [dbMilestones, setDbMilestones] = useState<HistoryMilestoneData[]>([]);

  useEffect(() => {
    let isMounted = true;
    aboutUsContentApi
      .getPublicMilestones()
      .then((res) => {
        if (isMounted && res?.data && Array.isArray(res.data) && res.data.length > 0) {
          setDbMilestones(res.data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const items =
    dbMilestones.length > 0
      ? dbMilestones.map((m) => ({
          year: m.year,
          title: getMultiLangText(m.title, currentLang),
          description: getMultiLangText(m.description, currentLang),
        }))
      : defaultMilestones;

  return (
    <div className={(embedded ? "" : "min-h-screen ") + "bg-[#F5F6F8] text-[#0F172A]"}>
      <PublicPageHero
        variant={embedded ? "section" : "hero"}
        badge={t("history.badge", "Institutional Background & Journey")}
        title={t("history.title", "Our History")}
        subtitle={t(
          "history.subtitle",
          "From vision to national impact: The journey of NIRDC in transforming Sri Lanka's research ecosystem into commercial realities."
        )}
        breadcrumbs={[
          { label: t("header.about", "About"), href: "/about-us" },
          { label: t("history.title", "Our History") },
        ]}
      />

      {/* 1. INSTITUTIONAL BACKGROUND */}
      <section className="py-14 sm:py-18 bg-[#F5F6F8]">
        <div className="pub-container max-w-4xl space-y-8">
          <PublicSectionHeader
            title={t("history.backgroundTitle", "Institutional Background & Genesis")}
          />

          <div className="pub-card border-l-[3px] border-l-[#7B1E4A] p-7 sm:p-10">
            <p className="text-[#475569] leading-relaxed text-sm sm:text-base">
              {t(
                "history.backgroundContent",
                "We are a multidisciplinary team established through a state-sector initiative bringing together scientists, administrators, economists, industrialists, legal experts, and scholars across various disciplines to accelerate the commercialisation of completed or near-completed Research and Development (R&D) in Sri Lanka. Operating under the Presidential Secretariat, our national framework initiates a long-term national R&D mechanism. Headquartered at the Presidential Secretariat, the National Initiative for Research and Development Commercialisation operationalizes government financial funding for near-completed R&D projects, matches completed R&D projects with investors, and assists researchers facing commercialisation hurdles."
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 2. TIMELINE & MILESTONES */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#E5E7EB]">
        <div className="pub-container space-y-12">
          <PublicSectionHeader
            title={t("history.milestonesTitle", "Our Journey & Key Milestones")}
          />

          <div className="max-w-4xl mx-auto">
            <div className="relative border-l-2 border-[#E5E7EB] ml-3 md:ml-40 space-y-6">
              {items.map((item, index) => (
                <div key={index} className="relative pl-7 sm:pl-9">
                  {/* Desktop Year */}
                  <div className="hidden md:flex absolute -left-40 top-5 text-right w-32 justify-end items-center gap-1.5 text-[#7B1E4A]">
                    <Calendar size={14} className="shrink-0" aria-hidden="true" />
                    <span className="text-sm font-extrabold tracking-tight whitespace-nowrap">
                      {item.year}
                    </span>
                  </div>

                  {/* Marker */}
                  <div className="absolute -left-[13px] top-5 w-6 h-6 rounded-[4px] bg-[#FDF2F7] border border-[#7B1E4A] flex items-center justify-center text-[#7B1E4A] z-10">
                    <CheckCircle2 size={13} aria-hidden="true" />
                  </div>

                  {/* Mobile Year */}
                  <div className="md:hidden mb-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-xs font-bold text-[#7B1E4A] bg-[#FDF2F7] border border-[#F3D6E4]">
                      <Calendar size={12} className="shrink-0" aria-hidden="true" />
                      <span>{item.year}</span>
                    </span>
                  </div>

                  {/* Milestone Card */}
                  <div className="pub-card p-6 space-y-2 hover:border-[#D6B6C6] transition-colors">
                    <h3 className="text-base sm:text-lg font-bold flex items-center gap-2 text-[#0F172A]">
                      <Flag size={16} className="text-[#7B1E4A] shrink-0" aria-hidden="true" />
                      <span>{item.title}</span>
                    </h3>
                    <p className="text-[#475569] text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HistoryPage;
