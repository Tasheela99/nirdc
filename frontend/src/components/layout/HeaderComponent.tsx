import React, { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useLocation } from "react-router-dom";
import logo from "../../assets/NIRDC-logo-SVG.svg";
import emblem from "../../assets/Emblem_of_Sri_Lanka.svg";
import { USER_ROLE } from "../../constants/AppConstants";
import UserContext from "../../store/UserContext.tsx";
import ChangePasswordDialog from "../common/ChangePasswordDialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X, ChevronDown, LogOut, Lock, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../LanguageSwitcher";
import { useLanguage } from "../../store/LanguageContext";
import aboutUsContentApi from "../../api/AboutUsContentApi";
import "./LiquidGlassHeader.css";

interface IUserInfo {
    role: string;
    email: string;
    userName?: string;
    displayName?: string;
    id?: string;
}

interface UserDropdownProps {
    userInfo: IUserInfo;
    handleLogout: () => void;
    isMobile?: boolean;
    overHero?: boolean;
    onOpen?: () => void;
}

const UserDropdown: React.FC<UserDropdownProps> = ({
    userInfo,
    handleLogout,
    isMobile = false,
    overHero = false,
    onOpen,
}) => {
    const { t } = useTranslation();
    const prefersReducedMotion = useReducedMotion();
    const [isOpen, setIsOpen] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && isOpen) {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const getInitial = () => (userInfo?.userName?.[0] || "U").toUpperCase();
    const firstName = userInfo?.userName?.split(" ")[0] || "User";

    const handleToggle = () => {
        setIsOpen((prev) => {
            const next = !prev;
            if (next) onOpen?.();
            return next;
        });
    };

    if (isMobile) {
        return (
            <div
                className={`space-y-1.5 pt-3 mt-2 border-t ${
                    overHero ? "border-white/20" : "border-[#2A1220]/10"
                }`}
            >
                <div className="flex items-center gap-3 px-4 py-2">
                    <div className="w-9 h-9 rounded-full bg-[#7B1E3A] text-white flex items-center justify-center text-sm font-bold shrink-0">
                        {getInitial()}
                    </div>
                    <div className="min-w-0">
                        <p
                            className={`text-sm font-semibold truncate ${
                                overHero ? "text-white" : "text-[#2A1220]"
                            }`}
                        >
                            {userInfo?.userName || "User"}
                        </p>
                        <p
                            className={`text-xs truncate ${
                                overHero ? "text-white/80" : "text-[#3A2C33]"
                            }`}
                        >
                            {userInfo?.email}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    className={`lg-mobile-link ${overHero ? "lg-mobile-link--hero" : "lg-mobile-link--light"} !justify-start gap-2.5`}
                    onClick={() => setShowChangePassword(true)}
                >
                    <Lock size={16} className="shrink-0" aria-hidden="true" />
                    <span>{t("header.changePassword")}</span>
                </button>
                <button
                    type="button"
                    className={`flex items-center gap-2.5 w-full min-h-[44px] text-left px-4 py-2.5 text-sm font-semibold rounded-[14px] transition-colors ${
                        overHero
                            ? "text-[#FAD2D2] hover:bg-white/15"
                            : "text-[#991B1B] hover:bg-red-50/90"
                    }`}
                    onClick={handleLogout}
                >
                    <LogOut size={16} className="shrink-0" aria-hidden="true" />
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
        <div className="relative shrink-0" ref={dropdownRef}>
            <button
                ref={triggerRef}
                type="button"
                onClick={handleToggle}
                className={`inline-flex items-center gap-2 min-h-[44px] rounded-full pl-1.5 pr-3 py-1 transition-colors duration-200 whitespace-nowrap shrink-0 ${
                    overHero
                        ? "bg-white/15 hover:bg-white/25 border border-white/30 text-white"
                        : "bg-white/75 hover:bg-white/95 border border-white/80 text-[#2A1220] shadow-xs"
                }`}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                aria-label={t("header.userMenu", "User menu")}
            >
                <div className="w-8 h-8 rounded-full bg-[#7B1E3A] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    {getInitial()}
                </div>
                <div className="hidden 2xl:flex flex-col items-start text-left max-w-[120px]">
                    <span
                        className={`text-xs font-bold leading-tight truncate w-full ${
                            overHero ? "text-white" : "text-[#2A1220]"
                        }`}
                    >
                        {userInfo?.userName || firstName}
                    </span>
                    {userInfo?.email && (
                        <span
                            className={`text-[11px] leading-tight truncate w-full ${
                                overHero ? "text-white/80" : "text-[#3A2C33]"
                            }`}
                        >
                            {userInfo.email}
                        </span>
                    )}
                </div>
                <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        role="menu"
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: "easeOut" }}
                        className="lg-dropdown-panel w-56"
                    >
                        <div className="px-3.5 py-2.5 border-b border-[#2A1220]/10">
                            <p className="text-sm font-semibold truncate text-[#2A1220]">
                                {userInfo?.userName || "User"}
                            </p>
                            <p className="text-xs truncate text-[#3A2C33]">
                                {userInfo?.email}
                            </p>
                        </div>
                        <div className="pt-1 space-y-0.5">
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setShowChangePassword(true);
                                    setIsOpen(false);
                                }}
                                className="lg-dropdown-item !justify-start"
                            >
                                <Lock size={15} className="shrink-0" aria-hidden="true" />
                                <span>{t("header.changePassword")}</span>
                            </button>
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    handleLogout();
                                    setIsOpen(false);
                                }}
                                className="lg-dropdown-item lg-dropdown-item--danger !justify-start"
                            >
                                <LogOut size={15} className="shrink-0" aria-hidden="true" />
                                <span>{t("header.logout")}</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <ChangePasswordDialog
                open={showChangePassword}
                onClose={() => setShowChangePassword(false)}
            />
        </div>
    );
};

