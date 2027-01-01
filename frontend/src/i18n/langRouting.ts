import type { Location, To } from "react-router-dom";
import { NavigationType } from "react-router-dom";

export const SUPPORTED_LANGUAGES = ["en", "si", "ta"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: SupportedLanguage = "en";

export const isSupportedLanguage = (lang?: string | null): lang is SupportedLanguage => {
  if (!lang) return false;
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(lang.toLowerCase());
};

export const normalizeLangCode = (lang?: string | null): SupportedLanguage => {
  if (!lang) return DEFAULT_LANGUAGE;
  const base = lang.split("-")[0].toLowerCase();
  return isSupportedLanguage(base) ? base : DEFAULT_LANGUAGE;
};

export const getStoredOrDefaultLanguage = (): SupportedLanguage => {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  try {
    const stored = window.localStorage.getItem("i18nextLng");
    if (stored) {
      const base = stored.split("-")[0].toLowerCase();
      if (isSupportedLanguage(base)) {
        return base;
      }
    }
  } catch {
    // ignore localStorage errors
  }
  return DEFAULT_LANGUAGE;
};

export interface ParsedLangPath {
  /** Valid language prefix if the pathname already starts with /en, /si, or /ta */
  urlLang: SupportedLanguage | null;
  /** True if the first path segment is an unsupported 2-letter language code (e.g. /fr/proposal) */
  hasInvalidLangPrefix: boolean;
  /** Pathname stripped of its language prefix, always starting with "/" */
  innerPath: string;
}

/**
 * Inspects a browser pathname (e.g. "/en/proposal", "/proposal", "/fr/proposal")
 * and extracts the language prefix and inner route path.
 */
export const parseLangPathname = (pathname: string): ParsedLangPath => {
  const cleanPathname = pathname || "/";
  const segments = cleanPathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return {
      urlLang: null,
      hasInvalidLangPrefix: false,
      innerPath: "/",
    };
  }

  const first = segments[0].toLowerCase();

  if (isSupportedLanguage(first)) {
    const rest = segments.slice(1).join("/");
    return {
      urlLang: first,
      hasInvalidLangPrefix: false,
      innerPath: rest ? `/${rest}` : "/",
    };
  }

  // Detect unsupported 2-letter ISO language prefixes (e.g., /fr/proposal, /de/about)
  // None of the application's actual routes have a 2-letter first segment.
  if (/^[a-z]{2}(-[a-z]{2})?$/i.test(first)) {
    const rest = segments.slice(1).join("/");
    return {
      urlLang: null,
      hasInvalidLangPrefix: true,
      innerPath: rest ? `/${rest}` : "/",
    };
  }

  return {
    urlLang: null,
    hasInvalidLangPrefix: false,
    innerPath: cleanPathname.startsWith("/") ? cleanPathname : `/${cleanPathname}`,
  };
};

export const buildLangPathname = (lang: SupportedLanguage, innerPath: string): string => {
  const normalizedInner =
    !innerPath || innerPath === "/"
      ? "/"
      : innerPath.startsWith("/")
      ? innerPath
      : `/${innerPath}`;
  return `/${lang}${normalizedInner}`;
};

export const buildLangUrl = (
  lang: SupportedLanguage,
  innerPath: string,
  search: string = "",
  hash: string = ""
): string => {
  return `${buildLangPathname(lang, innerPath)}${search}${hash}`;
};

/**
 * Returns the active language from the current browser URL if present,
 * otherwise falls back to stored/default language.
 */
export const getCurrentUrlLanguage = (): SupportedLanguage => {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  const { urlLang } = parseLangPathname(window.location.pathname);
  return urlLang ?? getStoredOrDefaultLanguage();
};

/**
 * Synchronously ensures window.location.pathname starts with a valid /{lang}/ prefix
 * before React mounts, preserving search query parameters, hash fragments, and history state.
 * Returns the active language determined from the URL.
 */
export const ensureWindowUrlHasLanguage = (): SupportedLanguage => {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;

  const { pathname, search, hash } = window.location;
  const parsed = parseLangPathname(pathname);

  if (parsed.urlLang) {
    // Normalize bare "/en" -> "/en/" for consistency
    if (pathname === `/${parsed.urlLang}`) {
      const normalizedUrl = buildLangUrl(parsed.urlLang, "/", search, hash);
      window.history.replaceState(window.history.state, "", normalizedUrl);
    }
    try {
      window.localStorage.setItem("i18nextLng", parsed.urlLang);
    } catch {
      // ignore
    }
    document.documentElement.lang = parsed.urlLang;
    return parsed.urlLang;
  }

  const targetLang = getStoredOrDefaultLanguage();
  const normalizedUrl = buildLangUrl(targetLang, parsed.innerPath, search, hash);
  window.history.replaceState(window.history.state, "", normalizedUrl);
  try {
    window.localStorage.setItem("i18nextLng", targetLang);
  } catch {
    // ignore
  }
  document.documentElement.lang = targetLang;
  return targetLang;
};

// ===== Lightweight Browser History Navigator for React Router <Router> =====

const createKey = () => globalThis.crypto.randomUUID();

export interface RouterHistoryState {
  action: NavigationType;
  location: Location;
}

type HistoryListener = (state: RouterHistoryState) => void;

