import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Eye, Target } from "lucide-react";
import QuickLinksSection from "./QuickLinksSection";
import PublicComplaintsBar from "./PublicComplaintsBar";
import homePageContentApi, { VisionMissionData } from "@/api/HomePageContentApi";

interface VisionMissionSectionProps {
  showQuickLinks?: boolean;
  showComplaintsBar?: boolean;
  showContactUs?: boolean;
  noBackground?: boolean;
  overlapHero?: boolean;
}

const VisionMissionSection: React.FC<VisionMissionSectionProps> = ({
  showQuickLinks = true,
  showComplaintsBar = true,
  noBackground = false,
  overlapHero = false,
}) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "en";
  const langKey: "en" | "si" | "ta" = currentLang.startsWith("si")
    ? "si"
    : currentLang.startsWith("ta")
    ? "ta"
    : "en";

  const [dbData, setDbData] = useState<VisionMissionData | null>(null);

  useEffect(() => {
    let isMounted = true;
    homePageContentApi
      .getVisionMission()
      .then((res) => {
        if (res?.data && isMounted) {
          setDbData(res.data);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const visionTitle =
    dbData?.vision?.title?.[langKey] ||
    dbData?.vision?.title?.en ||
    t("strategic.vision.title", "Our Vision");
  const visionSummary =
    dbData?.vision?.highlightText?.[langKey] ||
    dbData?.vision?.highlightText?.en ||
    t(
      "strategic.vision.summary",
      "Swift commercialization of national research to drive economic growth and sustainability."
    );
  const visionContent =
    dbData?.vision?.description?.[langKey] ||
    dbData?.vision?.description?.en ||
    t(
      "strategic.vision.content",
      "Immediate impact through the swift commercialization of national research to drive economic growth, enhance social well-being, and promote environmental sustainability."
    );

  const missionTitle =
    dbData?.mission?.title?.[langKey] ||
    dbData?.mission?.title?.en ||
    t("strategic.mission.title", "Our Mission");
  const missionSummary =
    dbData?.mission?.highlightText?.[langKey] ||
    dbData?.mission?.highlightText?.en ||
    t(
      "strategic.mission.summary",
      "Connecting investors with market-ready research solutions through targeted mechanisms."
    );
  const missionContent =
    dbData?.mission?.description?.[langKey] ||
    dbData?.mission?.description?.en ||
    t(
      "strategic.mission.content",
      "To identify completed or near-completed research projects with high commercialization potential, to develop targeted mechanisms to address funding gaps, and to create a dynamic platform that connects investors with market-ready solutions."
    );

  return (
    <section
      id="vision-mission-section"
      className={`w-full flow-root ${
        overlapHero ? "pt-0 pb-12 sm:pb-16" : "py-12 sm:py-16"
      } ${noBackground ? "bg-transparent" : "bg-[#F5F6F8]"}`}
      aria-label="Vision and Mission"
    >
      <div className="pub-container">
        <div
          className={`space-y-6 sm:space-y-8 ${
            overlapHero ? "relative z-20 -mt-8 sm:-mt-12 lg:-mt-14" : ""
          }`}
        >
        {/* Split Architectural Vision & Mission Card */}
        <div
          className={`pub-card relative overflow-hidden ${
            overlapHero ? "shadow-[0_16px_40px_rgba(15,23,42,0.14)] dark:shadow-[0_20px_48px_rgba(0,0,0,0.45)]" : ""
          }`}
        >
          {/* Subtle diagonal hairline divider on desktop matching institutional mockup */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="hidden lg:block pointer-events-none absolute inset-y-6 left-1/2 -translate-x-1/2 w-12 h-[calc(100%-48px)] text-[#E5E7EB]"
          >
            <line
              x1="82"
              y1="0"
              x2="18"
              y2="100"
              stroke="currentColor"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 divide-[#E5E7EB]">
            {/* Vision Column */}
            <div className="p-7 sm:p-10 lg:p-12 lg:pr-14">
              <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center mb-5">
                <Eye size={19} strokeWidth={1.8} aria-hidden="true" />
              </div>

              <h3 className="text-2xl sm:text-[28px] font-extrabold text-[#0F172A] tracking-tight leading-tight mb-4">
                {visionTitle}
              </h3>

              <blockquote className="border-l-[3px] border-[#7B1E4A] pl-4 py-0.5 mb-5">
                <p className="text-sm sm:text-[15px] font-semibold text-[#7B1E4A] leading-snug">
                  &ldquo;{visionSummary}&rdquo;
                </p>
              </blockquote>

              <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
                {visionContent}
              </p>
            </div>

            {/* Mission Column */}
            <div className="p-7 sm:p-10 lg:p-12 lg:pl-14 lg:pt-16">
              <div className="w-10 h-10 rounded-[4px] bg-[#F5F3FF] border border-[#E4DCFE] text-[#6D28D9] flex items-center justify-center mb-5">
                <Target size={19} strokeWidth={1.8} aria-hidden="true" />
              </div>

              <h3 className="text-2xl sm:text-[28px] font-extrabold text-[#0F172A] tracking-tight leading-tight mb-4">
                {missionTitle}
              </h3>

              <blockquote className="border-l-[3px] border-[#6D28D9] pl-4 py-0.5 mb-5">
                <p className="text-sm sm:text-[15px] font-semibold text-[#6D28D9] leading-snug">
                  &ldquo;{missionSummary}&rdquo;
                </p>
              </blockquote>

              <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
                {missionContent}
              </p>
            </div>
          </div>
        </div>

        {/* Public Complaints Action Bar */}
        {showComplaintsBar && !noBackground && <PublicComplaintsBar />}

        {/* Partner Institutions Strip */}
        {showQuickLinks && <QuickLinksSection />}
        </div>
      </div>
    </section>
  );
};

export default VisionMissionSection;
