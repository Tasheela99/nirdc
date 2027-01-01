import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ExternalLink } from "lucide-react";
import homePageContentApi, { PartnerCardData } from "@/api/HomePageContentApi";

const QuickLinksSection: React.FC = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "en";
  const langKey: "en" | "si" | "ta" = currentLang.startsWith("si")
    ? "si"
    : currentLang.startsWith("ta")
    ? "ta"
    : "en";

  const [partnerCards, setPartnerCards] = useState<PartnerCardData[]>([]);

  useEffect(() => {
    let isMounted = true;
    homePageContentApi
      .getPartnerCards()
      .then((res) => {
        if (isMounted && res?.data && Array.isArray(res.data) && res.data.length > 0) {
          setPartnerCards(res.data);
        }
      })
      .catch((err) => {
        console.error("Failed to load partner cards:", err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const fallbackCards: PartnerCardData[] = [
    {
      _id: "presidents-office",
      title: {
        en: t("quickLinks.presidentsOffice.title", "President's Office"),
        si: "ජනාධිපති කාර්යාලය",
        ta: "ஜனாதிபதி செயலகம்",
      },
      description: { en: "", si: "", ta: "" },
      logoUrl: "/presidentsoffice_logo.png",
      linkUrl: "https://www.presidentsoffice.gov.lk/",
      order: 1,
      isActive: true,
    },
    {
      _id: "clean-sri-lanka",
      title: {
        en: t("quickLinks.cleanSriLanka.title", "Clean Sri Lanka"),
        si: "ක්ලීන් ශ්‍රී ලංකා",
        ta: "Clean Sri Lanka",
      },
      description: { en: "", si: "", ta: "" },
      logoUrl: "/cleansrilanka_logo.webp",
      linkUrl: "https://www.cleansrilanka.gov.lk/",
      order: 2,
      isActive: true,
    },
    {
      _id: "prajashakthi",
      title: {
        en: t("quickLinks.prajashakthi.title", "Prajashakthi"),
        si: "ප්‍රජාශක්ති",
        ta: "பிரஜாசக்தி",
      },
      description: { en: "", si: "", ta: "" },
      logoUrl: "/praajashakthi_logo.webp",
      linkUrl: "https://www.prajashakthi.gov.lk/",
      order: 3,
      isActive: true,
    },
  ];

  const displayCards = partnerCards.length > 0 ? partnerCards : fallbackCards;

  return (
    <div id="quick-links-section" className="w-full" aria-label="Partner Institutions">
      <div className="pub-editorial-grid grid-cols-1 md:grid-cols-3">
        {displayCards.map((card, i) => {
          const title =
            (typeof card.title === "string" ? card.title : card.title?.[langKey]) ||
            (typeof card.title === "object"
              ? card.title?.en || card.title?.si || card.title?.ta
              : "") ||
            "";
          const key = card._id || `partner-card-${i}`;

          const isCleanSriLanka =
            Boolean(card.linkUrl && card.linkUrl.toLowerCase().includes("clean")) ||
            Boolean(card.logoUrl && card.logoUrl.toLowerCase().includes("clean")) ||
            Boolean(card._id && String(card._id).toLowerCase().includes("clean")) ||
            title.toLowerCase().includes("clean") ||
            title.includes("ක්ලීන්") ||
            title.includes("க்ளீன்");

          return (
            <a
              key={key}
              href={card.linkUrl || "#"}
              target={card.linkUrl && card.linkUrl !== "#" ? "_blank" : undefined}
              rel={card.linkUrl && card.linkUrl !== "#" ? "noopener noreferrer" : undefined}
              aria-label={title}
              className="group bg-white hover:bg-[#F8FAFC] px-6 py-5 flex items-center gap-4 transition-colors no-underline"
            >
              <div
                className={`w-16 h-11 rounded-[4px] flex items-center justify-center shrink-0 p-1.5 border ${
                  isCleanSriLanka
                    ? "bg-[#1B4332] border-[#2D6A4F]"
                    : "bg-white border-[#E5E7EB]"
                }`}
              >
                {card.logoUrl ? (
                  <img
                    src={isCleanSriLanka ? "/cleansrilanka_logo.png" : card.logoUrl}
                    alt={title}
                    className="w-full h-full max-h-8 object-contain"
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement;
                      if (target.src.includes(".webp")) {
                        target.src = target.src.replace(".webp", ".png");
                      } else if (target.src.includes(".png")) {
                        target.src = target.src.replace(".png", ".webp");
                      }
                    }}
                  />
                ) : (
                  <ExternalLink className="w-5 h-5 text-slate-400" aria-hidden="true" />
                )}
              </div>

              <span className="text-sm sm:text-[15px] font-bold text-[#0F172A] group-hover:text-[#7B1E4A] transition-colors leading-snug">
                {title}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
};

export default QuickLinksSection;
