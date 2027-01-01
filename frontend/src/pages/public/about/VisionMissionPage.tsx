import React from "react";
import PublicPageHero from "@/components/public/PublicPageHero";
import VisionMissionSection from "../home/VisionMissionSection";

const VisionMissionPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0F172A]">
      <PublicPageHero
        badge="Who We Are"
        title="Our Vision & Mission"
        subtitle="Empowering innovation, igniting economic enterprise, and steering Sri Lanka toward a prosperous knowledge economy."
        breadcrumbs={[
          { label: "About", href: "/about-us" },
          { label: "Our Vision & Mission" },
        ]}
      />

      <VisionMissionSection showQuickLinks={false} showComplaintsBar={false} />
    </div>
  );
};

export default VisionMissionPage;
