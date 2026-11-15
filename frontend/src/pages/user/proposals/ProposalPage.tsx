import { FC, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus, FolderOpen } from "lucide-react";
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
      title: t("proposal.submitNewProposal"),
      Icon: FilePlus,
      action: () => navigate("/applications"),
    },
    ...(isLoggedIn
      ? [
          {
            id: "view-mine",
            title: t("proposal.viewMyProposals"),
            Icon: FolderOpen,
            action: () => navigate("/view-my-proposals"),
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col justify-center bg-white dark:bg-[#0D050A] py-20 sm:py-24">
      <div className="max-w-screen-xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8 items-stretch">
          {/* Top-Left Title & Description Block (No Badge) */}
          <div className="flex flex-col justify-center py-2 pr-4">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-white">
              {t("proposal.titleLine1", "Manage Your")}
              <span className="block text-primary dark:text-[#FAD154] mt-1">
                {t("proposal.titleLine2", "Proposals")}
              </span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-500 dark:text-slate-300 leading-relaxed max-w-sm">
              {t(
                "proposal.subtitle",
                "Choose whether to submit a new application or track your existing submissions."
              )}
            </p>
          </div>

          {/* Larger Flat Soft-Tinted Category Cards */}
          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={card.action}
              className="group text-left rounded-2xl bg-[#FAF3F7] hover:bg-[#F4E7EE] dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-transparent hover:border-primary/20 dark:hover:border-white/15 p-9 sm:p-11 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <div>
                <card.Icon
                  size={54}
                  strokeWidth={1.6}
                  className="text-primary dark:text-[#FAD154] transition-transform duration-200 group-hover:scale-105"
                />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-12">
                {card.title}
              </h2>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Proposal;
