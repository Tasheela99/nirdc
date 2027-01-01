import React, { useState, useEffect } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import {
  Target,
  TrendingUp,
  Cpu,
  Briefcase,
  GraduationCap,
  Globe,
  Rocket,
  Shield,
  Zap,
  LucideIcon,
} from "lucide-react";
import aboutUsContentApi, { ObjectiveData, getMultiLangText } from "@/api/AboutUsContentApi";
import { useTranslation } from "react-i18next";

const iconMap: Record<string, LucideIcon> = {
  Target,
  TrendingUp,
  Cpu,
  Briefcase,
  GraduationCap,
  Globe,
  Rocket,
  Shield,
  Zap,
};

const defaultObjectivesList = [
  {
    icon: "TrendingUp",
    badge: "Economic Growth",
    title: "Accelerate R&D Commercialisation",
    description:
      "Transition over 200 high-potential university and institute-backed technologies into viable commercial businesses over the next 5 years.",
  },
  {
    icon: "Briefcase",
    badge: "Capital Mobilisation",
    title: "Syndicate Private & Angel Capital",
    description:
      "Unlock LKR 5+ Billion in private enterprise co-investment and venture capital dedicated to Sri Lankan scientific research initiatives.",
  },
  {
    icon: "Cpu",
    badge: "Tech Sovereignty",
    title: "Deep Tech & IP Creation",
    description:
      "Double national patent filings and technology transfer agreements across robotics, renewable energy, pharmaceutical synthesis, and smart agriculture.",
  },
  {
    icon: "GraduationCap",
    badge: "Talent Retention",
    title: "Curb Brain Drain",
    description:
      "Provide lucrative commercialization avenues, grants, and spin-off equity opportunities to keep top scientific and engineering minds in Sri Lanka.",
  },
  {
    icon: "Globe",
    badge: "Global Markets",
    title: "Drive High-Tech Exports",
    description:
      "Enable Sri Lankan high-value manufactured goods and licensed intellectual properties to penetrate premium export destinations worldwide.",
  },
  {
    icon: "Target",
    badge: "Institutional Synergies",
    title: "Foster Quadruple-Helix Innovation",
    description:
      "Unify universities, research institutes, private industry, and state regulatory bodies into one cohesive, frictionless innovation network.",
  },
];

const ObjectivesPage: React.FC = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "en";

  const [dbObjectives, setDbObjectives] = useState<ObjectiveData[]>([]);

  useEffect(() => {
    let isMounted = true;
    aboutUsContentApi
      .getPublicObjectives()
      .then((res) => {
        if (isMounted && res?.data && Array.isArray(res.data) && res.data.length > 0) {
          setDbObjectives(res.data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const items =
    dbObjectives.length > 0
      ? dbObjectives.map((o) => ({
          icon: o.icon || "Target",
          badge: getMultiLangText(o.badge, currentLang, "Strategic Pillar"),
          title: getMultiLangText(o.title, currentLang),
          description: getMultiLangText(o.description, currentLang),
        }))
      : defaultObjectivesList;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="What We Do"
        title="Our Objectives"
        subtitle="Transforming national potential into tangible economic outcomes through defined, time-bound strategic targets."
        breadcrumbs={[
          { label: "About", href: "/about-us" },
          { label: "Our Objectives" },
        ]}
      />

      <div className="pub-container py-14 sm:py-20">
        <div className="pub-editorial-grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const IconComponent = iconMap[item.icon] || Target;

            return (
              <div key={index} className="pub-editorial-cell space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                    <IconComponent size={18} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  {item.badge && (
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7B1E4A]">
                      {item.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug">
                  {item.title}
                </h3>
                <p className="text-[#475569] text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ObjectivesPage;
