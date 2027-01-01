import { FC, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Rocket, Package, Briefcase, BookOpen, Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import PublicPageHero from "../../../components/public/PublicPageHero.tsx";
import { PublicSectionHeader } from "../../../components/public/PublicPrimitives.tsx";

const TypewriterText = ({ text, delay = 50 }: { text: string; delay?: number }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setDisplayedText("");
    setIndex(0);
  }, [text]);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text.charAt(index));
        setIndex((prev) => prev + 1);
      }, delay);
      return () => clearTimeout(timeout);
    }
  }, [index, text, delay]);

  const isFinished = index >= text.length;

  return (
    <span>
      {displayedText}
      {!isFinished && (
        <motion.span
          animate={{ opacity: [0, 1, 0] }}
          transition={{ repeat: Infinity, duration: 0.8 }}
          className="inline-block ml-1 w-[2px] h-[1em] bg-[#C85A91] align-middle -mt-1"
        />
      )}
    </span>
  );
};

const StrategicObjectivesScreen: FC = () => {
  const { t } = useTranslation();

  const valuesItems = (t("strategic.values.items", { returnObjects: true }) as {
    key: string;
    value: string;
  }[]) || [];
  const portfolioItems = (t("strategic.gapFilling.portfolioItems", { returnObjects: true }) as string[]) || [];
  const riskItems = (t("strategic.gapFilling.riskItems", { returnObjects: true }) as string[]) || [];
  const investorMatchingItems =
    (t("strategic.investorMatching.items", { returnObjects: true }) as string[]) || [];
  const knowledgeItems = (t("strategic.knowledge.items", { returnObjects: true }) as string[]) || [];

  const identityCards = [
    {
      title: t("strategic.mission.title"),
      eyebrow: "01",
      icon: Rocket,
      accent: "#6D28D9",
      tint: "#F5F3FF",
      body: <p className="text-sm text-[#475569] leading-relaxed">{t("strategic.mission.content")}</p>,
    },
    {
      title: t("strategic.vision.title"),
      eyebrow: "02",
      icon: Lightbulb,
      accent: "#7B1E4A",
      tint: "#FDF2F7",
      body: <p className="text-sm text-[#475569] leading-relaxed">{t("strategic.vision.content")}</p>,
    },
  ];

  return (
    <div id="strategic-objectives" className="min-h-screen bg-[#F5F6F8]">
      <PublicPageHero
        badge={t("strategic.eyebrow", "STRATEGIC DIRECTION")}
        title={t("strategic.sectionTitle")}
        subtitle={t("strategic.sectionSubtitle")}
        breadcrumbs={[
          { label: t("strategic.sectionTitle") },
        ]}
      />

      {/* Core Identity: Mission, Vision & Values */}
      <section className="py-12 sm:py-16">
        <div className="pub-container space-y-8">
          <PublicSectionHeader
            title={t("strategic.sectionTitle")}
            subtitle={t("strategic.sectionSubtitle")}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {identityCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-white border border-[#E5E7EB] rounded-[4px] p-7 sm:p-8 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className="w-10 h-10 rounded-[4px] flex items-center justify-center"
                      style={{ backgroundColor: card.tint, color: card.accent }}
                    >
                      <Icon size={20} strokeWidth={1.75} />
                    </div>
                    <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#94A3B8]">
                      {card.eyebrow}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] mb-3">{card.title}</h3>
                  <div
                    className="w-8 h-[2px] mb-4"
                    style={{ backgroundColor: card.accent }}
                    aria-hidden="true"
                  />
                  {card.body}
                </div>
              );
            })}
          </div>

          {/* Values Card */}
          <div className="bg-white border border-[#E5E7EB] rounded-[4px] p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] text-[#7B1E4A] flex items-center justify-center">
                <Heart size={20} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#0F172A]">{t("strategic.values.title")}</h3>
                <p className="text-xs text-[#64748B]">{t("strategic.values.summary")}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {valuesItems.map((item, valIdx) => (
                <div
                  key={valIdx}
                  className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-[4px] p-4"
                >
                  <span className="font-bold text-[#7B1E4A] text-xs uppercase tracking-wider block mb-1.5">
                    {item.key}
                  </span>
                  <span className="text-sm text-[#475569] block leading-relaxed">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Institutional Quote Banner */}
          <div className="relative bg-[#0F172A] border border-slate-800 rounded-[4px] overflow-hidden">
            <div className="h-[3px] w-full bg-[#7B1E4A]" aria-hidden="true" />
            <div className="py-10 sm:py-12 px-6 sm:px-10 text-center">
              <blockquote className="text-lg sm:text-2xl text-white italic font-medium max-w-3xl mx-auto leading-relaxed min-h-[72px] flex items-center justify-center">
                <TypewriterText text={t("strategic.quote")} delay={40} />
              </blockquote>
            </div>
          </div>

          {/* Core Strategy Cards */}
          <div className="space-y-6">
            {/* Gap Filling */}
            <div className="bg-white border border-[#E5E7EB] border-l-[3px] border-l-[#7B1E4A] rounded-[4px] p-7 sm:p-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] text-[#7B1E4A] flex items-center justify-center">
                  <Package size={20} strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0F172A]">
                    {t("strategic.gapFilling.title")}
                  </h3>
                  <p className="text-xs text-[#64748B]">{t("strategic.gapFilling.summary")}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-[4px] p-5">
                  <h4 className="font-bold text-[#0F172A] text-sm mb-3">
                    {t("strategic.gapFilling.portfolioDev")}
                  </h4>
                  <ul className="space-y-2 text-sm text-[#475569]">
                    {portfolioItems.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#7B1E4A] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-[4px] p-5">
                  <h4 className="font-bold text-[#0F172A] text-sm mb-3">
                    {t("strategic.gapFilling.riskProcess")}
                  </h4>
                  <ul className="space-y-2 text-sm text-[#475569]">
                    {riskItems.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#7B1E4A] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Investor Matching & Knowledge */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E5E7EB] rounded-[4px] p-7 sm:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] text-[#7B1E4A] flex items-center justify-center">
                    <Briefcase size={20} strokeWidth={1.75} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A]">
                    {t("strategic.investorMatching.title")}
                  </h3>
                </div>
                <h4 className="font-semibold text-[#0F172A] text-sm mb-3">
                  {t("strategic.investorMatching.heading")}
                </h4>
                <ul className="space-y-2 text-sm text-[#475569]">
                  {investorMatchingItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#7B1E4A] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-[4px] p-7 sm:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-[4px] bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center">
                    <BookOpen size={20} strokeWidth={1.75} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A]">
                    {t("strategic.knowledge.title")}
                  </h3>
                </div>
                <h4 className="font-semibold text-[#0F172A] text-sm mb-3">
                  {t("strategic.knowledge.heading")}
                </h4>
                <ul className="space-y-2 text-sm text-[#475569]">
                  {knowledgeItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#6D28D9] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default StrategicObjectivesScreen;
