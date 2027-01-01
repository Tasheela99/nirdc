import React, { useState, useEffect } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import { Quote, Award, CheckCircle } from "lucide-react";
import aboutUsContentApi, { DirectorMessageData, getMultiLangText } from "@/api/AboutUsContentApi";
import { useTranslation } from "react-i18next";

const DirectorMessagePage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "en";

  const [data, setData] = useState<DirectorMessageData | null>(null);

  useEffect(() => {
    let isMounted = true;
    aboutUsContentApi
      .getDirectorMessage()
      .then((res) => {
        if (isMounted && res?.data) {
          setData(res.data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const badge = getMultiLangText(data?.badge, currentLang, "Leadership");
  const title = t('header.aboutDirectorMessage', 'Director Message');
  const quote = getMultiLangText(
    data?.quote,
    currentLang,
    "Sri Lanka possesses world-class minds. Our mission is to provide the institutional bridge that turns those minds into economic powerhouses."
  );
  const directorName = getMultiLangText(data?.directorName, currentLang, "Director General");
  const directorRole = getMultiLangText(
    data?.directorRole,
    currentLang,
    "National Initiative for R&D Commercialisation"
  );
  const directorImage = data?.directorImage;

  const defaultCredentials = [
    "Statutory Apex Authority",
    "Presidential Secretariat Alignment",
  ];
  const credentials =
    data?.credentials && data.credentials.length > 0
      ? data.credentials.map((c) => getMultiLangText(c, currentLang))
      : defaultCredentials;

  const defaultParagraphs = [
    "As we navigate an era of rapid technological shifts and global economic restructuring, Sri Lanka faces a definitive choice: to remain passive consumers of imported technology, or to become proud originators of high-value, exportable innovations.",
    "For decades, our universities, research institutions, and independent inventors have developed exceptional scientific breakthroughs. Yet, too often, these brilliant ideas remained confined to journal publications or dusty laboratory shelves, due to an absence of risk capital, intellectual property expertise, and industry synergy.",
    "The National Initiative for Research and Development Commercialisation (NIRDC) was founded with a singular, resolute mandate: to dismantle these barriers. We are here to ensure that every viable piece of Sri Lankan innovation receives the rigorous validation, seed capital, and commercial guidance needed to build sustainable enterprises.",
    "I warmly invite our researchers, innovators, industrialists, and investors both here and in our global diaspora to join hands with NIRDC. Together, we will spark an innovation renaissance that secures our nation's technological sovereignty and economic prosperity.",
  ];

  const paragraphs =
    data?.paragraphs && data.paragraphs.length > 0
      ? data.paragraphs.map((p) => getMultiLangText(p, currentLang))
      : defaultParagraphs;

  const signoffName = getMultiLangText(data?.signoffName, currentLang, directorName);
  const signoffRole = getMultiLangText(
    data?.signoffRole,
    currentLang,
    "National Initiative for R&D Commercialisation (NIRDC)"
  );

  return (
    <div className={(embedded ? "" : "min-h-screen ") + "bg-[#F5F6F8] text-[#0F172A]"}>
      <PublicPageHero
        variant={embedded ? "section" : "hero"}
        badge={badge}
        title={title}
        subtitle="A personal address from the Director General on our mission to unlock Sri Lanka's intellectual potential."
        breadcrumbs={[
          { label: t("header.about", "About"), href: "/about-us" },
          { label: title },
        ]}
      />

      <div className="pub-container py-14 sm:py-20 space-y-10">
        {/* Quote Callout Card */}
        <div className="pub-card border-l-[3px] border-l-[#7B1E4A] p-7 sm:p-10 relative overflow-hidden">
          <Quote
            aria-hidden="true"
            className="absolute top-6 right-8 text-[#7B1E4A]/10 w-20 h-20 pointer-events-none"
          />
          <div className="relative z-10 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B1E4A] block">
              Director General&apos;s Statement
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#0F172A] leading-snug max-w-4xl">
              &ldquo;{quote}&rdquo;
            </h2>
          </div>
        </div>

        {/* Profile + Letter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 pub-card p-6 sm:p-7 text-center space-y-4">
            <div className="w-32 h-32 mx-auto rounded-[4px] border-2 border-[#F3D6E4] p-1 bg-[#FDF2F7]">
              {directorImage ? (
                <img
                  src={directorImage}
                  alt={directorName}
                  className="w-full h-full rounded-[2px] object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-[2px] bg-[#0F172A] flex items-center justify-center">
                  <span className="text-2xl font-extrabold tracking-wider text-white">NIRDC</span>
                </div>
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">{directorName}</h3>
              <p className="text-[11px] font-bold text-[#7B1E4A] uppercase tracking-[0.12em] mt-1">
                {directorRole}
              </p>
            </div>
            {credentials.length > 0 && (
              <div className="pt-4 border-t border-[#E5E7EB] text-xs text-[#475569] space-y-2.5 text-left">
                {credentials.map((cred, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    {idx === 0 ? (
                      <Award size={15} className="text-[#7B1E4A] shrink-0" aria-hidden="true" />
                    ) : (
                      <CheckCircle size={15} className="text-[#7B1E4A] shrink-0" aria-hidden="true" />
                    )}
                    <span>{cred}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-8 pub-card p-7 sm:p-10 space-y-5 text-[#475569] leading-relaxed text-sm sm:text-base">
            <p className="font-semibold text-[#0F172A]">Ayubowan and warm greetings,</p>
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
            <div className="pt-6 border-t border-[#E5E7EB]">
              <p className="font-bold text-[#0F172A] text-base">{signoffName}</p>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">{signoffRole}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DirectorMessagePage;
