import { FC, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Cpu,
  Sprout,
  Globe2,
  Heart,
  Users,
  MoreHorizontal,
  ArrowRight,
} from "lucide-react";
import PublicPageHero from "@/components/public/PublicPageHero";

const avenues = [
  {
    title: "TECHNOLOGY",
    displayTitle: "Technology",
    items: [
      "Engineering",
      "AI",
      "Information Technology",
      "Communication",
      "Maritime",
      "Power & Energy",
      "Transport & Other Technologies",
    ],
    Icon: Cpu,
  },
  {
    title: "FOOD & SUSTENANCE",
    displayTitle: "Food & Sustenance",
    items: ["Agriculture", "Fisheries", "Livestock", "Food Security & Safety"],
    Icon: Sprout,
  },
  {
    title: "ENVIRONMENT",
    displayTitle: "Environment",
    items: ["Land", "Water", "Air", "Mineral Resources", "Forest Resources"],
    Icon: Globe2,
  },
  {
    title: "WELL-BEING & INTELLECTUAL",
    displayTitle: "Well-being & Intellectual",
    items: ["Health", "Education", "Science"],
    Icon: Heart,
  },
  {
    title: "SOCIAL DEVELOPMENT",
    displayTitle: "Social Development",
    items: ["Arts & Culture", "History", "Heritage"],
    Icon: Users,
  },
  {
    title: "OTHER",
    displayTitle: "Other",
    items: ["Interdisciplinary Research", "Cross-Sector Innovation"],
    Icon: MoreHorizontal,
  },
];

const RelevantAvenuesScreen: FC = () => {
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  useEffect(() => {
    const savedOption = localStorage.getItem("selectedOption");
    if (savedOption) setSelectedOption(savedOption);
  }, []);

  const handleCardClick = (title: string) => {
    let route = "";
    if (selectedOption === "I have an R&D Proposal") {
      route = `/research-proposal-application/${title}`;
    } else if (selectedOption === "I Want to Invest") {
      route = `/investor-application/${title}`;
    } else if (selectedOption === "Proposal & Funding Ready") {
      route = `/research-investment-application/${title}`;
    } else {
      const opt = (selectedOption || "").toUpperCase();
      if (opt.includes("PROPOSAL") && !opt.includes("FINANCIAL")) {
        route = `/research-proposal-application/${title}`;
      } else if (opt.includes("INVEST")) {
        route = `/investor-application/${title}`;
      } else if (opt.includes("FINANCIAL")) {
        route = `/research-investment-application/${title}`;
      } else {
        route = "/";
      }
    }
    navigate(route, { state: { avenue: title } });
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Project Proposals"
        title="Select the Relevant Avenue"
        subtitle="Choose the sector or domain that best aligns with your research output or commercialization investment."
        breadcrumbs={[
          { label: "Project Proposals", href: "/proposal" },
          { label: "Relevant Avenues" },
        ]}
      />

      <section className="pub-container py-14 sm:py-20">
        <div className="pub-editorial-grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {avenues.map((avenue, index) => (
            <div
              key={index}
              role="button"
              tabIndex={0}
              onClick={() => handleCardClick(avenue.title)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleCardClick(avenue.title);
                }
              }}
              className="pub-editorial-cell group cursor-pointer flex flex-col justify-between text-left"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-10 h-10 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center shrink-0">
                    <avenue.Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B]">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#0F172A] group-hover:text-[#7B1E4A] transition-colors mb-4">
                  {avenue.displayTitle}
                </h3>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {avenue.items.filter(Boolean).map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-block text-xs font-medium px-2.5 py-1 rounded-[4px] bg-[#F8FAFC] border border-[#E5E7EB] text-[#475569]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#7B1E4A]">
                <span>Explore</span>
                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default RelevantAvenuesScreen;