const parsePathString = (path: string) => {
  let pathname = path || "/";
  let search = "";
  let hash = "";

  const hashIndex = pathname.indexOf("#");
  if (hashIndex >= 0) {
    hash = pathname.substring(hashIndex);
    pathname = pathname.substring(0, hashIndex);
  }

  const searchIndex = pathname.indexOf("?");
  if (searchIndex >= 0) {
    search = pathname.substring(searchIndex);
    pathname = pathname.substring(0, searchIndex);
  }

  return {
    pathname: pathname || "/",
    search,
    hash,
  };
};

const createPathString = ({
  pathname = "/",
  search = "",
  hash = "",
}: Partial<Location>): string => {
  let result = pathname || "/";
  if (search && search !== "?") {
    result += search.startsWith("?") ? search : `?${search}`;
  }
  if (hash && hash !== "#") {
    result += hash.startsWith("#") ? hash : `#${hash}`;
  }
  return result;
};

const getWindowLocation = (): Location => {
  if (typeof window === "undefined") {
    return { pathname: "/en/", search: "", hash: "", state: null, key: "default" };
  }
  const { pathname, search, hash } = window.location;
  const histState = window.history.state;
  return {
    pathname,
    search,
    hash,
    state: histState && "usr" in histState ? histState.usr : histState ?? null,
    key: (histState && histState.key) || "default",
  };
};

class BrowserLanguageHistory {
  private listeners = new Set<HistoryListener>();
  public action: NavigationType = NavigationType.Pop;

  constructor() {
    if (typeof window !== "undefined") {
      if (window.history.state == null) {
        window.history.replaceState({ usr: null, key: createKey(), idx: 0 }, "");
      }
      window.addEventListener("popstate", this.handlePopState);
    }
  }

  public get location(): Location {
    return getWindowLocation();
  }

  private getIndex(): number {
    if (typeof window === "undefined") return 0;
    return typeof window.history.state?.idx === "number" ? window.history.state.idx : 0;
  }

  private handlePopState = () => {
    this.action = NavigationType.Pop;
    const loc = this.location;
    const parsed = parseLangPathname(loc.pathname);

    if (!parsed.urlLang) {
      const fallbackLang = getStoredOrDefaultLanguage();
      const normalizedPathname = buildLangPathname(fallbackLang, parsed.innerPath);
      const normalizedUrl = createPathString({
        pathname: normalizedPathname,
        search: loc.search,
        hash: loc.hash,
      });
      window.history.replaceState(window.history.state, "", normalizedUrl);
    }

    this.notify();
  };

  private notify() {
    const snapshot: RouterHistoryState = {
      action: this.action,
      location: this.location,
    };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public listen(fn: HistoryListener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public createHref(to: To): string {
    return typeof to === "string" ? to : createPathString(to);
  }

  public encodeLocation(to: To) {
    const parsed = typeof to === "string" ? parsePathString(to) : to;
    return {
      pathname: parsed.pathname || "/",
      search: parsed.search || "",
      hash: parsed.hash || "",
    };
  }

  private resolveTargetLocation(to: To, state: any = null): Location {
    const current = this.location;
    const parsed = typeof to === "string" ? parsePathString(to) : to;
    let pathname = parsed.pathname ?? current.pathname;

    // Normalize bare "/en" -> "/en/" so root URLs always include trailing slash
    if (/^\/(en|si|ta)$/i.test(pathname)) {
      pathname = `${pathname.toLowerCase()}/`;
    }

    // Ensure every pushed/replaced location has a valid language prefix
    const langCheck = parseLangPathname(pathname);
    if (!langCheck.urlLang) {
      const activeLang = getCurrentUrlLanguage();
      pathname = buildLangPathname(activeLang, langCheck.innerPath);
    }

    return {
      pathname,
      search: parsed.search ?? "",
      hash: parsed.hash ?? "",
      state,
      key: createKey(),
    };
  }

  public push = (to: To, state?: any) => {
    this.action = NavigationType.Push;
    const nextLocation = this.resolveTargetLocation(to, state ?? null);
    const nextIdx = this.getIndex() + 1;
    const historyState = {
      usr: nextLocation.state,
      key: nextLocation.key,
      idx: nextIdx,
    };
    const url = createPathString(nextLocation);
    window.history.pushState(historyState, "", url);
    this.notify();
  };

  public replace = (to: To, state?: any) => {
    this.action = NavigationType.Replace;
    const nextLocation = this.resolveTargetLocation(to, state ?? null);
    const currentIdx = this.getIndex();
    const historyState = {
      usr: nextLocation.state,
      key: nextLocation.key,
      idx: currentIdx,
    };
    const url = createPathString(nextLocation);
    window.history.replaceState(historyState, "", url);
    this.notify();
  };

  public go = (delta: number) => {
    window.history.go(delta);
  };
}

export const browserLanguageHistory = new BrowserLanguageHistory();

/**
 * Switches the active language and updates the current URL prefix in-place
 * while preserving the current route path, query parameters, hash, and history state.
 */
export const switchLanguageInUrl = (nextLangInput: string) => {
  if (typeof window === "undefined") return;
  const nextLang = normalizeLangCode(nextLangInput);
  const currentLoc = browserLanguageHistory.location;
  const parsed = parseLangPathname(currentLoc.pathname);
  const targetPathname = buildLangPathname(nextLang, parsed.innerPath);

  try {
    window.localStorage.setItem("i18nextLng", nextLang);
  } catch {
    // ignore
  }
  document.documentElement.lang = nextLang;

  if (currentLoc.pathname !== targetPathname) {
    browserLanguageHistory.push(
      {
        pathname: targetPathname,
        search: currentLoc.search,
        hash: currentLoc.hash,
      },
      currentLoc.state
    );
  }
};
