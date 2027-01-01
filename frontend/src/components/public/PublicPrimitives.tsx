import React from "react";
import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";

interface PublicSectionHeaderProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  align?: "center" | "left";
  className?: string;
}

export const PublicSectionHeader: React.FC<PublicSectionHeaderProps> = ({
  title,
  eyebrow,
  subtitle,
  align = "center",
  className = "",
}) => {
  const isCentered = align === "center";
  return (
    <div className={`${isCentered ? "text-center max-w-3xl mx-auto" : "text-left"} ${className}`}>
      {eyebrow && (
        <div
          className={`pub-eyebrow text-[#7B1E4A] mb-3 ${
            isCentered ? "justify-center" : "justify-start"
          }`}
        >
          <span className="pub-eyebrow-dash" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
        {title}
      </h2>
      <div
        className={`h-[2.5px] w-9 bg-[#7B1E4A] mt-3.5 ${isCentered ? "mx-auto" : ""}`}
        aria-hidden="true"
      />
      {subtitle && (
        <p className="mt-4 text-sm sm:text-base text-[#475569] leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

interface PublicLoadingStateProps {
  label?: string;
  minHeightClass?: string;
}

export const PublicLoadingState: React.FC<PublicLoadingStateProps> = ({
  label = "Loading content...",
  minHeightClass = "min-h-[260px]",
}) => (
  <div
    className={`flex flex-col items-center justify-center gap-3 py-12 ${minHeightClass}`}
    role="status"
    aria-live="polite"
  >
    <Loader2 size={28} className="animate-spin text-[#7B1E4A]" aria-hidden="true" />
    <span className="text-sm font-medium text-[#64748B]">{label}</span>
  </div>
);

interface PublicEmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const PublicEmptyState: React.FC<PublicEmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => (
  <div className="pub-card px-6 py-14 text-center max-w-xl mx-auto">
    <div className="w-12 h-12 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] flex items-center justify-center mx-auto mb-4">
      {icon || <Inbox size={22} aria-hidden="true" />}
    </div>
    <h3 className="text-lg font-bold text-[#0F172A]">{title}</h3>
    {description && (
      <p className="mt-2 text-sm text-[#64748B] leading-relaxed max-w-md mx-auto">
        {description}
      </p>
    )}
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

interface PublicErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export const PublicErrorState: React.FC<PublicErrorStateProps> = ({
  title = "Unable to load content",
  message,
  onRetry,
  retryLabel = "Try Again",
}) => (
  <div
    role="alert"
    className="pub-card border-l-[3px] border-l-red-700 px-6 py-8 max-w-xl mx-auto text-center"
  >
    <div className="w-11 h-11 rounded-[4px] bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto mb-3">
      <AlertCircle size={20} aria-hidden="true" />
    </div>
    <h3 className="text-base font-bold text-[#0F172A]">{title}</h3>
    <p className="mt-1.5 text-sm text-[#475569]">{message}</p>
    {onRetry && (
      <button type="button" onClick={onRetry} className="pub-btn-subtle mt-5">
        <RefreshCw size={15} aria-hidden="true" />
        <span>{retryLabel}</span>
      </button>
    )}
  </div>
);
