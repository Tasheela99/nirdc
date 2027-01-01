import React, { useState, useEffect } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import {
  CheckCircle,
  HeartHandshake,
  Shield,
  Sparkles,
  Leaf,
  Users,
  Target,
  Award,
  Zap,
  LucideIcon,
} from "lucide-react";
import aboutUsContentApi, { CoreValueData, getMultiLangText } from "@/api/AboutUsContentApi";
import { useTranslation } from "react-i18next";

const iconMap: Record<string, LucideIcon> = {
  Sparkles,
  Shield,
  HeartHandshake,
  CheckCircle,
  Leaf,
  Users,
  Target,
  Award,
  Zap,
};

const defaultCoreValues = [
  {
    icon: "Sparkles",
    title: "Excellence in Innovation",
    description:
      "We champion world-class standards in scientific research, product design, and commercial deployment, refusing mediocrity at every stage.",
  },
  {
    icon: "Shield",
    title: "Uncompromising Integrity",
    description:
      "We operate with total transparency, ethical stewardship, and strict meritocracy in all reviews, partnerships, and grant disbursements.",
  },
  {
    icon: "HeartHandshake",
    title: "Tripartite Collaboration",
    description:
      "We believe real breakthroughs happen when academia, private capital, and government institutions co-create with mutual respect and shared ownership.",
  },
  {
    icon: "CheckCircle",
    title: "Measurable Impact",
    description:
      "Our success is defined not by papers published, but by patents licensed, industries revitalized, and high-quality jobs generated.",
  },
  {
    icon: "Leaf",
    title: "Environmental Sustainability",
    description:
      "We prioritize circular economic solutions, clean technologies, and eco-conscious engineering that preserve Sri Lanka's unique natural heritage.",
  },
  {
    icon: "Users",
    title: "Inclusive Empowerment",
    description:
      "We bridge regional divides to ensure innovators across all provinces, universities, and backgrounds have equal access to capital and mentorship.",
  },
];

const ValuesPage: React.FC = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "en";

  const [dbValues, setDbValues] = useState<CoreValueData[]>([]);

  useEffect(() => {
    let isMounted = true;
    aboutUsContentApi
      .getPublicCoreValues()
      .then((res) => {
        if (isMounted && res?.data && Array.isArray(res.data) && res.data.length > 0) {
          setDbValues(res.data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const items =
    dbValues.length > 0
      ? dbValues.map((v) => ({
          icon: v.icon || "Sparkles",
          title: getMultiLangText(v.title, currentLang),
          description: getMultiLangText(v.description, currentLang),
        }))
      : defaultCoreValues;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Who We Are"
        title="Our Values"
        subtitle="The enduring principles that define our culture, guide our decisions, and inspire our dedication to national service."
        breadcrumbs={[
          { label: "About", href: "/about-us" },
          { label: "Our Values" },
        ]}
      />

      <div className="pub-container py-14 sm:py-20">
        <div className="pub-editorial-grid pub-editorial-grid--lift grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {items.map((val, index) => {
            const IconComponent = iconMap[val.icon] || Sparkles;

            return (
              <div key={index} className="pub-editorial-cell pub-editorial-cell--lift flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center mb-5">
                    <IconComponent size={19} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A] mb-2.5">
                    {val.title}
                  </h3>
                  <p className="text-[#475569] text-sm leading-relaxed">
                    {val.description}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#E5E7EB] text-[11px] font-bold uppercase tracking-[0.12em] text-[#7B1E4A]">
                  Principle 0{index + 1}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ValuesPage;
