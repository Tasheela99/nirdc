import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, Calendar } from "lucide-react";
import announcementApi from "../../../api/AnnouncementApi.ts";
import DOMPurify from "dompurify";
import { useTranslation } from "react-i18next";
import PublicPageHero from "@/components/public/PublicPageHero";
import {
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
} from "@/components/public/PublicPrimitives";

const AnnouncementViewScreen = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [announcementItem, setAnnouncementItem] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setError("");
      setIsLoading(true);

      try {
        const response = (await announcementApi.getAnnouncementById(id as string)) as any;
        if (response.success) {
          setAnnouncementItem(response.data);
        } else {
          setError(response.message || "Failed to fetch announcement item. Please try again.");
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        setError(
          `Network error occurred: ${errorMessage}. Please check your connection and try again.`
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] py-16">
        <PublicLoadingState label="Loading announcement..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] py-16 px-4">
        <PublicErrorState message={error} />
      </div>
    );
  }

  if (!announcementItem) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] py-16 px-4">
        <PublicEmptyState
          title="No announcement found."
          action={
            <Link to="/announcements" className="pub-btn-outline">
              {t("announcements.backToAnnouncements", "Back to Announcements")}
            </Link>
          }
        />
      </div>
    );
  }

  const currentLang = i18n.language || "en";
  const isFieldEmpty = (val: string) =>
    !val || (val.replace(/<[^>]*>?/gm, "").trim() === "" && !val.includes("<img"));

  const getLocalizedField = (fieldName: string) => {
    if (currentLang.startsWith("si")) {
      const val = announcementItem[`${fieldName}Si`];
      return isFieldEmpty(val) ? announcementItem[`${fieldName}En`] : val;
    }
    if (currentLang.startsWith("ta")) {
      const val = announcementItem[`${fieldName}Ta`];
      return isFieldEmpty(val) ? announcementItem[`${fieldName}En`] : val;
    }
    return announcementItem[`${fieldName}En`];
  };

  const title = getLocalizedField("title") || "No title available";
  const content = getLocalizedField("content") || "No content available";
  const image =
    currentLang.startsWith("si") && announcementItem.imageSi
      ? announcementItem.imageSi
      : currentLang.startsWith("ta") && announcementItem.imageTa
      ? announcementItem.imageTa
      : currentLang.startsWith("en") && announcementItem.imageEn
      ? announcementItem.imageEn
      : announcementItem.commonImage;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        compact
        badge={t("header.announcements", "Announcements")}
        title={title}
        subtitle={announcementItem.date || ""}
        breadcrumbs={[
          { label: t("header.announcements", "Announcements"), href: "/announcements" },
          { label: title },
        ]}
      />

      <section id="updates-announcement" className="pub-container py-10 sm:py-14">
        <div className="max-w-4xl mx-auto space-y-6">
          <Link
            to="/announcements"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7B1E4A] hover:underline"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>{t("announcements.backToAnnouncements", "Back to Announcements")}</span>
          </Link>

          <article className="pub-card overflow-hidden">
            {image && (
              <div className="w-full h-64 md:h-80 lg:h-96 bg-slate-100 border-b border-[#E5E7EB]">
                <img
                  className="w-full h-full object-cover"
                  src={image}
                  alt={title}
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            )}

            <div className="p-6 sm:p-10 space-y-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
                <Calendar size={13} aria-hidden="true" />
                <span>{announcementItem.date || "No date available"}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
                {title}
              </h1>

              <div className="pt-4 border-t border-[#E5E7EB] text-[#334155]">
                <div
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
                  style={{ lineHeight: 1.75 }}
                  className="prose prose-base sm:prose-lg max-w-none
                    prose-headings:text-[#0F172A] prose-headings:font-bold
                    prose-a:text-[#7B1E4A]
                    prose-blockquote:border-l-[3px] prose-blockquote:border-[#7B1E4A] prose-blockquote:pl-4
                    prose-img:rounded-[4px] prose-img:mx-auto"
                />
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
};

export default AnnouncementViewScreen;
