import { FC, lazy, Suspense, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PublicPageHero from "@/components/public/PublicPageHero";

const IntroductionPage = lazy(() => import("./about/IntroductionPage.tsx"));
const HistoryPage = lazy(() => import("./about/HistoryPage.tsx"));
const DirectorMessagePage = lazy(() => import("./about/DirectorMessagePage.tsx"));
const TeamPage = lazy(() => import("./about/TeamPage.tsx"));
const OrganizationalStructurePage = lazy(() => import("./about/OrganizationalStructurePage.tsx"));

const SectionFallback = () => <div className="h-96 bg-[#F5F6F8] animate-pulse" />;

const AboutPage: FC = () => {
  const { t } = useTranslation();
  const { hash } = useLocation();

  const sections = [
    { id: "introduction", label: t("header.aboutIntroduction", "Introduction"), Component: IntroductionPage },
    { id: "history", label: t("history.title", "Our History"), Component: HistoryPage },
    { id: "director-message", label: t("header.aboutDirectorMessage", "Director Message"), Component: DirectorMessagePage },
    { id: "team", label: t("header.aboutTeam", "Our Team"), Component: TeamPage },
    { id: "organizational-structure", label: t("header.aboutOrganizationalStructure", "Organizational Structure"), Component: OrganizationalStructurePage },
  ];

  useEffect(() => {
    if (!hash) return;
    const timer = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 400);
    return () => clearTimeout(timer);
  }, [hash]);

  return (
    <main className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge={t("header.about", "About")}
        title={t("header.about", "About Us")}
        subtitle={t(
          "about.pageSubtitle",
          "Who we are, where we came from, and the people driving research commercialisation in Sri Lanka."
        )}
        breadcrumbs={[{ label: t("header.about", "About Us") }]}
      />

      {/* Crisp Sticky Section Navigation */}
      <nav
        aria-label="About sections"
        className="sticky top-[68px] md:top-[76px] z-30 bg-white border-b border-[#E5E7EB]"
      >
        <div className="pub-container flex items-center gap-1 overflow-x-auto no-scrollbar py-2.5">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="whitespace-nowrap px-3.5 py-2 rounded-[4px] text-xs sm:text-sm font-semibold text-[#475569] hover:text-[#7B1E4A] hover:bg-[#FDF2F7] transition-colors"
            >
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      {sections.map(({ id, Component }, index) => (
        <section
          key={id}
          id={id}
          className={`scroll-mt-32 ${index > 0 ? "border-t border-[#E5E7EB]" : ""}`}
        >
          <Suspense fallback={<SectionFallback />}>
            <Component embedded />
          </Suspense>
        </section>
      ))}
    </main>
  );
};

export default AboutPage;
