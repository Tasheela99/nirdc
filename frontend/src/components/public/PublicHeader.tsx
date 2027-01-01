import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronDown,
  FilePlus,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import logo from "../../assets/NIRDC-logo-SVG.svg";
import emblem from "../../assets/Emblem_of_Sri_Lanka.svg";
import { REVIEWER_FEATURES_ENABLED, USER_ROLE } from "@/constants/AppConstants";
import UserContext from "@/store/UserContext.tsx";
import DarkModeContext from "@/store/DarkModeContext.tsx";
import { useLanguage } from "@/store/LanguageContext";
import ChangePasswordDialog from "./PublicChangePasswordDialog";
import aboutUsContentApi from "@/api/AboutUsContentApi";

interface IUserInfo {
  role: string;
  email: string;
  userName?: string;
}

const PublicLanguageMenu: React.FC<{ onOpen?: () => void; isMobile?: boolean }> = ({
  onOpen,
  isMobile = false,
}) => {
  const { languageOptions, currentLanguageOption, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onDocMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (isMobile) {
    return (
      <div className="flex items-center gap-2" role="group" aria-label="Language">
        <Globe size={16} className="text-[#475569] shrink-0" aria-hidden="true" />
        <div className="flex items-center gap-1.5">
          {languageOptions.map((lang) => {
            const active = currentLanguageOption.code === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                aria-label={`Switch to ${lang.nativeName}`}
                aria-pressed={active}
                className={`min-h-[40px] min-w-[44px] px-3 rounded-[4px] text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-[#7B1E4A] border-[#7B1E4A] text-white"
                    : "bg-white border-[#D1D5DB] text-[#334155] hover:border-[#7B1E4A] hover:text-[#7B1E4A]"
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next) onOpen?.();
            return next;
          });
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Change language (current: ${currentLanguageOption.nativeName})`}
        className="pub-lang-btn"
      >
        <Globe size={15} className="shrink-0 text-[#475569]" aria-hidden="true" />
        <span>{currentLanguageOption.label}</span>
      </button>

      {open && (
        <div role="menu" className="pub-menu-panel pub-menu-panel--anchored w-44">
          {languageOptions.map((lang) => {
            const active = currentLanguageOption.code === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="menuitem"
                data-active={active ? "true" : undefined}
                onClick={() => {
                  setLanguage(lang.code);
                  setOpen(false);
                }}
                className="pub-menu-item"
              >
                <span>{lang.nativeName}</span>
                <span className="text-xs font-mono opacity-75">{lang.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PublicUserMenu: React.FC<{
  userInfo: IUserInfo;
  handleLogout: () => void;
  onNavigate?: (path: string) => void;
  isMobile?: boolean;
  onOpen?: () => void;
}> = ({ userInfo, handleLogout, onNavigate, isMobile = false, onOpen }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const isStaff =
    userInfo?.role === USER_ROLE.ADMIN ||
    userInfo?.role === USER_ROLE.SUPER_ADMIN ||
    userInfo?.role === USER_ROLE.DIRECTOR ||
    (REVIEWER_FEATURES_ENABLED && userInfo?.role === USER_ROLE.REVIEWER);

  const goTo = (path: string) => {
    setOpen(false);
    if (onNavigate) {
      onNavigate(path);
    } else {
      navigate(path);
    }
  };

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const initial = (userInfo?.userName?.[0] || "U").toUpperCase();

  if (isMobile) {
    return (
      <div className="pt-3 mt-3 border-t border-[#E5E7EB] space-y-1">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-9 h-9 rounded-[4px] bg-[#7B1E4A] text-white flex items-center justify-center text-sm font-bold shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#0F172A] truncate">
              {userInfo?.userName || "User"}
            </p>
            <p className="text-xs text-[#64748B] truncate">{userInfo?.email}</p>
          </div>
        </div>
        {isStaff ? (
          <button
            type="button"
            onClick={() => goTo("/dashboard")}
            className="pub-mobile-link !justify-start"
          >
            <LayoutDashboard size={15} className="shrink-0 text-[#7B1E4A]" aria-hidden="true" />
            <span>{t("header.dashboard")}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => goTo("/view-my-proposals")}
              className="pub-mobile-link !justify-start"
            >
              <LayoutDashboard size={15} className="shrink-0 text-[#7B1E4A]" aria-hidden="true" />
              <span>{t("proposal.viewMyProposals")}</span>
            </button>
            <button
              type="button"
              onClick={() => goTo("/applications")}
              className="pub-mobile-link !justify-start"
            >
              <FilePlus size={15} className="shrink-0 text-[#475569]" aria-hidden="true" />
              <span>{t("proposal.submitNewProposal")}</span>
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setShowChangePassword(true)}
          className="pub-mobile-link !justify-start"
        >
          <Lock size={15} className="shrink-0 text-[#475569]" aria-hidden="true" />
          <span>{t("header.changePassword")}</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="pub-mobile-link !justify-start !text-red-700 hover:!bg-red-50"
        >
          <LogOut size={15} className="shrink-0" aria-hidden="true" />
          <span>{t("header.logout")}</span>
        </button>
        <ChangePasswordDialog
          open={showChangePassword}
          onClose={() => setShowChangePassword(false)}
        />
      </div>
    );
  }

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next) onOpen?.();
            return next;
          });
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t("header.userMenu", "User menu")}
        className="inline-flex items-center gap-2 h-10 px-2.5 rounded-[4px] border border-[#D1D5DB] bg-white hover:border-[#7B1E4A] transition-colors"
      >
        <span className="w-7 h-7 rounded-[4px] bg-[#7B1E4A] text-white flex items-center justify-center text-xs font-bold shrink-0">
          {initial}
        </span>
        <span className="hidden xl:inline text-xs font-semibold text-[#0F172A] max-w-[110px] truncate">
          {userInfo?.userName || "User"}
        </span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`text-[#64748B] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div role="menu" className="pub-menu-panel pub-menu-panel--anchored w-56">
          <div className="px-3.5 py-2.5 border-b border-[#E5E7EB]">
            <p className="text-sm font-semibold text-[#0F172A] truncate">
              {userInfo?.userName || "User"}
            </p>
            <p className="text-xs text-[#64748B] truncate">{userInfo?.email}</p>
          </div>
          <div className="pt-1">
            {isStaff ? (
              <button
                type="button"
                role="menuitem"
                onClick={() => goTo("/dashboard")}
                className="pub-menu-item !justify-start"
              >
                <LayoutDashboard size={15} className="shrink-0 text-[#7B1E4A]" aria-hidden="true" />
                <span>{t("header.dashboard")}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => goTo("/view-my-proposals")}
                  className="pub-menu-item !justify-start"
                >
                  <LayoutDashboard size={15} className="shrink-0 text-[#7B1E4A]" aria-hidden="true" />
                  <span>{t("proposal.viewMyProposals")}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => goTo("/applications")}
                  className="pub-menu-item !justify-start"
                >
                  <FilePlus size={15} className="shrink-0" aria-hidden="true" />
                  <span>{t("proposal.submitNewProposal")}</span>
                </button>
              </>
            )}
            <div className="my-1 border-t border-[#E5E7EB]" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setShowChangePassword(true);
                setOpen(false);
              }}
              className="pub-menu-item !justify-start"
            >
              <Lock size={15} className="shrink-0" aria-hidden="true" />
              <span>{t("header.changePassword")}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                handleLogout();
                setOpen(false);
              }}
              className="pub-menu-item !justify-start !text-red-700 hover:!bg-red-50"
            >
              <LogOut size={15} className="shrink-0" aria-hidden="true" />
              <span>{t("header.logout")}</span>
            </button>
          </div>
        </div>
      )}

      <ChangePasswordDialog
        open={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />
    </div>
  );
};

const PublicHeader: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo, isLoggedIn, resetUserInfo } = useContext(UserContext);
  const { isDark, toggleDarkMode } = useContext(DarkModeContext);

  const isAdmin =
    userInfo?.role === USER_ROLE.ADMIN || userInfo?.role === USER_ROLE.SUPER_ADMIN;
  const isDirector = userInfo?.role === USER_ROLE.DIRECTOR;

  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutExpanded, setAboutExpanded] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuDrawerRef = useRef<HTMLElement>(null);

  const [aboutNavConfig, setAboutNavConfig] = useState<Record<string, boolean>>({
    introduction: true,
    history: true,
    directorMessage: true,
    team: true,
    organizationalStructure: true,
  });

  useEffect(() => {
    let mounted = true;
    aboutUsContentApi
      .getNavConfig()
      .then((res) => {
        if (mounted && res?.data) {
          setAboutNavConfig((prev) => ({ ...prev, ...res.data }));
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const visibleAboutItems = useMemo(() => {
    const items = [
      {
        key: "introduction",
        label: t("header.aboutIntroduction", "Introduction"),
        path: "/about-us/introduction",
      },
      {
        key: "history",
        label: t("header.aboutHistory", "Our History"),
        path: "/about-us/history",
      },
      {
        key: "directorMessage",
        label: t("header.aboutDirectorMessage", "Director Message"),
        path: "/about-us/director-message",
      },
      {
        key: "team",
        label: t("header.aboutTeam", "Our Team"),
        path: "/about-us/team",
      },
      {
        key: "organizationalStructure",
        label: t("header.aboutOrganizationalStructure", "Organizational Structure"),
        path: "/about-us/organizational-structure",
      },
    ];
    return items.filter((item) => aboutNavConfig[item.key] !== false);
  }, [t, aboutNavConfig]);

  const hasAbout = visibleAboutItems.length > 0;

  const normalizedPath =
    location.pathname.replace(/^\/(en|si|ta)(?=\/|$)/i, "") || "/";

  const isPathActive = useCallback(
    (path: string) => {
      if (path === "/") return normalizedPath === "/";
      if (path === "/about-us") {
        return normalizedPath === "/about" || normalizedPath.startsWith("/about-us");
      }
      if (path === "/proposal") {
        return (
          normalizedPath === "/proposal" ||
          normalizedPath === "/applications" ||
          normalizedPath.startsWith("/applications/") ||
          normalizedPath === "/view-my-proposals" ||
          normalizedPath.startsWith("/my-proposal/") ||
          normalizedPath.startsWith("/investor-application/") ||
          normalizedPath.startsWith("/research-investment-application/") ||
          normalizedPath.startsWith("/research-proposal-application/")
        );
      }
      if (path === "/downloads") {
        return (
          normalizedPath.startsWith("/downloads") ||
          normalizedPath.startsWith("/resources")
        );
      }
      return normalizedPath === path || normalizedPath.startsWith(path);
    },
    [normalizedPath]
  );

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setAboutExpanded(false);
  }, [location.pathname]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !menuButtonRef.current?.contains(target) &&
        !menuDrawerRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    resetUserInfo();
    navigate("/");
  };

  return (
    <header className="pub-header" role="banner">
      <div className="pub-header-inner">
        {/* Left: Emblem + NIRDC Logo */}
        <Link
          to="/"
          className="pub-brand"
          aria-label="NIRDC Home"
          onClick={() => setMenuOpen(false)}
        >
          <img src={emblem} alt="Sri Lanka emblem" className="pub-brand-emblem" />
          <img src={logo} alt="NIRDC" className="pub-brand-logo" />
        </Link>

        {/* Right: Theme Toggle + Language Switcher + Login / User + Consistent Nav Dropdown Button */}
        <div className="pub-header-actions">
          <div className="pub-header-actions pub-actions-inline">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="pub-theme-btn"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? (
                <Sun size={17} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Moon size={17} strokeWidth={2} aria-hidden="true" />
              )}
            </button>

            <PublicLanguageMenu onOpen={() => setMenuOpen(false)} />

            {!isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/login");
                }}
                className="pub-login-btn"
              >
                <span>{t("header.login", "Login")}</span>
                <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </button>
            ) : (
              <>
                {(isAdmin || isDirector) && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/dashboard");
                    }}
                    className="pub-btn-subtle !min-h-[40px] !py-0"
                  >
                    {t("header.dashboard", "Dashboard")}
                  </button>
                )}
                <PublicUserMenu
                  userInfo={userInfo}
                  handleLogout={handleLogout}
                  onOpen={() => setMenuOpen(false)}
                />
              </>
            )}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="pub-hamburger-btn"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="pub-mobile-nav"
          >
            {menuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Overlay Navigation Dropdown (consistent across EN, SI, TA — never pushes page down) */}
        {menuOpen && (
          <nav
            ref={menuDrawerRef}
            id="pub-mobile-nav"
            aria-label="Main"
            className="pub-mobile-drawer"
          >
            <div className="px-4 py-3 md:p-3 space-y-1">
              {/* Mobile-only utility bar: Language + Theme Toggle + Login */}
              <div className="md:hidden flex flex-wrap items-center justify-between gap-3 pb-3 mb-2 border-b border-[#E5E7EB] dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <PublicLanguageMenu isMobile />
                  <button
                    type="button"
                    onClick={toggleDarkMode}
                    className="pub-theme-btn"
                    aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                    title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  >
                    {isDark ? (
                      <Sun size={17} strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Moon size={17} strokeWidth={2} aria-hidden="true" />
                    )}
                  </button>
                </div>
                {!isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/login");
                    }}
                    className="pub-login-btn"
                  >
                    <span>{t("header.login", "Login")}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                )}
              </div>

              {isLoggedIn && (isAdmin || isDirector) && (
                <button
                  type="button"
                  onClick={() => {
                    navigate(isAdmin ? "/admin" : "/admin/dashboard");
                    setMenuOpen(false);
                  }}
                  className="pub-mobile-link"
                >
                  <span>{t("header.dashboard", "Dashboard")}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              )}

              <Link
                to="/"
                data-active={isPathActive("/") ? "true" : undefined}
                onClick={() => setMenuOpen(false)}
                className="pub-mobile-link"
              >
                <span>{t("header.home", "Home")}</span>
              </Link>

              {!isAdmin && !isDirector && (
                <>
                  {hasAbout && (
                    <div>
                      <button
                        type="button"
                        data-active={isPathActive("/about-us") ? "true" : undefined}
                        onClick={() => setAboutExpanded((prev) => !prev)}
                        aria-expanded={aboutExpanded}
                        aria-controls="pub-mobile-about-list"
                        className="pub-mobile-link"
                      >
                        <span>{t("header.about", "About")}</span>
                        <ChevronDown
                          size={16}
                          aria-hidden="true"
                          className={`transition-transform ${aboutExpanded ? "rotate-180" : ""}`}
                        />
                      </button>

                      {aboutExpanded && (
                        <div
                          id="pub-mobile-about-list"
                          className="ml-4 pl-3 mt-1 border-l-2 border-[#7B1E4A]/30 space-y-0.5"
                        >
                          {visibleAboutItems.map((item) => (
                            <Link
                              key={item.path}
                              to={item.path}
                              data-active={isPathActive(item.path) ? "true" : undefined}
                              onClick={() => {
                                setAboutExpanded(false);
                                setMenuOpen(false);
                              }}
                              className="pub-mobile-link"
                            >
                              <span>{item.label}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <Link
                    to="/proposal"
                    data-active={isPathActive("/proposal") ? "true" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className="pub-mobile-link"
                  >
                    <span>{t("header.proposals", "Project Proposals")}</span>
                  </Link>

                  <Link
                    to="/services"
                    data-active={isPathActive("/services") ? "true" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className="pub-mobile-link"
                  >
                    <span>{t("header.services", "Functions & Services")}</span>
                  </Link>

                  <Link
                    to="/downloads"
                    data-active={isPathActive("/downloads") ? "true" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className="pub-mobile-link"
                  >
                    <span>{t("header.downloads", "Downloads")}</span>
                  </Link>

                  <Link
                    to="/gallery"
                    data-active={isPathActive("/gallery") ? "true" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className="pub-mobile-link"
                  >
                    <span>{t("header.gallery", "Gallery")}</span>
                  </Link>

                  <Link
                    to="/contact-us"
                    data-active={isPathActive("/contact-us") ? "true" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className="pub-mobile-link"
                  >
                    <span>{t("header.contacts", "Contacts")}</span>
                  </Link>
                </>
              )}

              {isLoggedIn && (
                <div className="md:hidden">
                  <PublicUserMenu
                    userInfo={userInfo}
                    onNavigate={(path) => {
                      setMenuOpen(false);
                      navigate(path);
                    }}
                    handleLogout={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
                    isMobile
                  />
                </div>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default PublicHeader;
