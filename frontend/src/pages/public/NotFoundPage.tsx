import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";
import logo from "@/assets/NIRDC-logo-SVG.svg";
import { useTranslation } from "react-i18next";

const NotFoundScreen = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="min-h-[78vh] flex items-center justify-center bg-[#F5F6F8] px-4 py-16">
      <div className="pub-card border-t-[3px] border-t-[#7B1E4A] w-full max-w-lg p-8 sm:p-12 text-center">
        <img
          src={logo}
          alt="NIRDC Logo"
          className="h-9 w-auto mx-auto mb-6 opacity-75 object-contain"
        />

        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7B1E4A] mb-2">
          Error 404
        </p>

        <h1 className="text-6xl sm:text-7xl font-extrabold tracking-tight text-[#0F172A] leading-none select-none mb-4">
          404
        </h1>

        <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mb-2">
          {t("notFound.title")}
        </h2>
        <p className="text-[#475569] text-sm max-w-md mx-auto leading-relaxed">
          {t("notFound.description")}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="pub-btn-primary w-full sm:w-auto"
          >
            <Home size={16} aria-hidden="true" />
            <span>{t("notFound.backToHome")}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="pub-btn-outline w-full sm:w-auto"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{t("notFound.goBack")}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundScreen;
