import PublicPageHero from "@/components/public/PublicPageHero";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Legal & Governance"
        title="NIRDC Privacy Policy"
        subtitle="How the National Initiative for Research and Development Commercialisation handles, protects, and governs personal data."
        breadcrumbs={[{ label: "Privacy Policy" }]}
      />

      <section className="pub-container py-12 sm:py-16">
        <div className="max-w-4xl mx-auto pub-card divide-y divide-[#E5E7EB]">
          <div className="p-6 sm:p-9 space-y-4">
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              This privacy notice will let you know what National Initiative for Research and
              Development Commercialisation (NIRDC), &lsquo;we&rsquo;, &lsquo;our&rsquo;,
              &lsquo;us&rsquo;, does with your personal data. We will tell you:
            </p>
            <ul className="list-disc pl-5 text-sm sm:text-base text-[#475569] space-y-1.5">
              <li>what information we need and why</li>
              <li>what we do with your information</li>
              <li>who we share your information with</li>
              <li>how long we keep your information</li>
              <li>the lawful basis we process your information under</li>
              <li>the rights you have</li>
            </ul>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              Some activities, services, and websites will have additional privacy notices or
              transparency statements providing more detail on how your information is used. To find
              out more about our work in funding research and innovation and supporting a thriving
              and inclusive research system, read more about what we do.
            </p>
          </div>

          <div className="p-6 sm:p-9 space-y-6">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B1E4A] block">
                Your Rights
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                Your Data Protection Rights
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Data protection legislation gives you eight rights over your personal information.
                Whether a particular right applies depends on why information is being processed.
                Below we have outlined each of the rights and specified where a right would always
                apply.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {[
                {
                  title: "The Right of Access",
                  text: "You have the right to ask for copies of the personal data that we hold on you. This right always applies. However, there are exemptions which mean you may not get all the information you have requested.",
                },
                {
                  title: "The Right to Rectification",
                  text: "You have the right to ask for any inaccurate or incomplete information to be updated. This right always applies.",
                },
                {
                  title: "The Right to Erasure",
                  text: "In some circumstances you have the right to ask for information to be erased.",
                },
                {
                  title: "The Right to Restrict Processing",
                  text: "In some circumstances you have the right to ask us to restrict the way we use your personal data.",
                },
                {
                  title: "The Right to Object to Processing",
                  text: "In some circumstances you have the right to object to the ways in which we are using your personal data.",
                },
                {
                  title: "The Right to Be Informed",
                  text: "You have the right to be told how your personal information will be used before it is collected from you. This privacy notice is a key part of how we are fulfilling this right, additional privacy notices and transparency statements may also be provided.",
                },
                {
                  title: "The Right to Data Portability",
                  text: "In some circumstances you have the right to request a copy of your personal data in a structured, commonly used and machine-readable format, or have it sent to another organisation. Due to the way we collect and use information this right is unlikely to apply.",
                },
                {
                  title: "Rights Related to Automated Decision-Making Including Profiling",
                  text: "You have the right to not be subject to automated decision making, if this results in legal or other significant effects on you.",
                },
              ].map((right) => (
                <div
                  key={right.title}
                  className="p-5 rounded-[4px] bg-[#F8FAFC] border border-[#E5E7EB] space-y-2"
                >
                  <h3 className="text-sm font-bold text-[#0F172A]">{right.title}</h3>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{right.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-9 bg-[#FDF2F7]/50 border-l-[3px] border-l-[#7B1E4A] space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Our Data Protection Policy
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              We are committed to fostering a culture of transparency and accountability by
              demonstrating compliance with the principles set out in data protection legislation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
