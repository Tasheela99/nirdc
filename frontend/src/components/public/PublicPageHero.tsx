import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { useTranslation } from "react-i18next";
import defaultBannerBg from "../../assets/hero_01.png";

export interface PublicBreadcrumbItem {
  label: string;
  href?: string;
}

export interface PublicPageHeroProps {
  title: string;
  subtitle?: string;
  badge?: string;
  breadcrumbs?: PublicBreadcrumbItem[];
  children?: React.ReactNode;
  compact?: boolean;
  /** "section" renders a light editorial in-page heading (used when embedded in /about-us) */
  variant?: "hero" | "section";
  backgroundImage?: string;
}

export const PublicPageHero: React.FC<PublicPageHeroProps> = ({
  title,
  subtitle,
  badge,
  breadcrumbs,
  children,
  compact = false,
  variant = "hero",
  backgroundImage = defaultBannerBg,
}) => {
  const { t } = useTranslation();
  if (variant === "section") {
    return (
      <div className="bg-white pt-14 sm:pt-16 pb-6 sm:pb-8">
        <div className="pub-container text-center max-w-3xl">
          {badge && (
            <div className="pub-eyebrow justify-center text-[#7B1E4A] mb-2.5">
              <span className="pub-eyebrow-dash" aria-hidden="true" />
              <span>{badge}</span>
            </div>
          )}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            {title}
          </h2>
          <div className="pub-section-rule" aria-hidden="true" />
          {subtitle && (
            <p className="mt-4 text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <section
      className={`relative overflow-hidden bg-[#0F172A] text-white border-b border-white/10 ${
        compact ? "py-10 sm:py-12" : "py-12 sm:py-16"
      }`}
    >
      {/* Subtle right-aligned institutional photo with deep navy directional fade */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-right bg-no-repeat opacity-40"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #0F172A 0%, rgba(15, 23, 42, 0.94) 44%, rgba(15, 23, 42, 0.62) 76%, rgba(15, 23, 42, 0.48) 100%)",
        }}
      />

      <div className="relative z-10 pub-container">
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center flex-wrap gap-1.5 text-xs text-slate-300/85 mb-6"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Home size={13} aria-hidden="true" />
              <span>{t("header.home", "Home")}</span>
            </Link>
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <React.Fragment key={`${item.label}-${index}`}>
                  <ChevronRight size={12} className="text-slate-500" aria-hidden="true" />
                  {item.href && !isLast ? (
                    <Link
                      to={item.href}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-white font-medium">{item.label}</span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}

        {/* Thin burgundy dash + uppercase kicker */}
        {badge && (
          <div className="pub-eyebrow text-slate-300 mb-3">
            <span className="pub-eyebrow-dash" aria-hidden="true" />
            <span>{badge}</span>
          </div>
        )}

        {/* Title */}
        <h1
          className={`${
            compact
              ? "text-2xl sm:text-3xl lg:text-4xl"
              : "text-3xl sm:text-4xl lg:text-[42px]"
          } font-extrabold text-white tracking-tight leading-[1.15] max-w-3xl`}
        >
          {title}
        </h1>

        {/* Subtitle */}
        {subtitle && (
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}

        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
};

export default PublicPageHero;
