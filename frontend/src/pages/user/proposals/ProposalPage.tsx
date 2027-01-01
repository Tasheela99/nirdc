import { FC, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus, FolderOpen, ArrowRight } from "lucide-react";
import UserContext from "../../../store/UserContext.tsx";
import { useTranslation } from "react-i18next";

const Proposal: FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useContext(UserContext);
  const { t } = useTranslation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const cards = [
    {
      id: "submit-new",
      number: "01",
      title: t("proposal.submitNewProposal"),
      ctaLabel: t("formsV2.portal.startApplication"),
      accent: "#7B1E4A",
      tint: "#FDF2F7",
      borderTint: "#F3D6E4",
      isPrimary: true,
      Icon: FilePlus,
      action: () => navigate("/applications"),
    },
    ...(isLoggedIn
      ? [
          {
            id: "view-mine",
            number: "02",
            title: t("proposal.viewMyProposals"),
            ctaLabel: t("proposal.viewMyProposals"),
            accent: "#6D28D9",
            tint: "#F5F3FF",
            borderTint: "#E4DCFE",
            isPrimary: false,
            Icon: FolderOpen,
            action: () => navigate("/view-my-proposals"),
          },
        ]
      : []),
  ];

  return (
    <div className="flex-1 flex items-center bg-[#F5F6F8] text-[#0F172A] py-12 sm:py-16 lg:py-20">
      <div className="pub-container w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Title & Description Block (Original Side-by-Side Layout) */}
          <div className="lg:col-span-4 pt-1 text-left">
            <div className="w-9 h-[2.5px] bg-[#7B1E4A] mb-4" aria-hidden="true" />
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.12] text-[#0F172A]">
              {t("proposal.titleLine1")}
              <span className="block text-[#7B1E4A] mt-1">
                {t("proposal.titleLine2")}
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#475569] leading-relaxed max-w-sm">
              {t("proposal.subtitle")}
            </p>
          </div>

          {/* Right Action Cards (Institutional Style) */}
          <div
            className={`lg:col-span-8 grid grid-cols-1 ${
              cards.length > 1 ? "sm:grid-cols-2" : "max-w-md"
            } gap-6`}
          >
            {cards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={card.action}
                className="group text-left bg-white border border-[#E5E7EB] hover:border-[#CBD5E1] rounded-[4px] shadow-[0_1px_3px_rgba(15,23,42,0.05)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] transition-all duration-150 flex flex-col justify-between overflow-hidden cursor-pointer focus:outline-none min-h-[260px] sm:min-h-[280px]"
                style={{ borderTop: `3px solid ${card.accent}` }}
              >
                <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-4">
                    <div
                      className="w-12 h-12 rounded-[4px] flex items-center justify-center border shrink-0 transition-transform duration-150 group-hover:scale-105"
                      style={{
                        backgroundColor: card.tint,
                        borderColor: card.borderTint,
                        color: card.accent,
                      }}
                    >
                      <card.Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold tracking-[0.16em] text-[#94A3B8]">
                      {card.number}
                    </span>
                  </div>

                  <h2 className="mt-10 text-xl sm:text-2xl font-extrabold text-[#0F172A] group-hover:text-[#7B1E4A] transition-colors tracking-tight leading-snug">
                    {card.title}
                  </h2>
                </div>

                <div className="px-7 sm:px-8 py-4 bg-[#F8FAFC] border-t border-[#E5E7EB] flex items-center justify-between gap-3">
                  <span
                    className="text-xs sm:text-sm font-bold tracking-[0.04em]"
                    style={{ color: card.accent }}
                  >
                    {card.ctaLabel}
                  </span>
                  <span
                    className="w-8 h-8 rounded-[4px] flex items-center justify-center transition-transform duration-150 group-hover:translate-x-0.5"
                    style={{
                      backgroundColor: card.isPrimary ? card.accent : "#FFFFFF",
                      color: card.isPrimary ? "#FFFFFF" : card.accent,
                      border: card.isPrimary ? "none" : `1px solid ${card.borderTint}`,
                    }}
                  >
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Proposal;
