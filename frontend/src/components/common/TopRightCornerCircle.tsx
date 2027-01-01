import React from "react";

interface TopRightCornerCircleProps {
  className?: string;
}

/**
 * Fluidly responsive 3-circle corner watermark positioned at the top-right corner
 * of every page. Uses viewport-relative fluid sizing (clamp) and percentage-based
 * circle positions/sizes so the exact overlap proportions scale seamlessly across
 * all screen sizes (mobile, tablet, laptop, desktop, and ultrawide).
 */
const TopRightCornerCircle: React.FC<TopRightCornerCircleProps> = ({ className = "" }) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute top-0 right-0 overflow-hidden w-[clamp(170px,30vw,480px)] aspect-[10/12] z-30 no-print ${className}`}
    >
      {/* 1. Largest circle (lower-right outer arc) */}
      <div className="absolute -top-[28%] -right-[86%] w-[145%] aspect-square rounded-full bg-[#6B1D4A]/[0.035] dark:bg-[#FAD154]/[0.035]" />

      {/* 2. Medium circle (middle overlapping arc) */}
      <div className="absolute -top-[52%] -right-[48%] w-[122%] aspect-square rounded-full bg-[#6B1D4A]/[0.04] dark:bg-[#FAD154]/[0.04]" />

      {/* 3. Smallest circle (inner top-right corner arc) */}
      <div className="absolute -top-[40%] -right-[30%] w-[86%] aspect-square rounded-full bg-[#6B1D4A]/[0.045] dark:bg-[#FAD154]/[0.045]" />
    </div>
  );
};

export default TopRightCornerCircle;
