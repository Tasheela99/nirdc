import { FC, ReactNode } from "react";
import logo from "../../assets/NIRDC-logo-SVG.svg";
import defaultHero from "../../assets/auth/auth-login-user.jpg";
import { useTranslation } from "react-i18next";

export interface PublicAuthLayoutProps {
  title: string;
  subtitle?: string;
  brandingHeading?: string;
  brandingText?: string;
  heroImage?: string;
  badgeText?: string;
  maxWidthClass?: string;
  leftWidthClass?: string;
  rightWidthClass?: string;
  children: ReactNode;
}

const PublicAuthLayout: FC<PublicAuthLayoutProps> = ({
  title,
  subtitle,
  brandingHeading,
  brandingText,
  heroImage = defaultHero,
  badgeText,
  maxWidthClass = "max-w-md",
  leftWidthClass = "lg:w-[46%]",
  rightWidthClass = "lg:w-[54%]",
  children,
}) => {
  const { t, i18n } = useTranslation();
  const activeLang = (i18n.language || "en").split("-")[0].toLowerCase();
  const heading = brandingHeading || t("auth.brandName", "National Initiative for R&D Commercialisation");
  const text =
    brandingText ||
    t("auth.brandText", "Empowering researchers, innovators, and investors across Sri Lanka.");
  const badge = badgeText || "NIRDC PORTAL";

  return (
    <div
      data-lang={activeLang}
      className="nirdc-auth flex-1 w-full flex flex-col lg:flex-row lg:min-h-[calc(100vh-76px)] bg-[#F5F6F8] overflow-x-clip"
    >
      {/* Left Side: Institutional Navy Visual Panel (Desktop) */}
      <div
        className={`hidden lg:flex ${leftWidthClass} relative overflow-hidden bg-[#0F172A] select-none self-stretch border-r border-slate-800`}
      >
        <img
          src={heroImage}
          alt="NIRDC Portal"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(155deg, rgba(15, 23, 42, 0.94) 0%, rgba(15, 23, 42, 0.80) 55%, rgba(123, 30, 74, 0.52) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[3px] bg-[#7B1E4A]"
        />

        <div className="relative z-10 flex flex-col justify-between h-full p-10 xl:p-14 text-white w-full">
          <div>
            <div className="inline-block bg-white keep-light-surface px-4 py-2.5 rounded-[4px] shadow-sm">
              <img src={logo} alt="NIRDC Logo" className="h-9 w-auto object-contain" />
            </div>
          </div>

          <div className="max-w-lg my-auto py-8">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-300 mb-4">
              <span className="inline-block w-6 h-[2px] bg-[#C85A91]" aria-hidden="true" />
              <span>{badge}</span>
            </div>
            <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-[1.15] mb-4 text-white">
              {heading}
            </h2>
            <p className="text-slate-300 text-sm xl:text-base leading-relaxed">
              {text}
            </p>
          </div>

          <div className="pt-5 border-t border-white/10 text-xs text-slate-400 tracking-wide">
            &copy; {new Date().getFullYear()} National Initiative for Research &amp; Development Commercialisation (NIRDC)
          </div>
        </div>
      </div>

      {/* Right Side: Clean Architectural Form Workspace */}
      <div
        className={`w-full ${rightWidthClass} flex-1 flex flex-col justify-center items-center px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 py-8 sm:py-10 lg:py-14 bg-[#F5F6F8] min-w-0`}
      >
        <div
          className={`w-full ${maxWidthClass} min-w-0 bg-white border border-[#E5E7EB] border-t-[3px] border-t-[#7B1E4A] lg:border-t lg:border-t-[#E5E7EB] rounded-[4px] shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-5 sm:p-7 md:p-8 lg:p-9 xl:p-10`}
        >
          {/* Mobile / Tablet Eyebrow Badge */}
          <div className="lg:hidden mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-block w-5 h-[2px] bg-[#7B1E4A]" aria-hidden="true" />
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B1E4A] break-words">
              {badge}
            </span>
          </div>

          {/* Form Heading */}
          <div className="mb-6 sm:mb-7 text-left">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#0F172A] tracking-tight leading-tight break-words">
              {title}
            </h1>
            <div className="h-[2.5px] w-8 bg-[#7B1E4A] mt-3" aria-hidden="true" />
            {subtitle && (
              <p className="text-[#475569] text-xs sm:text-sm mt-3 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default PublicAuthLayout;