interface PillIndicator {
    left: number;
    top: number;
    width: number;
    height: number;
    visible: boolean;
}

interface AboutPanelCoords {
    top: number;
    left: number;
}

const Header: React.FC = () => {
    const { t, i18n } = useTranslation();
    const { language } = useLanguage();
    const prefersReducedMotion = useReducedMotion();

    const activeLang = (language || i18n.language || "en").split("-")[0].toLowerCase();

    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
    const [aboutPanelCoords, setAboutPanelCoords] = useState<AboutPanelCoords>({
        top: 92,
        left: 16,
    });
    const [mobileAboutDropdownOpen, setMobileAboutDropdownOpen] = useState(false);
    const [hoveredNavKey, setHoveredNavKey] = useState<string | null>(null);
    const [pillStyle, setPillStyle] = useState<PillIndicator>({
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        visible: false,
    });

    const [aboutNavConfig, setAboutNavConfig] = useState<Record<string, boolean>>({
        introduction: true,
        history: true,
        visionMission: true,
        values: true,
        objectives: true,
        responsibilities: true,
        functionsServices: true,
        directorMessage: true,
        team: true,
        organizationalStructure: true,
        downloads: true,
        reportsPublications: true,
        newsletters: true,
    });

    useEffect(() => {
        let isMounted = true;
        aboutUsContentApi
            .getNavConfig()
            .then((res) => {
                if (isMounted && res?.data) {
                    setAboutNavConfig((prev) => ({ ...prev, ...res.data }));
                }
            })
            .catch(() => {});
        return () => {
            isMounted = false;
        };
    }, []);

    const isNavVisible = useCallback(
        (key: string) => aboutNavConfig[key] !== false,
        [aboutNavConfig]
    );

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
        return items.filter((item) => isNavVisible(item.key));
    }, [t, isNavVisible]);

    const hasAnyAboutVisible = visibleAboutItems.length > 0;

    const navigate = useNavigate();
    const { userInfo, isLoggedIn, resetUserInfo } = useContext(UserContext);
    const isAdmin =
        userInfo?.role === USER_ROLE.ADMIN || userInfo?.role === USER_ROLE.SUPER_ADMIN;
    const isDirector = userInfo?.role === USER_ROLE.DIRECTOR;

    const headerRootRef = useRef<HTMLElement>(null);
    const pillRef = useRef<HTMLDivElement>(null);
    const brandRef = useRef<HTMLAnchorElement>(null);
    const actionsContentRef = useRef<HTMLDivElement>(null);
    const measureNavRef = useRef<HTMLDivElement>(null);
    const aboutDropdownRef = useRef<HTMLDivElement>(null);
    const aboutTriggerRef = useRef<HTMLButtonElement | null>(null);
    const aboutPortalRef = useRef<HTMLDivElement | null>(null);
    const aboutItemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
    const pendingAboutFocusRef = useRef<"first" | "last" | null>(null);
    const navRef = useRef<HTMLElement>(null);
    const navItemRefs = useRef<Record<string, HTMLElement | null>>({});

    const location = useLocation();
    const normalizedPath =
        location.pathname.replace(/^\/(en|si|ta)(?=\/|$)/i, "") || "/";

    // Pages that start with a full-bleed dark hero (MainBannerPage or PageHero)
    const hasDarkHero =
        normalizedPath === "/" ||
        normalizedPath === "/about" ||
        normalizedPath.startsWith("/about-us") ||
        normalizedPath.startsWith("/resources") ||
        normalizedPath.startsWith("/contact-us") ||
        normalizedPath.startsWith("/services") ||
        normalizedPath.startsWith("/downloads") ||
        normalizedPath.startsWith("/gallery") ||
        normalizedPath.startsWith("/news") ||
        normalizedPath.startsWith("/announcements") ||
        normalizedPath.startsWith("/blogs");

    const isOverHero = hasDarkHero && !isScrolled;

    // Scroll listener: transition at 80px
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 80);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close mobile menu and dropdowns on route change
    useEffect(() => {
        setIsOpen(false);
        setAboutDropdownOpen(false);
        setHoveredNavKey(null);
    }, [location.pathname]);

    // Close collapsed dropdown if nav expands back to desktop mode
    useEffect(() => {
        if (!isCollapsed) {
            setIsOpen(false);
            setMobileAboutDropdownOpen(false);
        } else {
            setAboutDropdownOpen(false);
        }
    }, [isCollapsed]);

    const handleLogout = () => {
        resetUserInfo();
        navigate("/");
    };

    const closeMenu = useCallback(() => {
        setIsOpen(false);
    }, []);

    const closeAboutDropdown = useCallback((returnFocus = false) => {
        setAboutDropdownOpen(false);
        if (returnFocus) {
            window.requestAnimationFrame(() => {
                aboutTriggerRef.current?.focus();
            });
        }
    }, []);

    const toggleMenu = () => {
        setAboutDropdownOpen(false);
        setIsOpen((prev) => !prev);
    };

    // Position the portaled About panel cleanly 12px below the floating nav pill & horizontally centered on the trigger
    const updateAboutPanelPosition = useCallback(() => {
        const triggerEl = aboutTriggerRef.current;
        if (!triggerEl) return;

        const triggerRect = triggerEl.getBoundingClientRect();
        const pillRect = pillRef.current?.getBoundingClientRect();
        const panelWidth = aboutPortalRef.current?.offsetWidth || 260;

        const baseBottom = pillRect ? Math.max(pillRect.bottom, triggerRect.bottom) : triggerRect.bottom;
        const top = Math.round(baseBottom + 12);

        const centeredLeft = triggerRect.left + triggerRect.width / 2 - panelWidth / 2;
        const maxLeft = Math.max(16, window.innerWidth - panelWidth - 16);
        const clampedLeft = Math.round(Math.max(16, Math.min(centeredLeft, maxLeft)));

        setAboutPanelCoords((prev) =>
            prev.top === top && prev.left === clampedLeft ? prev : { top, left: clampedLeft }
        );
    }, []);

    useLayoutEffect(() => {
        if (!aboutDropdownOpen) return;
        updateAboutPanelPosition();

        const rafId = window.requestAnimationFrame(() => {
            updateAboutPanelPosition();
            if (pendingAboutFocusRef.current === "first") {
                aboutItemRefs.current[0]?.focus();
            } else if (pendingAboutFocusRef.current === "last") {
                aboutItemRefs.current[visibleAboutItems.length - 1]?.focus();
            }
            pendingAboutFocusRef.current = null;
        });

        window.addEventListener("resize", updateAboutPanelPosition);
        window.addEventListener("scroll", updateAboutPanelPosition, { passive: true });
        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener("resize", updateAboutPanelPosition);
            window.removeEventListener("scroll", updateAboutPanelPosition);
        };
    }, [aboutDropdownOpen, updateAboutPanelPosition, isScrolled, activeLang, visibleAboutItems.length]);

    // Click outside & Escape handling (checks both header and portaled About panel)
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const insideHeader = headerRootRef.current?.contains(target) ?? false;
            const insideAboutTrigger = aboutDropdownRef.current?.contains(target) ?? false;
            const insideAboutPortal = aboutPortalRef.current?.contains(target) ?? false;

            if (!insideHeader && !insideAboutPortal) {
                closeMenu();
            }
            if (!insideAboutTrigger && !insideAboutPortal) {
                setAboutDropdownOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (aboutDropdownOpen) {
                    event.preventDefault();
                    closeAboutDropdown(true);
                } else {
                    closeMenu();
                }
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [closeMenu, closeAboutDropdown, aboutDropdownOpen]);

    const handleAboutTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            pendingAboutFocusRef.current = "first";
            setAboutDropdownOpen(true);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            pendingAboutFocusRef.current = "last";
            setAboutDropdownOpen(true);
        } else if (event.key === "Escape" && aboutDropdownOpen) {
            event.preventDefault();
            closeAboutDropdown(true);
        }
    };

    const handleAboutMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const items = aboutItemRefs.current.filter(
            (el): el is HTMLAnchorElement => el !== null
        );
        if (items.length === 0) return;

        const currentIndex = items.findIndex((el) => el === document.activeElement);

        if (event.key === "ArrowDown") {
            event.preventDefault();
            const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
            items[nextIndex]?.focus();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            const prevIndex =
                currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
            items[prevIndex]?.focus();
        } else if (event.key === "Home") {
            event.preventDefault();
            items[0]?.focus();
        } else if (event.key === "End") {
            event.preventDefault();
            items[items.length - 1]?.focus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            closeAboutDropdown(true);
        } else if (event.key === "Tab") {
            setAboutDropdownOpen(false);
        }
    };

    const isPathActive = useCallback(
        (path: string) => {
            if (path === "/") return normalizedPath === "/";
            if (path === "/about-us") {
                return normalizedPath === "/about" || normalizedPath.startsWith("/about-us");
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

    const activeNavKey = (() => {
        if (isPathActive("/")) return "home";
        if (isAdmin || isDirector) return null;
        if (hasAnyAboutVisible && isPathActive("/about-us")) return "about";
        if (isPathActive("/proposal")) return "proposal";
        if (isPathActive("/services")) return "services";
        if (isPathActive("/downloads")) return "downloads";
        if (isPathActive("/gallery")) return "gallery";
        if (isPathActive("/contact-us")) return "contacts";
        return null;
    })();

    // Keep sliding pill on About trigger while its dropdown is open (unless hovering another link)
    const targetPillKey = hoveredNavKey ?? (aboutDropdownOpen ? "about" : activeNavKey);

    // Measure ONLY the trigger link's own box (left, top, width, height) relative to navRef
    const updateSlidingPill = useCallback(() => {
        const navEl = navRef.current;
        if (isCollapsed || !navEl || !targetPillKey) {
            setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
            return;
        }
        const targetEl = navItemRefs.current[targetPillKey];
        if (!targetEl) {
            setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
            return;
        }
        const navRect = navEl.getBoundingClientRect();
        const itemRect = targetEl.getBoundingClientRect();
        if (itemRect.width === 0 || itemRect.height === 0) return;

        setPillStyle({
            left: itemRect.left - navRect.left,
            top: itemRect.top - navRect.top,
            width: itemRect.width,
            height: itemRect.height,
            visible: true,
        });
    }, [isCollapsed, targetPillKey]);

    // Real overflow detection: measure brand + natural nav width + actions vs available pill width
    const checkOverflow = useCallback(() => {
        const rootEl = headerRootRef.current;
        const brandEl = brandRef.current;
        const actionsEl = actionsContentRef.current;
        const measureEl = measureNavRef.current;

        if (!rootEl || !brandEl || !actionsEl || !measureEl) return;

        const availableWidth = Math.max(0, rootEl.clientWidth - 32);
        const brandWidth = brandEl.getBoundingClientRect().width;
        const actionsWidth = actionsEl.getBoundingClientRect().width;
        const navNaturalWidth = measureEl.scrollWidth;

        // Pill horizontal padding (20px + 12px = 32px) + 2 flex gaps (24px) + 2px border + 14px buffer
        const pillChromeWidth = 72;
        const requiredWidth = brandWidth + navNaturalWidth + actionsWidth + pillChromeWidth;

        const navScrollOverflow =
            navRef.current != null &&
            navRef.current.scrollWidth > navRef.current.clientWidth + 1;

        const shouldCollapse =
            rootEl.clientWidth <= 768 || requiredWidth > availableWidth || navScrollOverflow;
        setIsCollapsed((prev) => (prev === shouldCollapse ? prev : shouldCollapse));
    }, []);

    // Measure synchronously before paint whenever language, auth, or nav items change
    useLayoutEffect(() => {
        checkOverflow();
        const rafId = window.requestAnimationFrame(() => {
            checkOverflow();
            updateSlidingPill();
        });
        return () => window.cancelAnimationFrame(rafId);
    }, [
        checkOverflow,
        updateSlidingPill,
        activeLang,
        i18n.language,
        isLoggedIn,
        isAdmin,
        isDirector,
        hasAnyAboutVisible,
        isScrolled,
    ]);

    // Recalculate sliding pill whenever collapsed state, target link, About state, or language changes
    useLayoutEffect(() => {
        updateSlidingPill();
    }, [updateSlidingPill, isCollapsed, aboutDropdownOpen, activeLang, i18n.language]);

    // ResizeObserver + window resize + font loading listeners
    useEffect(() => {
        const handleRecalc = () => {
            checkOverflow();
            window.requestAnimationFrame(() => {
                updateSlidingPill();
            });
        };

        window.addEventListener("resize", handleRecalc);

        let resizeObserver: ResizeObserver | undefined;
        if (typeof ResizeObserver !== "undefined") {
            resizeObserver = new ResizeObserver(handleRecalc);
            if (headerRootRef.current) resizeObserver.observe(headerRootRef.current);
            if (brandRef.current) resizeObserver.observe(brandRef.current);
            if (actionsContentRef.current) resizeObserver.observe(actionsContentRef.current);
            if (measureNavRef.current) resizeObserver.observe(measureNavRef.current);
            if (navRef.current) resizeObserver.observe(navRef.current);
        }

        let isActive = true;
        const handleFontsReady = () => {
            if (isActive) handleRecalc();
        };

        void document.fonts?.ready?.then(handleFontsReady);
        document.fonts?.addEventListener?.("loadingdone", handleFontsReady);

        return () => {
            isActive = false;
            window.removeEventListener("resize", handleRecalc);
            resizeObserver?.disconnect();
            document.fonts?.removeEventListener?.("loadingdone", handleFontsReady);
        };
    }, [checkOverflow, updateSlidingPill, isCollapsed]);

    const registerNavItem = (key: string) => (el: HTMLElement | null) => {
        navItemRefs.current[key] = el;
    };

    const registerAboutTrigger = (el: HTMLButtonElement | null) => {
        aboutTriggerRef.current = el;
        navItemRefs.current["about"] = el;
    };

    const desktopLinkClass = `lg-nav-link ${
        isOverHero ? "lg-nav-link--hero" : "lg-nav-link--light"
    }`;

    const mobileLinkClass = `lg-mobile-link ${
        isOverHero ? "lg-mobile-link--hero" : "lg-mobile-link--light"
    }`;

    return (
        <>
            {/* Inline SVG Refraction Filter (Chromium progressive enhancement via backdrop-filter: url(#glass)) */}
            <svg
                width="0"
                height="0"
                aria-hidden="true"
                style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
            >
                <defs>
                    <filter id="glass" x="-10%" y="-10%" width="120%" height="120%">
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.012 0.012"
                            numOctaves={2}
                            seed={3}
                            result="noise"
                        />
                        <feGaussianBlur in="noise" stdDeviation="1.5" result="softNoise" />
                        <feDisplacementMap
                            in="SourceGraphic"
                            in2="softNoise"
                            scale={12}
                            xChannelSelector="R"
                            yChannelSelector="G"
                        />
                    </filter>
                </defs>
            </svg>

            {/* Keep non-hero page content clear of the fixed floating pill */}
            {!hasDarkHero && <div className="h-[104px] w-full shrink-0" aria-hidden="true" />}

            <header
                ref={headerRootRef}
                data-lang={activeLang}
                data-nav-state={isOverHero ? "over-hero" : "scrolled"}
                className="lg-header-root"
                role="banner"
            >
                {/* Hidden measurement mirror so ResizeObserver always knows the true natural width of all links */}
                <div ref={measureNavRef} className="lg-measure-row" aria-hidden="true">
                    <span className="lg-nav-link">{t("header.home", "Home")}</span>
                    {!isAdmin && !isDirector && (
                        <>
                            {hasAnyAboutVisible && (
                                <span className="lg-nav-link">
                                    <span>{t("header.about", "About")}</span>
                                    <ChevronDown size={14} aria-hidden="true" />
                                </span>
                            )}
                            <span className="lg-nav-link">
                                {t("header.proposals", "Project Proposals")}
                            </span>
                            <span className="lg-nav-link">
                                {t("header.services", "Functions & Services")}
                            </span>
                            <span className="lg-nav-link">
                                {t("header.downloads", "Downloads")}
                            </span>
                            <span className="lg-nav-link">
                                {t("header.gallery", "Gallery")}
                            </span>
                            <span className="lg-nav-link">
                                {t("header.contacts", "Contacts")}
                            </span>
                        </>
                    )}
                </div>

                <div
                    ref={pillRef}
                    className={`lg-pill lg-pill--refract ${
                        isOverHero ? "lg-pill--hero" : "lg-pill--light"
                    } ${isScrolled ? "lg-pill--scrolled" : ""} ${
                        isCollapsed ? "lg-pill--collapsed" : ""
                    }`}
                >
                    {/* Left: Emblem + NIRDC Logo directly on the glass pill (transparent wrapper, >= 44px tap area) */}
                    <Link
                        ref={brandRef}
                        to="/"
                        className="lg-brand-link"
                        aria-label="NIRDC Home"
                        onClick={() => setAboutDropdownOpen(false)}
                    >
                        <img
                            src={emblem}
                            alt="Sri Lanka emblem"
                            className="lg-brand-emblem"
                        />
                        <img
                            src={logo}
                            alt="NIRDC"
                            className="lg-brand-logo"
                        />
                    </Link>

                    {/* Center: Main Navigation with Sliding Glass Pill (auto-collapses on overflow) */}
                    {!isCollapsed && (
                        <nav
                            ref={navRef}
                            className="lg-desktop-nav"
                            aria-label="Main"
                            onMouseLeave={() => setHoveredNavKey(null)}
                        >
                            <span
                                aria-hidden="true"
                                className={`lg-sliding-pill ${
                                    isOverHero
                                        ? "lg-sliding-pill--hero"
                                        : "lg-sliding-pill--light"
                                }`}
                                style={{
                                    transform: `translate3d(${pillStyle.left}px, ${pillStyle.top}px, 0)`,
                                    width: `${pillStyle.width}px`,
                                    height: `${pillStyle.height}px`,
                                    opacity: pillStyle.visible ? 1 : 0,
                                }}
                            />

                            {/* 1. Home */}
                            <Link
                                ref={registerNavItem("home")}
                                to="/"
                                data-active={isPathActive("/") && !aboutDropdownOpen ? "true" : undefined}
                                aria-current={isPathActive("/") ? "page" : undefined}
                                onClick={() => setAboutDropdownOpen(false)}
                                onMouseEnter={() => setHoveredNavKey("home")}
                                onFocus={() => setHoveredNavKey("home")}
                                onBlur={() => setHoveredNavKey(null)}
                                className={desktopLinkClass}
                            >
                                {t("header.home", "Home")}
                            </Link>

                            {!isAdmin && !isDirector ? (
                                <>
                                    {/* 2. About Dropdown Trigger (panel renders in portal below nav) */}
                                    {hasAnyAboutVisible && (
                                        <div className="lg-nav-item-wrap" ref={aboutDropdownRef}>
                                            <button
                                                id="desktop-about-trigger"
                                                ref={registerAboutTrigger}
                                                type="button"
                                                data-active={
                                                    isPathActive("/about-us") || aboutDropdownOpen
                                                        ? "true"
                                                        : undefined
                                                }
                                                onClick={() =>
                                                    setAboutDropdownOpen((prev) => !prev)
                                                }
                                                onKeyDown={handleAboutTriggerKeyDown}
                                                onMouseEnter={() => setHoveredNavKey("about")}
                                                onFocus={() => setHoveredNavKey("about")}
                                                onBlur={() => setHoveredNavKey(null)}
                                                className={desktopLinkClass}
                                                aria-expanded={aboutDropdownOpen}
                                                aria-haspopup="menu"
                                                aria-controls="desktop-about-menu"
                                            >
                                                <span>{t("header.about", "About")}</span>
                                                <ChevronDown
                                                    size={14}
                                                    aria-hidden="true"
                                                    className={`shrink-0 transition-transform duration-200 opacity-80 ${
                                                        aboutDropdownOpen ? "rotate-180" : ""
                                                    }`}
                                                />
                                            </button>
                                        </div>
                                    )}

                                    {/* 3. Project Proposals */}
                                    <Link
                                        ref={registerNavItem("proposal")}
                                        to="/proposal"
                                        data-active={
                                            isPathActive("/proposal") && !aboutDropdownOpen
                                                ? "true"
                                                : undefined
                                        }
                                        aria-current={
                                            isPathActive("/proposal") ? "page" : undefined
                                        }
                                        onClick={() => setAboutDropdownOpen(false)}
                                        onMouseEnter={() => setHoveredNavKey("proposal")}
                                        onFocus={() => setHoveredNavKey("proposal")}
                                        onBlur={() => setHoveredNavKey(null)}
                                        className={desktopLinkClass}
                                    >
                                        {t("header.proposals", "Project Proposals")}
                                    </Link>

                                    {/* 4. Services */}
                                    <Link
                                        ref={registerNavItem("services")}
                                        to="/services"
                                        data-active={
                                            isPathActive("/services") && !aboutDropdownOpen
                                                ? "true"
                                                : undefined
                                        }
                                        aria-current={
                                            isPathActive("/services") ? "page" : undefined
                                        }
                                        onClick={() => setAboutDropdownOpen(false)}
                                        onMouseEnter={() => setHoveredNavKey("services")}
                                        onFocus={() => setHoveredNavKey("services")}
                                        onBlur={() => setHoveredNavKey(null)}
                                        className={desktopLinkClass}
                                    >
                                        {t("header.services", "Functions & Services")}
                                    </Link>

                                    {/* 5. Downloads */}
                                    <Link
                                        ref={registerNavItem("downloads")}
                                        to="/downloads"
                                        data-active={
                                            isPathActive("/downloads") && !aboutDropdownOpen
                                                ? "true"
                                                : undefined
                                        }
                                        aria-current={
                                            isPathActive("/downloads") ? "page" : undefined
                                        }
                                        onClick={() => setAboutDropdownOpen(false)}
                                        onMouseEnter={() => setHoveredNavKey("downloads")}
                                        onFocus={() => setHoveredNavKey("downloads")}
                                        onBlur={() => setHoveredNavKey(null)}
                                        className={desktopLinkClass}
                                    >
                                        {t("header.downloads", "Downloads")}
                                    </Link>

                                    {/* 6. Gallery */}
                                    <Link
                                        ref={registerNavItem("gallery")}
                                        to="/gallery"
                                        data-active={
                                            isPathActive("/gallery") && !aboutDropdownOpen
                                                ? "true"
                                                : undefined
                                        }
                                        aria-current={
                                            isPathActive("/gallery") ? "page" : undefined
                                        }
                                        onClick={() => setAboutDropdownOpen(false)}
                                        onMouseEnter={() => setHoveredNavKey("gallery")}
                                        onFocus={() => setHoveredNavKey("gallery")}
                                        onBlur={() => setHoveredNavKey(null)}
                                        className={desktopLinkClass}
                                    >
                                        {t("header.gallery", "Gallery")}
                                    </Link>

                                    {/* 7. Contacts */}
                                    <Link
                                        ref={registerNavItem("contacts")}
                                        to="/contact-us"
                                        data-active={
                                            isPathActive("/contact-us") && !aboutDropdownOpen
                                                ? "true"
                                                : undefined
                                        }
                                        aria-current={
                                            isPathActive("/contact-us") ? "page" : undefined
                                        }
                                        onClick={() => setAboutDropdownOpen(false)}
                                        onMouseEnter={() => setHoveredNavKey("contacts")}
                                        onFocus={() => setHoveredNavKey("contacts")}
                                        onBlur={() => setHoveredNavKey(null)}
                                        className={desktopLinkClass}
                                    >
                                        {t("header.contacts", "Contacts")}
                                    </Link>
                                </>
                            ) : null}
                        </nav>
                    )}

                    {/* Right: Inline Language Switcher + Login/User (hidden on <= 768px mobile where they move into the dropdown) + Hamburger */}
                    <div className="lg-actions">
                        <div ref={actionsContentRef} className="lg-actions lg-actions-inline">
                            <LanguageSwitcher
                                transparentTheme={isOverHero}
                                onOpen={() => setAboutDropdownOpen(false)}
                            />

                            {!isLoggedIn ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        closeMenu();
                                        setAboutDropdownOpen(false);
                                        navigate("/login");
                                    }}
                                    className="lg-login-btn"
                                >
                                    <span>{t("header.login", "Login")}</span>
                                    <ArrowUpRight
                                        size={15}
                                        strokeWidth={2.2}
                                        className="lg-login-arrow shrink-0"
                                        aria-hidden="true"
                                    />
                                </button>
                            ) : (
                                <>
                                    {(isAdmin || isDirector) && !isCollapsed && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setAboutDropdownOpen(false);
                                                navigate("/dashboard");
                                            }}
                                            className={desktopLinkClass}
                                        >
                                            {t("header.dashboard")}
                                        </button>
                                    )}
                                    <UserDropdown
                                        userInfo={userInfo}
                                        handleLogout={handleLogout}
                                        overHero={isOverHero}
                                        onOpen={() => setAboutDropdownOpen(false)}
                                    />
                                </>
                            )}
                        </div>

                        {isCollapsed && (
                            <button
                                type="button"
                                onClick={toggleMenu}
                                className={`lg-hamburger-btn ${
                                    isOverHero
                                        ? "lg-hamburger-btn--hero"
                                        : "lg-hamburger-btn--light"
                                }`}
                                aria-label={isOpen ? "Close menu" : "Open menu"}
                                aria-expanded={isOpen}
                                aria-controls="mobile-liquid-nav"
                            >
                                {isOpen ? (
                                    <X size={22} aria-hidden="true" />
                                ) : (
                                    <Menu size={22} aria-hidden="true" />
                                )}
                            </button>
                        )}
                    </div>
                </div>

                {/* Collapsed Glass Dropdown Panel below the pill */}
                <AnimatePresence>
                    {isCollapsed && isOpen && (
                        <motion.nav
                            id="mobile-liquid-nav"
                            aria-label="Main"
                            initial={
                                prefersReducedMotion
                                    ? { opacity: 1 }
                                    : { opacity: 0, y: -8, scale: 0.98 }
                            }
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={
                                prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -8, scale: 0.98 }
                            }
                            transition={{
                                duration: prefersReducedMotion ? 0 : 0.2,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`lg-mobile-panel ${
                                isOverHero ? "lg-mobile-panel--hero" : "lg-mobile-panel--light"
                            }`}
                        >
                            <div className="space-y-1">
                                {/* Mobile-only (<= 768px): Language switcher + Login button inside dropdown */}
                                <div
                                    className={`lg-mobile-drawer-actions pb-3 mb-2 border-b ${
                                        isOverHero ? "border-white/20" : "border-[#2A1220]/10"
                                    }`}
                                >
                                    <LanguageSwitcher isMobile transparentTheme={isOverHero} />

                                    {!isLoggedIn && (
                                        <button
                                            type="button"
                                            className="lg-login-btn !px-5"
                                            onClick={() => {
                                                closeMenu();
                                                navigate("/login");
                                            }}
                                        >
                                            <span>{t("header.login", "Login")}</span>
                                            <ArrowUpRight
                                                size={15}
                                                strokeWidth={2.2}
                                                className="shrink-0"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    )}
                                </div>

                                {isLoggedIn && (isAdmin || isDirector) && (
                                    <button
                                        type="button"
                                        className={mobileLinkClass}
                                        onClick={() => {
                                            navigate(isAdmin ? "/admin" : "/admin/dashboard");
                                            closeMenu();
                                        }}
                                    >
                                        <span>{t("header.dashboard")}</span>
                                        <ArrowUpRight size={15} className="shrink-0" aria-hidden="true" />
                                    </button>
                                )}

                                {/* 1. Home */}
                                <Link
                                    to="/"
                                    data-active={isPathActive("/") ? "true" : undefined}
                                    aria-current={isPathActive("/") ? "page" : undefined}
                                    className={mobileLinkClass}
                                    onClick={closeMenu}
                                >
                                    <span>{t("header.home", "Home")}</span>
                                </Link>

                                {!isAdmin && !isDirector ? (
                                    <>
                                        {/* 2. About Indented List Accordion inside Mobile Panel */}
                                        {hasAnyAboutVisible && (
                                            <div>
                                                <button
                                                    type="button"
                                                    data-active={
                                                        isPathActive("/about-us")
                                                            ? "true"
                                                            : undefined
                                                    }
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setMobileAboutDropdownOpen((prev) => !prev);
                                                    }}
                                                    aria-expanded={mobileAboutDropdownOpen}
                                                    aria-controls="mobile-about-submenu"
                                                    className={mobileLinkClass}
                                                >
                                                    <span>{t("header.about", "About")}</span>
                                                    <ChevronDown
                                                        size={16}
                                                        aria-hidden="true"
                                                        className={`shrink-0 transition-transform duration-200 ${
                                                            mobileAboutDropdownOpen
                                                                ? "rotate-180"
                                                                : ""
                                                        }`}
                                                    />
                                                </button>

                                                <AnimatePresence>
                                                    {mobileAboutDropdownOpen && (
                                                        <motion.div
                                                            id="mobile-about-submenu"
                                                            initial={
                                                                prefersReducedMotion
                                                                    ? { opacity: 1 }
                                                                    : { opacity: 0, height: 0 }
                                                            }
                                                            animate={{ opacity: 1, height: "auto" }}
                                                            exit={
                                                                prefersReducedMotion
                                                                    ? { opacity: 0 }
                                                                    : { opacity: 0, height: 0 }
                                                            }
                                                            transition={{
                                                                duration: prefersReducedMotion
                                                                    ? 0
                                                                    : 0.18,
                                                            }}
                                                            className={`ml-4 pl-3 mt-1 border-l-2 space-y-1 overflow-hidden py-1 ${
                                                                isOverHero
                                                                    ? "border-[#E3B85C]/60"
                                                                    : "border-[#7B1E3A]/30"
                                                            }`}
                                                        >
                                                            {visibleAboutItems.map((item) => (
                                                                <Link
                                                                    key={item.path}
                                                                    to={item.path}
                                                                    data-active={
                                                                        isPathActive(item.path)
                                                                            ? "true"
                                                                            : undefined
                                                                    }
                                                                    className={mobileLinkClass}
                                                                    onClick={() => {
                                                                        setMobileAboutDropdownOpen(
                                                                            false
                                                                        );
                                                                        closeMenu();
                                                                    }}
                                                                >
                                                                    <span>{item.label}</span>
                                                                </Link>
                                                            ))}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        )}

                                        {/* 3. Project Proposals */}
                                        <Link
                                            to="/proposal"
                                            data-active={
                                                isPathActive("/proposal") ? "true" : undefined
                                            }
                                            aria-current={
                                                isPathActive("/proposal") ? "page" : undefined
                                            }
                                            className={mobileLinkClass}
                                            onClick={closeMenu}
                                        >
                                            <span>{t("header.proposals", "Project Proposals")}</span>
                                        </Link>

                                        {/* 4. Services */}
                                        <Link
                                            to="/services"
                                            data-active={
                                                isPathActive("/services") ? "true" : undefined
                                            }
                                            aria-current={
                                                isPathActive("/services") ? "page" : undefined
                                            }
                                            className={mobileLinkClass}
                                            onClick={closeMenu}
                                        >
                                            <span>
                                                {t("header.services", "Functions & Services")}
                                            </span>
                                        </Link>

                                        {/* 5. Downloads */}
                                        <Link
                                            to="/downloads"
                                            data-active={
                                                isPathActive("/downloads") ? "true" : undefined
                                            }
                                            aria-current={
                                                isPathActive("/downloads") ? "page" : undefined
                                            }
                                            className={mobileLinkClass}
                                            onClick={closeMenu}
                                        >
                                            <span>{t("header.downloads", "Downloads")}</span>
                                        </Link>

                                        {/* 6. Gallery */}
                                        <Link
                                            to="/gallery"
                                            data-active={
                                                isPathActive("/gallery") ? "true" : undefined
                                            }
                                            aria-current={
                                                isPathActive("/gallery") ? "page" : undefined
                                            }
                                            className={mobileLinkClass}
                                            onClick={closeMenu}
                                        >
                                            <span>{t("header.gallery", "Gallery")}</span>
                                        </Link>

                                        {/* 7. Contacts */}
                                        <Link
                                            to="/contact-us"
                                            data-active={
                                                isPathActive("/contact-us") ? "true" : undefined
                                            }
                                            aria-current={
                                                isPathActive("/contact-us") ? "page" : undefined
                                            }
                                            className={mobileLinkClass}
                                            onClick={closeMenu}
                                        >
                                            <span>{t("header.contacts", "Contacts")}</span>
                                        </Link>
                                    </>
                                ) : null}

                                {/* Mobile-only (<= 768px): User profile, Change Password & Logout inside dropdown */}
                                {isLoggedIn && (
                                    <div className="lg-mobile-drawer-user">
                                        <UserDropdown
                                            userInfo={userInfo}
                                            handleLogout={() => {
                                                closeMenu();
                                                handleLogout();
                                            }}
                                            isMobile={true}
                                            overHero={isOverHero}
                                        />
                                    </div>
                                )}
                            </div>
                        </motion.nav>
                    )}
                </AnimatePresence>
            </header>

            {/* Portaled Desktop About Glass Dropdown Panel (attached to document.body, never clipped) */}
            {typeof document !== "undefined" &&
                createPortal(
                    <AnimatePresence>
                        {!isCollapsed && aboutDropdownOpen && hasAnyAboutVisible && (
                            <motion.div
                                ref={aboutPortalRef}
                                id="desktop-about-menu"
                                role="menu"
                                aria-labelledby="desktop-about-trigger"
                                data-lang={activeLang}
                                onKeyDown={handleAboutMenuKeyDown}
                                initial={
                                    prefersReducedMotion
                                        ? { opacity: 1 }
                                        : { opacity: 0, y: -6 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                exit={
                                    prefersReducedMotion
                                        ? { opacity: 0 }
                                        : { opacity: 0, y: -6 }
                                }
                                transition={{
                                    duration: prefersReducedMotion ? 0 : 0.18,
                                    ease: "easeOut",
                                }}
                                style={{
                                    top: `${aboutPanelCoords.top}px`,
                                    left: `${aboutPanelCoords.left}px`,
                                }}
                                className="lg-about-panel"
                            >
                                <ul className="lg-about-list" role="none">
                                    {visibleAboutItems.map((item, idx) => {
                                        const subActive = isPathActive(item.path);
                                        return (
                                            <li key={item.path} role="none">
                                                <Link
                                                    ref={(el) => {
                                                        aboutItemRefs.current[idx] = el;
                                                    }}
                                                    to={item.path}
                                                    role="menuitem"
                                                    data-active={subActive ? "true" : undefined}
                                                    onClick={() => setAboutDropdownOpen(false)}
                                                    className="lg-about-item"
                                                >
                                                    {item.label}
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </motion.div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </>
    );
};

export default Header;
