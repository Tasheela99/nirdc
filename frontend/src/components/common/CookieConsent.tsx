import { FC, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Cookie, X } from "lucide-react";

const CookieConsent: FC = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("nirdc_cookie_consent");
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem("nirdc_cookie_consent", "accepted");
    setIsVisible(false);
  };

  const handleRejectAll = () => {
    localStorage.setItem("nirdc_cookie_consent", "rejected");
    setIsVisible(false);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-5 pointer-events-none flex justify-center"
        >
          <div className="bg-[#161E2E] border border-white/15 border-t-[3px] border-t-[#7B1E4A] rounded-[4px] shadow-2xl p-5 sm:p-6 max-w-4xl w-full pointer-events-auto relative flex flex-col md:flex-row gap-5 items-start md:items-center">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Dismiss cookie banner"
              className="absolute top-3.5 right-3.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex-1 flex gap-4 items-start pr-6 md:pr-0">
              <div className="hidden sm:flex w-10 h-10 rounded-[4px] bg-[#7B1E4A]/25 border border-[#C85A91]/30 text-[#C85A91] shrink-0 items-center justify-center">
                <Cookie className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-1">
                  {t("cookie.title", "We value your privacy")}
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  {t(
                    "cookie.text",
                    "Accepting cookies allows a website to store small text files on your device. These remember your login and preferences to enable site functionality. You can choose to Accept All or Reject All."
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto shrink-0">
              <button
                type="button"
                onClick={handleRejectAll}
                className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-200 border border-white/25 hover:border-white/50 hover:bg-white/10 transition-colors rounded-[4px] cursor-pointer"
              >
                {t("cookie.rejectAll", "Reject All")}
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#7B1E4A] hover:bg-[#63163B] border border-[#7B1E4A] transition-colors rounded-[4px] cursor-pointer"
              >
                {t("cookie.acceptAll", "Accept All")}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
