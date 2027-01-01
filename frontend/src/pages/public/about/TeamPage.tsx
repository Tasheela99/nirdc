import React, { useState, useEffect } from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import { Mail, Linkedin, Phone } from "lucide-react";
import aboutUsContentApi, { TeamMemberData, getMultiLangText } from "@/api/AboutUsContentApi";
import { useTranslation } from "react-i18next";

const defaultTeamMembers = [
  {
    name: "Dr. Kalinga Wickramasinghe",
    role: "Director General",
    division: "Executive Directorate",
    bio: "Ph.D. in Materials Science with over 20 years of experience directing technology transfer initiatives across Asia and Europe.",
    initials: "KW",
    color: "from-purple-600 to-pink-600",
    phone: "+94 11 267 8901",
    email: "dg@nirdc.gov.lk",
    linkedin: "https://linkedin.com",
    image: undefined as string | undefined,
  },
  {
    name: "Prof. Anoma Jayawardena",
    role: "Head of Research Evaluation",
    division: "Scientific Directorate",
    bio: "Senior Fellow at the National Academy of Sciences, expert in biomedical engineering and multi-institutional academic consortia.",
    initials: "AJ",
    color: "from-pink-600 to-rose-600",
    phone: "+94 11 267 8902",
    email: "anoma.j@nirdc.gov.lk",
    linkedin: "https://linkedin.com",
    image: undefined as string | undefined,
  },
  {
    name: "Mr. Rohan Senanayake",
    role: "Director of Capital & Venture Alliances",
    division: "Commercialisation Directorate",
    bio: "Former venture capital partner managing private equity funds across frontier Asian markets, specializing in deep-tech syndication.",
    initials: "RS",
    color: "from-blue-600 to-indigo-600",
    phone: "+94 11 267 8903",
    email: "rohan.s@nirdc.gov.lk",
    linkedin: "https://linkedin.com",
    image: undefined as string | undefined,
  },
  {
    name: "Attorney Devika Weerakoon",
    role: "Head of Legal & Intellectual Property",
    division: "IP & Governance Directorate",
    bio: "Specialist in WIPO patent drafting, cross-border technology licensing, and sovereign digital asset protections.",
    initials: "DW",
    color: "from-emerald-600 to-teal-600",
    phone: "+94 11 267 8904",
    email: "devika.w@nirdc.gov.lk",
    linkedin: "https://linkedin.com",
    image: undefined as string | undefined,
  },
  {
    name: "Eng. Chathura Samarasinghe",
    role: "Director of Technology Incubation",
    division: "Innovation Directorate",
    bio: "Serial entrepreneur and robotics engineer with 3 successful hardware startups and 12 granted international patents.",
    initials: "CS",
    color: "from-amber-600 to-orange-600",
    phone: "+94 11 267 8905",
    email: "chathura.s@nirdc.gov.lk",
    linkedin: "https://linkedin.com",
    image: undefined as string | undefined,
  },
  {
    name: "Ms. Shanika Perera",
    role: "Head of Strategic Communications & Outreach",
    division: "Public Engagement",
    bio: "Expert in brand positioning, international stakeholder relations, and youth innovation summit orchestrations.",
    initials: "SP",
    color: "from-fuchsia-600 to-pink-600",
    phone: "+94 11 267 8906",
    email: "shanika.p@nirdc.gov.lk",
    linkedin: "https://linkedin.com",
    image: undefined as string | undefined,
  },
];

const TeamPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "en";

  const [dbMembers, setDbMembers] = useState<TeamMemberData[]>([]);

  useEffect(() => {
    let isMounted = true;
    aboutUsContentApi
      .getPublicTeamMembers()
      .then((res) => {
        if (res?.data && Array.isArray(res.data) && res.data.length > 0 && isMounted) {
          setDbMembers(res.data);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const items =
    dbMembers.length > 0
      ? dbMembers.map((m) => {
          const name = getMultiLangText(m.name, currentLang);
          const initials =
            m.initials ||
            name
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase() ||
            "TM";

          return {
            name,
            role: getMultiLangText(m.role, currentLang),
            division: getMultiLangText(m.division, currentLang, "Executive"),
            bio: getMultiLangText(m.bio, currentLang),
            initials,
            color: m.color || "from-purple-600 to-pink-600",
            phone: m.phone,
            email: m.email,
            linkedin: m.linkedin,
            image: m.image,
          };
        })
      : defaultTeamMembers;

  return (
    <div className={(embedded ? "" : "min-h-screen ") + "bg-[#F5F6F8] text-[#0F172A]"}>
      <PublicPageHero
        variant={embedded ? "section" : "hero"}
        badge={t("header.about", "Leadership")}
        title={t("header.aboutTeam", "Our Team")}
        subtitle="The dedicated professionals, scientists, legal minds, and venture experts driving NIRDC's operational excellence."
        breadcrumbs={[
          { label: t("header.about", "About"), href: "/about-us" },
          { label: t("header.aboutTeam", "Our Team") },
        ]}
      />

      <div className="pub-container py-14 sm:py-20">
        <div className="pub-editorial-grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {items.map((member, index) => (
            <div key={index} className="pub-editorial-cell flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 mb-5">
                  {member.image ? (
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-14 h-14 rounded-[4px] object-cover border border-[#E5E7EB] shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-[4px] bg-[#0F172A] text-white font-bold text-base flex items-center justify-center shrink-0">
                      {member.initials}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-[11px] font-bold text-[#7B1E4A] uppercase tracking-[0.1em] mt-1">
                      {member.role}
                    </p>
                    <span className="text-xs text-[#64748B] block mt-0.5">
                      {member.division}
                    </span>
                  </div>
                </div>

                <p className="text-[#475569] text-sm leading-relaxed mb-6">
                  {member.bio}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] flex items-center gap-2">
                {member.phone && (
                  <a
                    href={`tel:${member.phone}`}
                    className="w-9 h-9 rounded-[4px] border border-[#E5E7EB] text-[#475569] hover:border-[#7B1E4A] hover:text-[#7B1E4A] hover:bg-[#FDF2F7] inline-flex items-center justify-center transition-colors"
                    title={member.phone}
                    aria-label={`Call ${member.name}`}
                  >
                    <Phone size={15} aria-hidden="true" />
                  </a>
                )}
                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="w-9 h-9 rounded-[4px] border border-[#E5E7EB] text-[#475569] hover:border-[#7B1E4A] hover:text-[#7B1E4A] hover:bg-[#FDF2F7] inline-flex items-center justify-center transition-colors"
                    title={member.email}
                    aria-label={`Email ${member.name}`}
                  >
                    <Mail size={15} aria-hidden="true" />
                  </a>
                )}
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-[4px] border border-[#E5E7EB] text-[#475569] hover:border-[#7B1E4A] hover:text-[#7B1E4A] hover:bg-[#FDF2F7] inline-flex items-center justify-center transition-colors"
                    title="LinkedIn Profile"
                    aria-label={`${member.name} on LinkedIn`}
                  >
                    <Linkedin size={15} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamPage;
