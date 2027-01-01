import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from "../../../store/UserContext";
import { FileUp, FileCheck, Compass } from "lucide-react";
import { REVIEWER_FEATURES_ENABLED } from "../../../constants/AppConstants";
import { useTranslation } from "react-i18next";
import bannerApi from "../../../api/BannerApi";
import homePageContentApi, { HeroSectionData, MultiLangString } from "@/api/HomePageContentApi";
import hero1 from "../../../assets/hero_01.png";
import hero2 from "../../../assets/hero_02.png";
import hero3 from "../../../assets/hero_03.png";
import mobileHero1 from "../../../assets/mobile_hero_01.jpg";
import mobileHero2 from "../../../assets/mobile_hero_02.jpg";
import mobileHero3 from "../../../assets/mobile_hero_03.jpg";

const fallbackBanners = [hero1, hero2, hero3];
const fallbackMobileBanners = [mobileHero1, mobileHero2, mobileHero3];

const MainBannerPage: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [banners, setBanners] = useState<string[]>(fallbackBanners);
  const [heroData, setHeroData] = useState<HeroSectionData | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { isLoggedIn } = useContext(UserContext);

  const currentLang = i18n.language || "en";
  const langKey: "en" | "si" | "ta" = currentLang.startsWith("si")
    ? "si"
    : currentLang.startsWith("ta")
    ? "ta"
    : "en";

  const getLocalized = (field?: MultiLangString, fallback = ""): string => {
    if (!field) return fallback;
    const current = field[langKey]?.trim();
    if (current) return current;
    const en = field.en?.trim();
    if (en) return en;
    const si = field.si?.trim();
    if (si) return si;
    const ta = field.ta?.trim();
    if (ta) return ta;
    return fallback;
  };

  useEffect(() => {
    let isMounted = true;
    const fetchHeroData = async () => {
      try {
        const response = await homePageContentApi.getHeroSection();
        if (response?.status && response?.data && isMounted) {
          setHeroData(response.data);
          if (Array.isArray(response.data.images) && response.data.images.length > 0) {
            setBanners(response.data.images);
            return;
          }
        }
      } catch (err) {
        console.warn("Could not fetch hero section from homePageContentApi", err);
      }

      try {
        const legacyRes = (await bannerApi.getAllHomepageImages()) as {
          status?: boolean;
          data?: { bannerImages?: string[] };
        };
        if (legacyRes?.status === true && legacyRes.data?.bannerImages && legacyRes.data.bannerImages.length > 0 && isMounted) {
          setBanners(legacyRes.data.bannerImages);
        }
      } catch {
        // Fallback to static images
      }
    };

    fetchHeroData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const badgeText = getLocalized(
    heroData?.preTitle,
    t("banner.badge", "NATIONAL INITIATIVE FOR R&D COMMERCIALISATION")
  );

  const descriptionText = getLocalized(
    heroData?.description,
    t(
      "banner.subtitle",
      "Bridging the gap between groundbreaking research and real-world solutions for Sri Lanka's economic growth and social well-being."
    )
  );

  const renderMainTitle = () => {
    const rawTitle = getLocalized(heroData?.mainTitle, "");

    if (!rawTitle) {
      return (
        <>
          {t("banner.titleLine1", "Transforming Research")}
          <br />
          <span className="text-[#C85A91]">{t("banner.titleLine2", "Into National Impact")}</span>
        </>
      );
    }

    if (rawTitle.includes("\n")) {
      const [first, ...rest] = rawTitle.split("\n");
      return (
        <>
          {first}
          <br />
          <span className="text-[#C85A91]">{rest.join(" ")}</span>
        </>
      );
    }

    const words = rawTitle.trim().split(/\s+/);
    if (words.length <= 2) {
      return (
        <>
          {words[0]}{" "}
          {words[1] && <span className="text-[#C85A91]">{words[1]}</span>}
        </>
      );
    }

    const mid = Math.ceil(words.length / 2);
    const line1 = words.slice(0, mid).join(" ");
    const line2 = words.slice(mid).join(" ");
    return (
      <>
        {line1}
        <br />
        <span className="text-[#C85A91]">{line2}</span>
      </>
    );
  };

  const handleButtonClick = (link?: string, defaultRoute = "/login") => {
    if (!link || !link.trim()) {
      navigate(defaultRoute);
      return;
    }
    const cleanLink = link.trim();
    if (cleanLink.startsWith("/")) {
      navigate(cleanLink);
      return;
    }
    if (cleanLink.startsWith("http://") || cleanLink.startsWith("https://")) {
      try {
        const url = new URL(cleanLink);
        if (
          url.hostname === window.location.hostname ||
          url.hostname === "localhost" ||
          url.hostname.includes("nirdc.gov.lk")
        ) {
          navigate(url.pathname + url.search + url.hash);
          return;
        }
      } catch {
        // invalid URL fallback
      }
      window.open(cleanLink, "_blank", "noopener,noreferrer");
      return;
    }
    navigate(`/${cleanLink}`);
  };

  const isReviewerButton = (link?: string, label?: string) => {
    const linkLower = (link || "").toLowerCase();
    const labelLower = (label || "").toLowerCase();
    return linkLower.includes("reviewer") || labelLower.includes("reviewer");
  };

  const rawCtaItems =
    heroData?.buttons && heroData.buttons.length > 0
      ? heroData.buttons.map((btn, idx) => {
          const isPrimary = idx % 2 === 0;
          return {
            key: btn._id || `hero-btn-${idx}`,
            isPrimary,
            iconUrl: btn.iconUrl,
            link: btn.link,
            enLabel: btn.label?.en || "",
            label: getLocalized(btn.label, isPrimary ? "USER LOGIN" : "REVIEWER REGISTRATION"),
            subLabel: getLocalized(
              btn.subLabel,
              isPrimary ? "I Want To Submit Proposal" : "I Want To Review Proposal"
            ),
            onClick: () =>
              handleButtonClick(btn.link, isPrimary ? "/login" : "/reviewer-registration"),
          };
        })
      : [
          {
            key: "default-login",
            isPrimary: true,
            iconUrl: undefined as string | undefined,
            link: "/login",
            enLabel: "USER LOGIN",
            label: t("banner.userLogin", "USER LOGIN"),
            subLabel: t("banner.submitProposal", "I WANT TO SUBMIT PROPOSAL"),
            onClick: () => navigate("/login"),
          },
          ...(REVIEWER_FEATURES_ENABLED
            ? [
                {
                  key: "default-reviewer",
                  isPrimary: false,
                  iconUrl: undefined as string | undefined,
                  link: "/reviewer-registration",
                  enLabel: "REVIEWER REGISTRATION",
                  label: t("banner.reviewerRegistration", "REVIEWER REGISTRATION"),
                  subLabel: t("banner.reviewProposal", "I WANT TO REVIEW PROPOSAL"),
                  onClick: () => navigate("/reviewer-registration"),
                },
              ]
            : []),
        ];

  const filteredCtaItems = REVIEWER_FEATURES_ENABLED
    ? rawCtaItems
    : rawCtaItems.filter((item) => !isReviewerButton(item.link, item.enLabel || item.label));

  const secondaryExploreCta = {
    key: "explore-proposals",
    isPrimary: false,
    iconUrl: undefined as string | undefined,
    link: "/proposal",
    enLabel: "PROJECT PROPOSALS",
    label:
      langKey === "si"
        ? "ව්‍යාපෘති යෝජනා"
        : langKey === "ta"
        ? "திட்ட முன்மொழிவுகள்"
        : t("banner.exploreProposals", "PROJECT PROPOSALS"),
    subLabel:
      langKey === "si"
        ? "මාර්ගෝපදේශ සහ අවස්ථා බලන්න"
        : langKey === "ta"
        ? "வழிகாட்டுதல்கள் & வாய்ப்புகளைப் பார்க்க"
        : t("banner.exploreProposalsSub", "EXPLORE GUIDELINES & AVENUES"),
    onClick: () => navigate("/proposal"),
  };

  const ctaItems =
    filteredCtaItems.length === 1
      ? [...filteredCtaItems, secondaryExploreCta]
      : filteredCtaItems;

  return (
    <section
      className="relative w-full min-h-[500px] sm:min-h-[540px] lg:min-h-[600px] bg-[#0B1221] overflow-hidden flex items-center"
      aria-label="Hero banner"
    >
      {/* Background photographic slides */}
      {banners.map((banner, index) => {
        const bgImage =
          isMobile && (!heroData?.images || heroData.images.length === 0)
            ? fallbackMobileBanners[index % fallbackMobileBanners.length]
            : banner;
        return (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full bg-cover bg-center sm:bg-right transition-opacity duration-700 ease-in-out ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
            style={{ backgroundImage: `url(${bgImage})` }}
            role="img"
            aria-label={`Banner image ${index + 1}`}
          />
        );
      })}

      {/* Editorial deep navy directional scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #0B1221 0%, rgba(11, 18, 33, 0.94) 44%, rgba(11, 18, 33, 0.62) 74%, rgba(11, 18, 33, 0.42) 100%)",
        }}
      />

      <div className="relative z-10 pub-container w-full pt-16 pb-24 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <div className="pub-eyebrow text-slate-300 mb-4">
            <span className="pub-eyebrow-dash" aria-hidden="true" />
            <span>{badgeText}</span>
          </div>

          {/* Display Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold text-white tracking-tight leading-[1.12] mb-5">
            {renderMainTitle()}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base lg:text-[17px] text-slate-300 max-w-xl leading-relaxed whitespace-pre-line mb-8">
            {descriptionText}
          </p>

          {/* Architectural CTA Buttons */}
          {!isLoggedIn && ctaItems.length > 0 && (
            <div
              className={`grid gap-3.5 ${
                ctaItems.length === 1
                  ? "grid-cols-1 max-w-[290px]"
                  : "grid-cols-1 sm:grid-cols-2 max-w-[540px]"
              }`}
            >
              {ctaItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  className={`group flex items-center gap-3.5 px-5 py-4 rounded-[4px] text-left transition-all duration-150 cursor-pointer min-h-[74px] ${
                    item.isPrimary
                      ? "bg-[#7B1E4A] hover:bg-[#63163B] border border-[#96295D] text-white shadow-sm"
                      : "bg-[#0F172A]/70 hover:bg-[#1E293B]/90 border border-white/25 hover:border-white/45 text-white backdrop-blur-xs"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-[4px] flex items-center justify-center shrink-0 ${
                      item.isPrimary
                        ? "bg-white/12 text-pink-100"
                        : "bg-white/10 text-slate-200"
                    }`}
                  >
                    {item.iconUrl ? (
                      <img
                        src={item.iconUrl}
                        alt=""
                        aria-hidden="true"
                        className="w-5 h-5 object-contain"
                      />
                    ) : item.isPrimary ? (
                      <FileUp size={18} strokeWidth={1.8} aria-hidden="true" />
                    ) : item.key === "explore-proposals" ? (
                      <Compass size={18} strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <FileCheck size={18} strokeWidth={1.8} aria-hidden="true" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-white leading-tight">
                      {item.label}
                    </div>
                    {item.subLabel && (
                      <div
                        className={`text-[10px] font-medium uppercase tracking-[0.06em] mt-1 leading-snug ${
                          item.isPrimary ? "text-pink-100/80" : "text-slate-300/85"
                        }`}
                      >
                        {item.subLabel}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Minimal Bar Slide Indicators */}
          {banners.length > 1 && (
            <div className="flex items-center gap-2 mt-10" role="tablist" aria-label="Banner slides">
              {banners.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  role="tab"
                  aria-selected={index === currentIndex}
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-[3px] transition-all duration-200 cursor-pointer ${
                    index === currentIndex
                      ? "w-7 bg-white"
                      : "w-4 bg-white/30 hover:bg-white/55"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default MainBannerPage;
