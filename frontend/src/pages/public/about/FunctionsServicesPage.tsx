import React from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import { PublicSectionHeader } from "@/components/public/PublicPrimitives";
import { useTranslation } from "react-i18next";

const FunctionsServicesPage: React.FC = () => {
  const { t } = useTranslation();

  const functionsList: string[] = t("functionsServices.functionsList", {
    returnObjects: true,
    defaultValue: [
      "ආසන්න වශයෙන් නිම කරන ලද පර්යේෂණ හා සංවර්ධන (R&D) ව්‍යාපෘති සඳහා රජයේ මූල්‍ය ප්‍රතිපාදන (රුපියල් මිලියන 500 ක් දක්වා) ලබා දීම.",
      "සම්පූර්ණ කරන ලද පර්යේෂණ හා සංවර්ධන (R&D) ව්‍යාපෘති වලට ආයෝජකයින් ගැලපීම.",
      "දැනටමත් ආයෝජකයන් සම්බන්ධ කරගෙන සිටින පර්යේෂකයන්ගේ ගැටළු විසදීම.",
      "පර්යේෂණ හා සංවර්ධන ආශ්‍රිතව ජනතාව දැනුවත් කිරීම සහ පර්යේෂණ ආශ්‍රිත දැනුම ප්‍රචාරය කිරීම.",
    ],
  }) as string[];

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge={t("header.services", "Functions & Services")}
        title={t("functionsServices.title", "Functions & Services")}
        subtitle={t(
          "functionsServices.subtitle",
          "Key commercialisation services provided by the National Initiative for Research and Development Commercialisation for state and semi-government institutions, researchers, innovators, and entrepreneurs."
        )}
        breadcrumbs={[
          { label: t("functionsServices.title", "Functions & Services") },
        ]}
      />

      <section className="pub-container py-14 sm:py-20 space-y-12">
        {/* Intro Narrative Card */}
        <div className="pub-card border-l-[3px] border-l-[#7B1E4A] p-7 sm:p-9 max-w-4xl mx-auto">
          <p className="text-[#475569] text-sm sm:text-base leading-relaxed">
            {t(
              "functionsServices.intro",
              "The main services provided by the National Initiative for Research and Development Commercialisation (NIRDC) for state and semi-government institutions, researchers, innovators, and entrepreneurs regarding the commercialisation of Research and Development (R&D) projects are outlined below:"
            )}
          </p>
        </div>

        {/* Key Functions Architectural 2-Column Grid */}
        <div className="space-y-10">
          <PublicSectionHeader
            title={t("functionsServices.mainFunctionsTitle", "Key Functions")}
          />

          <div className="pub-editorial-grid grid-cols-1 md:grid-cols-2">
            {Array.isArray(functionsList) &&
              functionsList.map((item, index) => (
                <div key={index} className="pub-editorial-cell flex items-start gap-4">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] font-mono text-xs font-bold text-[#7B1E4A] shrink-0">
                    0{index + 1}
                  </span>
                  <p className="text-sm sm:text-base font-medium text-[#0F172A] leading-relaxed pt-1">
                    {item}
                  </p>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FunctionsServicesPage;
