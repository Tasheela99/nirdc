import { FC, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { User, UserCheck, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import PublicAuthLayout from "../../components/public/PublicAuthLayout.tsx";
import authLoginUserImg from "../../assets/auth/auth-login-user.jpg";

const LoginSelectScreen: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const cards = [
    {
      id: "login-user",
      eyebrow: "APPLICANT ACCESS",
      title: t("auth.loginSelect.userTitle", "Sign In as User"),
      description: t(
        "auth.loginSelect.userDesc",
        "Submit new R&D or commercialization proposals and track your applications."
      ),
      Icon: User,
      action: () => navigate("/login/user", { state: location.state }),
    },
    {
      id: "login-reviewer",
      eyebrow: "EXPERT EVALUATION",
      title: t("auth.loginSelect.reviewerTitle", "Sign In as Reviewer"),
      description: t(
        "auth.loginSelect.reviewerDesc",
        "Access the reviewer dashboard to evaluate assigned research proposals."
      ),
      Icon: UserCheck,
      action: () => navigate("/login/reviewer", { state: location.state }),
    },
  ];

  return (
    <PublicAuthLayout
      title={`${t("auth.loginSelect.titleLine1", "Sign In to")} ${t("auth.loginSelect.titleLine2", "Your Account")}`}
      subtitle={t(
        "auth.loginSelect.subtitle",
        "Choose whether to sign in as a Normal User / Applicant or as an Expert Reviewer."
      )}
      brandingHeading={t("auth.welcomeBack", "Welcome Back to NIRDC")}
      brandingText={t(
        "auth.welcomeSubtext",
        "Access your national R&D commercialisation portal to manage submissions or review research proposals."
      )}
      heroImage={authLoginUserImg}
      badgeText="PORTAL ACCESS"
      maxWidthClass="max-w-xl"
      leftWidthClass="lg:w-[44%]"
      rightWidthClass="lg:w-[56%]"
    >
      <div className="space-y-4">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={card.action}
            className="group w-full text-left bg-white hover:bg-[#FDF2F7]/50 border border-[#E5E7EB] hover:border-[#7B1E4A] border-l-[3px] border-l-[#7B1E4A] rounded-[4px] p-5 sm:p-6 flex items-start gap-4 transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#7B1E4A]/35"
          >
            <div className="w-11 h-11 rounded-[4px] bg-[#FDF2F7] text-[#7B1E4A] flex items-center justify-center shrink-0 group-hover:bg-[#7B1E4A] group-hover:text-white transition-colors">
              <card.Icon size={22} strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#7B1E4A] mb-1">
                {card.eyebrow}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#0F172A] group-hover:text-[#7B1E4A] transition-colors">
                {card.title}
              </h2>
              <p className="mt-1 text-sm text-[#475569] leading-relaxed">
                {card.description}
              </p>
            </div>
            <ArrowRight
              size={18}
              className="text-[#94A3B8] group-hover:text-[#7B1E4A] group-hover:translate-x-1 transition-all shrink-0 mt-1"
            />
          </button>
        ))}

        <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#7B1E4A] hover:text-[#63173B] hover:underline cursor-pointer"
          >
            <span>{t("auth.loginSelect.noAccount", "Don't have an account? Register")}</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </PublicAuthLayout>
  );
};

export default LoginSelectScreen;
