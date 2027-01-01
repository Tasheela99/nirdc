import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navigation, Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import DOMPurify from "dompurify";
import { ArrowRight, Calendar } from "lucide-react";
import newsApi from "../../../api/NewsApi.ts";
import { useTranslation } from "react-i18next";
import PublicPageHero from "../../../components/public/PublicPageHero.tsx";
import {
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
  PublicSectionHeader,
} from "../../../components/public/PublicPrimitives.tsx";

const NewsUpdatesScreen = () => {
  const { t, i18n } = useTranslation();
  const [newsList, setNewsList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchNews = async () => {
    setError("");
    setIsLoading(true);
    try {
      const response = (await newsApi.getAllNews()) as any;
      if (response.status === true) {
        setNewsList(response.data);
      } else {
        setError(t("news.fetchError"));
      }
    } catch {
      setError(t("news.networkError"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  return (
    <div id="updates-news" className="min-h-screen bg-[#F5F6F8]">
      <PublicPageHero
        badge={t("news.eyebrow", "NEWS & UPDATES")}
        title={t("news.sectionTitle")}
        subtitle={t("news.sectionSubtitle")}
        breadcrumbs={[
          { label: t("news.sectionTitle") },
        ]}
      />

      <section className="py-12 sm:py-16">
        <div className="pub-container">
          <PublicSectionHeader title={t("news.sectionTitle")} subtitle={t("news.sectionSubtitle")} />

          {isLoading ? (
            <PublicLoadingState />
          ) : error ? (
            <PublicErrorState
              message={error}
              onRetry={fetchNews}
              retryLabel={t("news.tryAgain")}
            />
          ) : newsList.length === 0 ? (
            <PublicEmptyState
              title={t("news.noNews", "No news updates available")}
              description={t("news.sectionSubtitle")}
            />
          ) : (
            <>
              <Swiper
                modules={[Navigation, Autoplay]}
                spaceBetween={24}
                slidesPerView={1}
                navigation={true}
                autoplay={{ delay: 7000, disableOnInteraction: true }}
                breakpoints={{
                  640: { slidesPerView: 1 },
                  768: { slidesPerView: 2 },
                  1024: { slidesPerView: 3 },
                }}
                loop={newsList.length > 3}
                className="pb-4"
              >
                {newsList.map((item: any) => {
                  const currentLang = i18n.language || "en";

                  const isFieldEmpty = (val: string) =>
                    !val || (val.replace(/<[^>]*>?/gm, "").trim() === "" && !val.includes("<img"));

                  const getLocalizedField = (fieldName: string) => {
                    if (currentLang.startsWith("si")) {
                      const val = item[`${fieldName}Si`];
                      return isFieldEmpty(val) ? item[`${fieldName}En`] : val;
                    }
                    if (currentLang.startsWith("ta")) {
                      const val = item[`${fieldName}Ta`];
                      return isFieldEmpty(val) ? item[`${fieldName}En`] : val;
                    }
                    return item[`${fieldName}En`];
                  };

                  const getLocalizedImage = () => {
                    if (currentLang.startsWith("si") && item.imageSi) return item.imageSi;
                    if (currentLang.startsWith("ta") && item.imageTa) return item.imageTa;
                    if (currentLang.startsWith("en") && item.imageEn) return item.imageEn;
                    return item.commonImage;
                  };

                  const title = getLocalizedField("title");
                  const content = getLocalizedField("content");
                  const image = getLocalizedImage();

                  return (
                    <SwiperSlide key={item._id}>
                      <article className="bg-white border border-[#E5E7EB] rounded-[4px] overflow-hidden hover:border-[#CBD5E1] hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)] transition-all duration-200 group flex flex-col h-full">
                        {/* Image */}
                        <div className="h-48 overflow-hidden relative bg-[#0F172A]">
                          <img
                            src={image || "https://fakeimg.pl/600x400"}
                            alt={title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                          />
                        </div>

                        {/* Content */}
                        <div className="p-6 flex flex-col flex-grow">
                          {/* Date */}
                          <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B] mb-2.5">
                            <Calendar size={13} className="text-[#7B1E4A]" />
                            {item.date
                              ? new Date(item.date).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })
                              : t("news.dateNotAvailable")}
                          </div>

                          {/* Title */}
                          <h3 className="text-base font-bold text-[#0F172A] mb-2.5 line-clamp-2 group-hover:text-[#7B1E4A] transition-colors leading-snug">
                            {title || t("news.untitledArticle")}
                          </h3>

                          {/* Description */}
                          <div
                            className="text-sm text-[#475569] mb-5 line-clamp-3 prose prose-sm max-w-none flex-grow"
                            dangerouslySetInnerHTML={{
                              __html: DOMPurify.sanitize(content || t("news.contentNotAvailable")),
                            }}
                          />

                          {/* Read More */}
                          <div className="pt-4 border-t border-[#E5E7EB]">
                            <Link
                              to={`/news-updates/${item.slug || item._id}`}
                              className="inline-flex items-center gap-1.5 text-[#7B1E4A] font-semibold hover:text-[#63173B] transition-colors text-xs uppercase tracking-wider"
                            >
                              {t("news.readMore")}
                              <ArrowRight size={13} />
                            </Link>
                          </div>
                        </div>
                      </article>
                    </SwiperSlide>
                  );
                })}
              </Swiper>

              {/* View All Link */}
              <div className="text-center mt-10">
                <Link
                  to="/all-news"
                  className="inline-flex items-center gap-2 bg-[#7B1E4A] hover:bg-[#63173B] text-white text-sm font-semibold px-6 py-3 rounded-[4px] transition-colors"
                >
                  {t("news.viewAllNews")}
                  <ArrowRight size={15} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default NewsUpdatesScreen;
