import { FC, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Wallet, University, Users, Wrench } from "lucide-react";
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
      title: t("formsV2.portal.cards.rnd50m.title"),
      Icon: Wallet,
      route: "/applications/rnd",
    },
    {
      id: "comm-500m",
      title: t("formsV2.portal.cards.comm500m.title"),
      Icon: University,
      route: "/applications/commercialization",
    },
    {
      id: "investor-matching",
      title: t("formsV2.portal.cards.investorMatching.title"),
      Icon: Users,
      route: "/applications/investor-matching",
    },
    {
      id: "problem-solving",
      title: t("formsV2.portal.cards.problemSolving.title"),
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
    <div className="min-h-[calc(100vh-80px)] flex flex-col justify-center bg-white dark:bg-[#0D050A] py-20 sm:py-24">
      <div className="max-w-screen-xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Heading Column (No Badge, Top-Left Aligned) */}
          <div className="lg:col-span-4 pt-1 pr-2">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-white">
              {t("formsV2.portal.headingLine1", "Select an")}
              <span className="block text-primary dark:text-[#FAD154] mt-1">
                {t("formsV2.portal.headingLine2", "Application")}
              </span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-500 dark:text-slate-300 leading-relaxed max-w-sm">
              {t("formsV2.portal.subheading")}
            </p>
          </div>

          {/* Right 2x2 Grid of 4 Large Flat Soft-Tinted Application Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-7">
            {applicationCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card.route)}
                className="group text-left rounded-2xl bg-[#FAF3F7] hover:bg-[#F4E7EE] dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-transparent hover:border-primary/20 dark:hover:border-white/15 p-8 sm:p-10 min-h-[250px] sm:min-h-[270px] flex flex-col justify-between transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <div>
                  <card.Icon
                    size={52}
                    strokeWidth={1.6}
                    className="text-primary dark:text-[#FAD154] transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug mt-8">
                  {card.title}
                </h2>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhoAreYou;
