import React, {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { Router } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  browserLanguageHistory,
  buildLangPathname,
  DEFAULT_LANGUAGE,
  getStoredOrDefaultLanguage,
  normalizeLangCode,
  parseLangPathname,
  RouterHistoryState,
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
  switchLanguageInUrl,
} from "../i18n/langRouting";

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "en", label: "EN", nativeName: "English" },
  { code: "si", label: "සිං", nativeName: "සිංහල" },
  { code: "ta", label: "த", nativeName: "தமிழ்" },
];

export interface LanguageContextType {
  /** Currently active language code ('en' | 'si' | 'ta') synced with URL & i18next */
  language: SupportedLanguage;
  /** Switches the active language, updates the URL prefix (/{lang}/...), and updates i18next */
  setLanguage: (lang: SupportedLanguage | string) => void;
  /** List of supported language codes */
  supportedLanguages: readonly SupportedLanguage[];
  /** Metadata for language switcher UI */
  languageOptions: LanguageOption[];
  /** Currently active language option metadata */
  currentLanguageOption: LanguageOption;
}

const LanguageContext = createContext<LanguageContextType>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
  supportedLanguages: SUPPORTED_LANGUAGES,
  languageOptions: LANGUAGE_OPTIONS,
  currentLanguageOption: LANGUAGE_OPTIONS[0],
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n } = useTranslation();

  const [historyState, setHistoryState] = useState<RouterHistoryState>(() => ({
    action: browserLanguageHistory.action,
    location: browserLanguageHistory.location,
  }));

  useLayoutEffect(() => {
    return browserLanguageHistory.listen(setHistoryState);
  }, []);

  const parsed = parseLangPathname(historyState.location.pathname);
  const language: SupportedLanguage = parsed.urlLang ?? getStoredOrDefaultLanguage();
  const basename = `/${language}`;

  const effectivePathname = parsed.urlLang
    ? historyState.location.pathname
    : buildLangPathname(language, parsed.innerPath);

  const effectiveLocation =
    effectivePathname === historyState.location.pathname
      ? historyState.location
      : { ...historyState.location, pathname: effectivePathname };

  // Normalize unprefixed or invalid-prefix URLs in-place
  useLayoutEffect(() => {
    if (!parsed.urlLang) {
      browserLanguageHistory.replace(
        {
          pathname: effectivePathname,
          search: historyState.location.search,
          hash: historyState.location.hash,
        },
        historyState.location.state
      );
    }
  }, [
    parsed.urlLang,
    effectivePathname,
    historyState.location.search,
    historyState.location.hash,
    historyState.location.state,
  ]);

  // Keep i18next, <html lang="...">, and localStorage synchronized with the URL language
  useLayoutEffect(() => {
    const currentI18nLang = (i18n.language || "en").split("-")[0].toLowerCase();
    if (currentI18nLang !== language) {
      i18n.changeLanguage(language);
    }
    document.documentElement.lang = language;
    document.documentElement.setAttribute("data-lang", language);
    try {
      window.localStorage.setItem("i18nextLng", language);
    } catch {
      // ignore storage errors
    }
  }, [language, i18n]);

  const setLanguage = useCallback(
    (nextLangInput: SupportedLanguage | string) => {
      const normalized = normalizeLangCode(nextLangInput);
      switchLanguageInUrl(normalized);
      if (i18n.language !== normalized) {
        i18n.changeLanguage(normalized);
      }
    },
    [i18n]
  );

  const currentLanguageOption = useMemo(
    () => LANGUAGE_OPTIONS.find((item) => item.code === language) || LANGUAGE_OPTIONS[0],
    [language]
  );

  const contextValue = useMemo<LanguageContextType>(
    () => ({
      language,
      setLanguage,
      supportedLanguages: SUPPORTED_LANGUAGES,
      languageOptions: LANGUAGE_OPTIONS,
      currentLanguageOption,
    }),
    [language, setLanguage, currentLanguageOption]
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      <Router
        basename={basename}
        location={effectiveLocation}
        navigationType={historyState.action}
        navigator={browserLanguageHistory}
      >
        {children}
      </Router>
    </LanguageContext.Provider>
  );
};

export default LanguageContext;
