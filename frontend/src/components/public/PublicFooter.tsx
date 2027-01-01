import { FC } from "react";
import { Facebook, Youtube, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../../assets/NIRDC-logo-SVG.svg";
import { useTranslation } from "react-i18next";

const PublicFooter: FC = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { label: t("footer.home", "Home"), href: "/" },
    { label: t("header.proposals", "Project Proposals"), href: "/proposal" },
    { label: t("footer.news", "News"), href: "/all-news" },
    { label: t("footer.announcements", "Announcements"), href: "/announcements" },
    { label: t("footer.aboutUs", "About Us"), href: "/about-us" },
    { label: t("footer.contactUs", "Contact Us"), href: "/contact-us" },
    { label: t("footer.privacyPolicy", "Privacy Policy"), href: "/privacy-policy" },
  ];

  const socials = [
    {
      icon: Facebook,
      href: "https://www.facebook.com/profile.php?id=61570984992776",
      label: "Facebook",
    },
    {
      icon: Youtube,
      href: "https://www.youtube.com/@NIRDC",
      label: "YouTube",
    },
    {
      icon: Linkedin,
      href: "https://www.linkedin.com/company/national-initiative-for-research-and-development-commercialization/",
      label: "LinkedIn",
    },
  ];

  return (
    <footer className="pub-footer relative z-10" role="contentinfo">
      <div className="pub-container py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              to="/"
              aria-label="NIRDC Home"
              className="inline-block bg-white px-4 py-2.5 rounded-[4px] shadow-xs"
            >
              <img src={logo} alt="NIRDC Sri Lanka Logo" className="h-10 w-auto object-contain" />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              {t("footer.brandDescription")}
            </p>
          </div>

          {/* Connect with Us */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              {t("footer.connectWithUs", t("footer.contactUs", "Connect With Us"))}
            </h3>
            <div className="space-y-3.5 text-sm text-slate-400">
              <div className="flex items-start gap-3">
                <MapPin size={15} className="mt-1 shrink-0 text-[#C85A91]" aria-hidden="true" />
                <address className="not-italic leading-relaxed whitespace-pre-line">
                  {t("footer.address")}
                </address>
              </div>
              <a
                href="mailto:nirdc@presidentsoffice.lk"
                className="flex items-center gap-3 hover:text-white transition-colors"
              >
                <Mail size={15} className="shrink-0 text-[#C85A91]" aria-hidden="true" />
                <span>nirdc@presidentsoffice.lk</span>
              </a>
              <a
                href="tel:+94112354354"
                className="flex items-center gap-3 hover:text-white transition-colors"
              >
                <Phone size={15} className="shrink-0 text-[#C85A91]" aria-hidden="true" />
                <span>{t("footer.phone", "+94 (0)11 2354 354")}</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              {t("footer.quickLinks", "Quick Links")}
            </h3>
            <nav className="flex flex-col space-y-2.5" aria-label="Footer navigation">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="text-sm text-slate-400 hover:text-white transition-colors w-fit"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Follow Us */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              {t("footer.followUs", "Follow Us")}
            </h3>
            <div className="flex items-center gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pub-footer-social"
                  aria-label={`Follow us on ${social.label}`}
                >
                  <social.icon size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/10">
        <div className="pub-container py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            &copy; {currentYear} {t("footer.copyright")}
          </p>
          <a
            href="https://presidentsoffice.gov.lk/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-300 transition-colors"
          >
            {t("footer.poweredBy")}
          </a>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
