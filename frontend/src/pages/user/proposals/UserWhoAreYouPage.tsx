import { FC, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Wallet, University, Users, Wrench, ArrowRight, ArrowLeft } from "lucide-react";
import UserContext from "../../../store/UserContext.tsx";

const WhoAreYou: FC = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useContext(UserContext);
  const { t } = useTranslation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const applicationCards = [
    {
      id: "rnd-50m",
      number: "01",
      title: t("formsV2.portal.cards.rnd50m.title"),
      accent: "#7B1E4A",
      tint: "#FDF2F7",
      borderTint: "#F3D6E4",
      Icon: Wallet,
      route: "/applications/research-commercialization",
    },
    {
      id: "comm-500m",
      number: "02",
      title: t("formsV2.portal.cards.comm500m.title"),
      accent: "#7B1E4A",
      tint: "#FDF2F7",
      borderTint: "#F3D6E4",
      Icon: University,
      route: "/applications/commercialization",
    },
    {
      id: "investor-matching",
      number: "03",
      title: t("formsV2.portal.cards.investorMatching.title"),
      accent: "#6D28D9",
      tint: "#F5F3FF",
      borderTint: "#E4DCFE",
      Icon: Users,
      route: "/applications/investor-matching",
    },
    {
      id: "problem-solving",
      number: "04",
      title: t("formsV2.portal.cards.problemSolving.title"),
      accent: "#6D28D9",
      tint: "#F5F3FF",
      borderTint: "#E4DCFE",
      Icon: Wrench,
      route: "/applications/problem-solving",
    },
  ];

  const handleCardClick = (route: string) => {
    if (isLoggedIn) {
      navigate(route);
    } else {
      navigate("/login", { state: { redirectTo: route } });
    }
  };

  return (
    <div className="flex-1 flex items-center bg-[#F5F6F8] text-[#0F172A] py-12 sm:py-16 lg:py-20">
      <div className="pub-container w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Heading Column (Original Side-by-Side Layout) */}
          <div className="lg:col-span-4 pt-1 text-left">
            <button
              type="button"
              onClick={() => navigate("/proposal")}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#475569] hover:text-[#7B1E4A] transition-colors cursor-pointer mb-5"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>
                {t("proposal.titleLine1")} {t("proposal.titleLine2")}
              </span>
            </button>

            <div className="w-9 h-[2.5px] bg-[#7B1E4A] mb-4" aria-hidden="true" />
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.12] text-[#0F172A]">
              {t("formsV2.portal.headingLine1")}
              <span className="block text-[#7B1E4A] mt-1">
                {t("formsV2.portal.headingLine2")}
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#475569] leading-relaxed max-w-sm">
              {t("formsV2.portal.subheading")}
            </p>
          </div>

          {/* Right 2x2 Grid of 4 Institutional Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {applicationCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card.route)}
                className="group text-left bg-white border border-[#E5E7EB] hover:border-[#CBD5E1] rounded-[4px] shadow-[0_1px_3px_rgba(15,23,42,0.05)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] transition-all duration-150 flex flex-col justify-between overflow-hidden cursor-pointer focus:outline-none min-h-[230px] sm:min-h-[245px]"
                style={{ borderTop: `3px solid ${card.accent}` }}
              >
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="w-11 h-11 rounded-[4px] flex items-center justify-center border shrink-0 transition-transform duration-150 group-hover:scale-105"
                      style={{
                        backgroundColor: card.tint,
                        borderColor: card.borderTint,
                        color: card.accent,
                      }}
                    >
                      <card.Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold tracking-[0.16em] text-[#94A3B8]">
                      {card.number}
                    </span>
                  </div>

                  <h2 className="mt-7 text-base sm:text-lg font-bold text-[#0F172A] group-hover:text-[#7B1E4A] transition-colors tracking-tight leading-snug">
                    {card.title}
                  </h2>
                </div>

                <div className="px-6 sm:px-7 py-3.5 bg-[#F8FAFC] border-t border-[#E5E7EB] flex items-center justify-between gap-3">
                  <span
                    className="text-xs font-bold tracking-[0.04em]"
                    style={{ color: card.accent }}
                  >
                    {t("formsV2.portal.startApplication")}
                  </span>
                  <ArrowRight
                    size={15}
                    style={{ color: card.accent }}
                    className="transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhoAreYou;
