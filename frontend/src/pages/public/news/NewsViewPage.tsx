import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, Calendar } from "lucide-react";
import newsApi from "../../../api/NewsApi.ts";
import DOMPurify from "dompurify";
import { useTranslation } from "react-i18next";
import PublicPageHero from "@/components/public/PublicPageHero";
import {
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
} from "@/components/public/PublicPrimitives";

const NewsViewScreen = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [newsItem, setNewsItem] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setError("");
      setIsLoading(true);

      try {
        const response = (await newsApi.getNewsById(id)) as any;
        if (response.success) {
          setNewsItem(response.data);
        } else {
          setError(response.message || "Failed to fetch news item. Please try again.");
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
        <PublicLoadingState label="Loading article..." />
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

  if (!newsItem) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] py-16 px-4">
        <PublicEmptyState
          title="No news found."
          action={
            <Link to="/all-news" className="pub-btn-outline">
              {t("news.backToNews", "Back to News")}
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
      const val = newsItem[`${fieldName}Si`];
      return isFieldEmpty(val) ? newsItem[`${fieldName}En`] : val;
    }
    if (currentLang.startsWith("ta")) {
      const val = newsItem[`${fieldName}Ta`];
      return isFieldEmpty(val) ? newsItem[`${fieldName}En`] : val;
    }
    return newsItem[`${fieldName}En`];
  };

  const title = getLocalizedField("title") || "No title available";
  const content = getLocalizedField("content") || "No content available";
  const image =
    currentLang.startsWith("si") && newsItem.imageSi
      ? newsItem.imageSi
      : currentLang.startsWith("ta") && newsItem.imageTa
      ? newsItem.imageTa
      : currentLang.startsWith("en") && newsItem.imageEn
      ? newsItem.imageEn
      : newsItem.commonImage;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        compact
        badge={t("header.news", "News")}
        title={title}
        subtitle={newsItem.date || ""}
        breadcrumbs={[
          { label: t("header.updatesNews", "News & Updates"), href: "/all-news" },
          { label: title },
        ]}
      />

      <section id="updates-news" className="pub-container py-10 sm:py-14">
        <div className="max-w-4xl mx-auto space-y-6">
          <Link
            to="/all-news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7B1E4A] hover:underline"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>{t("news.backToNews", "Back to News")}</span>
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
                <span>{newsItem.date || "No date available"}</span>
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

export default NewsViewScreen;
