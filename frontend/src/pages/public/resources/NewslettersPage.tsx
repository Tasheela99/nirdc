import React, { useState } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import { PublicSectionHeader } from "@/components/public/PublicPrimitives";
import { Mail, Calendar, ArrowRight, Download, CheckCircle2 } from "lucide-react";

const newsletterIssues = [
  {
    issue: "Issue 12 — Dec 2024",
    title: "Year-End Renaissance: 20 Commercialisation Breakthroughs of 2024",
    highlight:
      "A special retrospective honoring top innovators in nanotech, agri-bio, and green energy who achieved market deployment this year.",
    date: "December 2024",
  },
  {
    issue: "Issue 11 — Nov 2024",
    title: "Venture Capital Influx: Mobilising Foreign Direct Innovation Investment",
    highlight:
      "Insights into our Singapore and Tokyo bilateral investor roadshows, with over $12M pledged for Sri Lankan deep-tech spin-offs.",
    date: "November 2024",
  },
  {
    issue: "Issue 10 — Oct 2024",
    title: "Patenting Indigenous Science: Protecting Sovereign Herbal & Biological IP",
    highlight:
      "Special feature on Ayurvedic pharmacology standardization and patent filings in major global regulatory jurisdictions.",
    date: "October 2024",
  },
  {
    issue: "Issue 09 — Sep 2024",
    title: "University Spin-Offs in Action: Campus Labs to Factory Floors",
    highlight:
      "Profiling 4 student-led hardware robotics ventures from Moratuwa and Peradeniya expanding into commercial pilot manufacturing.",
    date: "September 2024",
  },
  {
    issue: "Issue 08 — Aug 2024",
    title: "Clean Technology Corridors: Sri Lanka's Graphite & Battery Frontier",
    highlight:
      "In-depth analysis of value addition in high-purity vein graphite for international EV battery manufacturing consortia.",
    date: "August 2024",
  },
  {
    issue: "Issue 07 — Jul 2024",
    title: "Democratising Seed Funding: Regional Innovation Grants Unveiled",
    highlight:
      "How NIRDC’s provincial outreach centers are funding rural inventions across agriculture, water filtration, and solar drying.",
    date: "July 2024",
  },
];

const NewslettersPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Resources"
        title="Newsletters"
        subtitle="Curated monthly roundups of high-impact research, commercialisation milestones, and venture opportunities."
        breadcrumbs={[
          { label: "Resources", href: "/resources/newsletters" },
          { label: "Newsletters" },
        ]}
      />

      <div className="pub-container py-14 sm:py-20 space-y-14">
        {/* Subscription Banner */}
        <div className="pub-card border-l-[3px] border-l-[#7B1E4A] p-7 sm:p-10 max-w-3xl mx-auto text-center space-y-5">
          <div className="w-11 h-11 mx-auto rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center">
            <Mail size={20} aria-hidden="true" />
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
            Subscribe to NIRDC Innovation Digest
          </h2>
          <p className="text-[#475569] text-sm max-w-xl mx-auto leading-relaxed">
            Receive exclusive monthly updates on new grant openings, investment roadshows, patent
            disclosures, and breakthrough technologies directly to your inbox.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Thank you! You are now subscribed to our newsletter.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your official email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pub-input flex-1"
              />
              <button type="submit" className="pub-btn-primary shrink-0">
                <span>Subscribe</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </form>
          )}
        </div>

        {/* Newsletter Archive */}
        <div className="space-y-10">
          <PublicSectionHeader
            title="Newsletter Archive"
            subtitle="Catch up on past issues, stories of innovation triumphs, and strategic sector roundups."
          />

          <div className="pub-editorial-grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {newsletterIssues.map((item, index) => (
              <div key={index} className="pub-editorial-cell flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-3.5">
                    <span className="text-[11px] font-bold text-[#7B1E4A] uppercase tracking-[0.1em]">
                      {item.issue}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} aria-hidden="true" />
                      {item.date}
                    </span>
                  </div>

                  <h3 className="font-bold text-base sm:text-lg text-[#0F172A] mb-2.5 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-sm text-[#475569] leading-relaxed mb-6">{item.highlight}</p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
                  <span className="text-xs font-medium text-[#64748B]">PDF Edition</span>
                  <button
                    type="button"
                    onClick={() => alert(`Reading ${item.title}...`)}
                    className="text-xs font-semibold text-[#7B1E4A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download size={13} aria-hidden="true" />
                    <span>Download Edition</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewslettersPage;
