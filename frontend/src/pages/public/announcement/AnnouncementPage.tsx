import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Search, X, ArrowRight, ArrowLeft, Calendar } from "lucide-react";
import DOMPurify from "dompurify";
import announcementApi from "../../../api/AnnouncementApi.ts";
import { useTranslation } from "react-i18next";
import PublicPageHero from "@/components/public/PublicPageHero";
import {
  PublicEmptyState,
  PublicErrorState,
  PublicLoadingState,
} from "@/components/public/PublicPrimitives";

const AllAnnouncementScreen = () => {
  const { t, i18n } = useTranslation();
  const [announcementList, setAnnouncementList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const placeholderImage = "https://fakeimg.pl/600x400";

  const fetchAnnouncement = async () => {
    setError("");
    setIsLoading(true);

    try {
      const response = (await announcementApi.getAllAnnouncements()) as any;
      if (response.status === true) {
        setAnnouncementList(response.data);
      } else {
        setError("Failed to fetch announcement. Please try again.");
      }
    } catch {
      setError("Network error occurred. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncement();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === "Escape" && searchQuery) {
        setSearchQuery("");
        searchInputRef.current?.blur();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [searchQuery]);

  const filteredAnnouncement = useMemo(() => {
    if (!searchQuery.trim()) return announcementList;

    return announcementList.filter((item: any) => {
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

      const title = getLocalizedField("title") || "";
      const description = getLocalizedField("description") || "";

      return (
        title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [announcementList, searchQuery, i18n.language]);

  const clearSearch = () => setSearchQuery("");

  const highlightSearchTerm = (text: string, searchTerm: string) => {
    if (!searchTerm.trim()) return text;
    const regex = new RegExp(`(${searchTerm})`, "gi");
    return text.replace(regex, '<mark class="bg-amber-100 px-1 rounded-xs">$1</mark>');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge={t("header.announcements", "Announcements")}
        title={t("header.announcements", "Announcements & Updates")}
        subtitle={t(
          "announcementsSubtitle",
          "Stay informed with official circulars, procurement notices, and updates from NIRDC."
        )}
        breadcrumbs={[{ label: t("header.announcements", "Announcements") }]}
      />

      <section className="pub-container py-12 sm:py-16 space-y-8">
        {isLoading ? (
          <PublicLoadingState label="Loading announcements..." />
        ) : error ? (
          <PublicErrorState message={error} onRetry={fetchAnnouncement} />
        ) : (
          <>
            <div className="pub-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={16}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search announcement articles... (Ctrl+K)"
                  className="pub-input !pl-10 !pr-9"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                    title="Clear search (Esc)"
                    aria-label="Clear search"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs sm:text-sm text-[#475569] font-medium">
                  {filteredAnnouncement.length}{" "}
                  {filteredAnnouncement.length === 1 ? "announcement" : "announcements"}
                </span>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="pub-btn-subtle !min-h-[34px] !py-1 !px-3 text-xs"
                  >
                    Clear search
                  </button>
                )}
              </div>
            </div>

            {searchQuery && (
              <div className="pub-card border-l-[3px] border-l-[#7B1E4A] px-5 py-3.5 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-[#0F172A]">
                  {filteredAnnouncement.length > 0
                    ? `Found ${filteredAnnouncement.length} result${filteredAnnouncement.length !== 1 ? "s" : ""} for "${searchQuery}"`
                    : `No results found for "${searchQuery}"`}
                </p>
                <button
                  type="button"
                  onClick={clearSearch}
                  className="text-xs font-semibold text-[#7B1E4A] hover:underline shrink-0"
                >
                  Clear Search
                </button>
              </div>
            )}

            {announcementList.length === 0 ? (
              <PublicEmptyState
                title="No announcements available at the moment."
                description="Please check back later for updates."
              />
            ) : filteredAnnouncement.length === 0 && searchQuery ? (
              <PublicEmptyState
                icon={<Search size={22} aria-hidden="true" />}
                title="No articles match your search"
                description="Try searching with different keywords or check your spelling."
                action={
                  <button type="button" onClick={clearSearch} className="pub-btn-primary">
                    Clear Search
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAnnouncement.map((item: any) => {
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

                  const title = getLocalizedField("title") || "Untitled Announcement";
                  const content =
                    getLocalizedField("description") || "Content not available at the moment.";
                  const image =
                    currentLang.startsWith("si") && item.imageSi
                      ? item.imageSi
                      : currentLang.startsWith("ta") && item.imageTa
                      ? item.imageTa
                      : currentLang.startsWith("en") && item.imageEn
                      ? item.imageEn
                      : item.commonImage;

                  return (
                    <article
                      key={item._id}
                      className="pub-card-interactive overflow-hidden flex flex-col justify-between group"
                    >
                      <div>
                        <div className="aspect-[16/10] overflow-hidden bg-slate-100 border-b border-[#E5E7EB]">
                          <img
                            src={image || placeholderImage}
                            alt={title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>

                        <div className="p-6">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B] mb-2.5">
                            <Calendar size={12} aria-hidden="true" />
                            <span>
                              {item.date
                                ? new Date(item.date).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })
                                : "Date not available"}
                            </span>
                          </div>

                          <h2
                            className="text-base sm:text-lg font-bold text-[#0F172A] mb-2.5 line-clamp-2 group-hover:text-[#7B1E4A] transition-colors leading-snug"
                            dangerouslySetInnerHTML={{
                              __html: DOMPurify.sanitize(highlightSearchTerm(title, searchQuery)),
                            }}
                          />

                          <div
                            className="text-[#475569] text-sm line-clamp-3 prose prose-sm max-w-none"
                            dangerouslySetInnerHTML={{
                              __html: DOMPurify.sanitize(highlightSearchTerm(content, searchQuery)),
                            }}
                          />
                        </div>
                      </div>

                      <div className="px-6 pb-5 pt-3 border-t border-[#F1F5F9]">
                        <Link
                          to={`/announcements/${item.slug || item._id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#7B1E4A] hover:underline"
                        >
                          <span>Read More</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="pt-4 text-center">
              <Link to="/" className="pub-btn-outline">
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default AllAnnouncementScreen;
