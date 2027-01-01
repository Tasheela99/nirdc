import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Megaphone, ArrowRight } from "lucide-react";

interface PublicComplaintsBarProps {
  className?: string;
}

const PublicComplaintsBar: React.FC<PublicComplaintsBarProps> = ({ className = "" }) => {
  const { i18n } = useTranslation();
  const currentLang = (i18n.language || "en").toLowerCase();
  const langKey: "en" | "si" | "ta" = currentLang.startsWith("si")
    ? "si"
    : currentLang.startsWith("ta")
    ? "ta"
    : "en";

  const content = {
    si: {
      title: "මහජන පැමිණිලි",
      description:
        "ඔබගේ ගැටළු හෝ පැමිණිලි සෘජුවම NIRDC නිලධාරී මණ්ඩලය වෙත යොමු කරන්න.",
      buttonText: "පැමිණිලි ඉදිරිපත් කරන්න",
    },
    ta: {
      title: "பொது மக்கள் முறைப்பாடுகள்",
      description:
        "உங்கள் முறைப்பாடுகள் அல்லது குறைகளை நேரடியாக NIRDC அதிகாரிகளிடம் சமர்ப்பிக்கவும்.",
      buttonText: "முறைப்பாட்டை சமர்ப்பிக்கவும்",
    },
    en: {
      title: "Public Complaints",
      description:
        "Submit your grievances or complaints directly to the NIRDC directorate.",
      buttonText: "Submit Complaint",
    },
  };

  const currentContent = content[langKey];

  return (
    <div
      className={`pub-card border-l-[3px] border-l-[#7B1E4A] px-6 py-5 sm:px-8 sm:py-6 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        {/* Left: Icon & Copy */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-11 h-11 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
            <Megaphone size={20} strokeWidth={1.8} aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
              {currentContent.title}
            </h3>
            <p className="text-sm text-[#475569] mt-0.5 leading-relaxed">
              {currentContent.description}
            </p>
          </div>
        </div>

        {/* Right: Outlined Institutional CTA */}
        <div className="shrink-0 self-start sm:self-center">
          <Link to="/contact-us" className="pub-btn-outline">
            <span>{currentContent.buttonText}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PublicComplaintsBar;
