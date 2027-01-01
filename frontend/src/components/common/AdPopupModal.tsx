import { useState, useEffect } from "react";
import adApi from "../../api/AdApi";
import { X } from "lucide-react";

const AD_POPUP_SESSION_KEY = "nirdc_ad_popup_dismissed";

const AdPopupModal = () => {
  const [ad, setAd] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem(AD_POPUP_SESSION_KEY);
    if (dismissed) return;

    const fetchPopupAd = async () => {
      try {
        const response = (await adApi.getPopupAd()) as any;
        if (response.status && response.data) {
          setAd(response.data);
          setTimeout(() => setIsVisible(true), 500);
        }
      } catch {
        // Silently fail
      }
    };
    fetchPopupAd();
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    sessionStorage.setItem(AD_POPUP_SESSION_KEY, "true");
    setTimeout(() => setAd(null), 300);
  };

  const handleDontShowAgain = () => {
    handleClose();
    const today = new Date().toISOString().split("T")[0];
    localStorage.setItem("nirdc_ad_popup_date", today);
  };

  useEffect(() => {
    const savedDate = localStorage.getItem("nirdc_ad_popup_date");
    const today = new Date().toISOString().split("T")[0];
    if (savedDate === today) {
      setAd(null);
    }
  }, []);

  if (!ad) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ad.title || "Announcement"}
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-all duration-300 ${
        isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        role="presentation"
        aria-hidden="true"
        className="absolute inset-0 bg-[#0F172A]/70 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div
        className={`relative bg-white rounded-[4px] border border-[#E5E7EB] border-t-[3px] border-t-[#7B1E4A] shadow-2xl max-w-lg w-full overflow-hidden transform transition-all duration-300 ${
          isVisible ? "scale-100 translate-y-0" : "scale-95 translate-y-4"
        }`}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close announcement"
          className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-[4px] bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
        >
          <X size={16} aria-hidden="true" />
        </button>

        <div className="px-6 py-5 bg-[#0F172A] text-white">
          {ad.category && (
            <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[#C85A91] mb-1.5">
              {ad.category}
            </span>
          )}
          <h2 className="text-lg font-bold leading-snug pr-8">{ad.title}</h2>
        </div>

        {ad.imageUrl && (
          <div className="max-h-52 overflow-hidden border-b border-[#E5E7EB] bg-slate-100">
            <img src={ad.imageUrl} alt={ad.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="px-6 py-5">
          <p className="text-[#475569] text-sm leading-relaxed">{ad.description}</p>
          <p className="text-xs text-[#64748B] mt-3">
            Valid until: {new Date(ad.endDate).toLocaleDateString()}
          </p>
        </div>

        <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E5E7EB] flex items-center justify-between gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-[#475569] hover:text-[#0F172A]">
            <input
              type="checkbox"
              onChange={handleDontShowAgain}
              className="rounded-[2px] border-[#CBD5E1] text-[#7B1E4A]"
            />
            <span>Don&apos;t show again today</span>
          </label>

          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2 rounded-[4px] text-xs font-semibold text-white bg-[#7B1E4A] hover:bg-[#63163B] transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdPopupModal;
