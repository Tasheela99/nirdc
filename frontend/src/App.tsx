import { UserContextProvider } from "./store/UserContext.tsx";
import AppRouter from "./AppRouter.tsx";
import ReactGA from "react-ga4";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { useEffect } from "react";
import { AlertProvider } from "./components/common/AlertContextScreen.tsx";
import { DarkModeProvider } from "./store/DarkModeContext.tsx";
import { useTranslation } from "react-i18next";
import CookieConsent from "./components/common/CookieConsent.tsx";
import ScrollToTop from "./components/common/ScrollToTop.tsx";
import { LanguageProvider } from "./store/LanguageContext.tsx";

function App() {
    const { i18n } = useTranslation();

    useEffect(() => {
        ReactGA.initialize("G-1PG6H58JEF");
        ReactGA.send({ hitType: "pageview", page: window.location.pathname + window.location.search });
    }, []);

    // Sync html lang attribute on language change
    useEffect(() => {
        // Normalize e.g. "en-US" -> "en" so the per-language font CSS selectors match
        const code = (i18n.language || "en").split("-")[0];
        document.documentElement.lang = ["en", "si", "ta"].includes(code) ? code : "en";
    }, [i18n.language]);

    return (
        <HelmetProvider>
            <DarkModeProvider>
                <AlertProvider>
                    <UserContextProvider>
                        <Helmet>
                            <title>NIRDC - National Initiative for R&D Commercialisation | Sri Lanka</title>
                            <meta name="description" content="NIRDC connects Sri Lankan researchers with investors to commercialize high-impact R&D projects. Submit proposals, find funding, and drive innovation." />
                            <meta name="keywords" content="NIRDC, R&D Sri Lanka, research commercialization, research funding, innovation Sri Lanka, investor matching, research proposals" />
                            <meta property="og:title" content="NIRDC - National Initiative for R&D Commercialisation" />
                            <meta property="og:description" content="Connecting Sri Lankan researchers with investors to commercialize high-impact R&D projects." />
                            <meta property="og:type" content="website" />
                            <meta property="og:url" content="https://nirdc.gov.lk" />
                            <meta property="og:image" content="https://nirdc.gov.lk/assets/NIRDC-WEB-LOGO.svg" />
                            <meta property="og:site_name" content="NIRDC Sri Lanka" />
                            <meta property="og:image:width" content="513" />
                            <meta property="og:image:height" content="300" />
                            <meta name="twitter:card" content="summary_large_image" />
                            <meta name="twitter:title" content="NIRDC - R&D Commercialisation Sri Lanka" />
                            <meta name="twitter:description" content="Connecting Sri Lankan researchers with investors to commercialize high-impact R&D projects." />
                            <meta name="twitter:image" content="https://nirdc.gov.lk/assets/NIRDC-WEB-LOGO.svg" />
                        </Helmet>
                        <LanguageProvider>
                            <ScrollToTop />
                            <AppRouter />
                            <CookieConsent />
                        </LanguageProvider>
                    </UserContextProvider>
                </AlertProvider>
            </DarkModeProvider>
        </HelmetProvider>
    );
}

export default App;
