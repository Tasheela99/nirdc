import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import type { MultiLangText } from "../../api/ApplicationV2Api";

export type SupportedLang = "en" | "si" | "ta";

export const normalizeLang = (lng?: string): SupportedLang => {
  if (!lng) return "en";
  if (lng.startsWith("si")) return "si";
  if (lng.startsWith("ta")) return "ta";
  return "en";
};

export const emptyMultiLang = (): MultiLangText => ({ en: "", si: "", ta: "" });

export const hasMultiLangContent = (val?: MultiLangText): boolean =>
  Boolean(val && (val.en?.trim() || val.si?.trim() || val.ta?.trim()));

export const isValidEmail = (email?: string): boolean => {
  if (!email || !email.trim()) return false;
  return /.+\@.+\..+/.test(email.trim());
};

// ---------- Stepper Wizard Shell (Icon-Free, Strict Step Completion) ----------

export interface WizardStepConfig {
  id: string;
  title: string;
  description?: string;
  validate: () => string[];
  content: React.ReactNode;
}

interface StepWizardShellProps {
  title: string;
  subtitle: string;
  steps: WizardStepConfig[];
  onSubmit: () => Promise<void> | void;
  isSubmitting: boolean;
  serverError: string | null;
  submittedApplicationId: string | null;
  onResetForm: () => void;
  backLink?: string;
  hideTopErrorBox?: boolean;
}

export const StepWizardShell: React.FC<StepWizardShellProps> = ({
  title,
  subtitle,
  steps,
  onSubmit,
  isSubmitting,
  serverError,
  submittedApplicationId,
  onResetForm,
  backLink = "/applications",
  hideTopErrorBox = false,
}) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const topRef = useRef<HTMLDivElement>(null);
  const lastStepChangeRef = useRef<number>(0);

  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToFirstError = () => {
    setTimeout(() => {
      const firstErrEl = document.querySelector('[data-field-error="true"]');
      if (firstErrEl) {
        firstErrEl.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        scrollToTop();
      }
    }, 50);
  };

  useEffect(() => {
    if (serverError) {
      scrollToTop();
    }
  }, [serverError]);

  const handleNext = () => {
    if (isLastStep) return;
    const errors = steps[currentStep].validate();
    if (errors.length > 0) {
      setStepErrors(errors);
      if (hideTopErrorBox) {
        scrollToFirstError();
      } else {
        scrollToTop();
      }
      return;
    }
    setStepErrors([]);
    const nextIdx = currentStep + 1;
    setMaxUnlockedStep((prev) => Math.max(prev, nextIdx));
    lastStepChangeRef.current = Date.now();
    setCurrentStep(nextIdx);
    scrollToTop();
  };

  const handlePrevious = () => {
    if (isFirstStep) return;
    setStepErrors([]);
    setCurrentStep((prev) => prev - 1);
    scrollToTop();
  };

  const handleStepSelect = (idx: number) => {
    if (idx === currentStep || idx > maxUnlockedStep) return;
    if (idx > currentStep) {
      for (let i = currentStep; i < idx; i++) {
        const errs = steps[i].validate();
        if (errs.length > 0) {
          setStepErrors(errs);
          setCurrentStep(i);
          if (hideTopErrorBox) {
            scrollToFirstError();
          } else {
            scrollToTop();
          }
          return;
        }
      }
    }
    setStepErrors([]);
    lastStepChangeRef.current = Date.now();
    setCurrentStep(idx);
    scrollToTop();
  };

  const handleExplicitSubmit = async () => {
    if (!isLastStep || isSubmitting || Date.now() - lastStepChangeRef.current < 400) return;
    const errors = steps[currentStep].validate();
    if (errors.length > 0) {
      setStepErrors(errors);
      if (hideTopErrorBox) {
        scrollToFirstError();
      } else {
        scrollToTop();
      }
      return;
    }
    setStepErrors([]);
    await onSubmit();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    // Prevent implicit browser submission on Enter key or button-type swap across wizard steps.
    e.preventDefault();
  };

  if (submittedApplicationId) {
    return (
      <div className="min-h-[80vh] bg-[#FAFAFA] dark:bg-[#0B1120] pt-28 pb-16">
        <div className="max-w-screen-xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-8 sm:p-10 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-2">
            {t("formsV2.common.submissionComplete")}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
            {t("formsV2.common.thankYouTitle")}
          </h1>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            {t("formsV2.common.thankYouMessage")}
          </p>

          <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg p-5 mb-8">
            <span className="block text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {t("formsV2.common.applicationReferenceId")}
            </span>
            <span className="text-xl font-mono font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
              {submittedApplicationId}
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/proposal"
              className="px-5 py-2.5 rounded-lg bg-[#6B1D4A] hover:bg-[#4C1333] text-white text-sm font-semibold transition-colors"
            >
              {t("formsV2.common.backToProposals")}
            </Link>
            <button
              type="button"
              onClick={() => {
                setCurrentStep(0);
                setMaxUnlockedStep(0);
                setStepErrors([]);
                onResetForm();
              }}
              className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold transition-colors"
            >
              {t("formsV2.common.submitAnother")}
            </button>
          </div>
          </div>
        </div>
      </div>
    );
  }

  const activeStep = steps[currentStep];

  return (
    <div
      ref={topRef}
      className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B1120] pt-24 sm:pt-28 pb-16"
    >
      {isSubmitting && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/15 rounded-2xl p-8 max-w-md w-full text-center shadow-xl">
            <div className="mx-auto mb-5 h-12 w-12 rounded-full border-4 border-[#6B1D4A]/20 border-t-[#6B1D4A] dark:border-[#E082B2]/20 dark:border-t-[#E082B2] animate-spin" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              {t("formsV2.common.submittingTitle")}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("formsV2.common.submittingSubtitle")}
            </p>
          </div>
        </div>
      )}

      <div className="max-w-screen-xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header (No Icons) */}
        <div className="mb-8">
          <div className="mb-3">
            <Link
              to={backLink}
              className="text-sm font-medium text-[#6B1D4A] dark:text-[#F09BC5] hover:underline"
            >
              {t("formsV2.common.backToSelection")}
            </Link>
          </div>
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B1D4A] dark:text-[#F09BC5] mb-2">
              {t("formsV2.common.stepProgressLabel", {
                current: currentStep + 1,
                total: steps.length,
              })}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Step Navigation Bar (Strict Sequential, No Icons, Responsive Equal Height) */}
        <div className="mb-8 bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-5 shadow-sm">
          <ol
            className={`grid grid-cols-1 gap-3 items-stretch ${
              steps.length <= 2
                ? "sm:grid-cols-2"
                : steps.length === 3
                ? "sm:grid-cols-3"
                : steps.length === 4
                ? "sm:grid-cols-2 lg:grid-cols-4"
                : "sm:grid-cols-2 lg:grid-cols-5"
            }`}
          >
            {steps.map((step, idx) => {
              const isActive = idx === currentStep;
              const isCompleted = idx < currentStep || idx < maxUnlockedStep;
              const isClickable = idx <= maxUnlockedStep;
              const stepNumber = String(idx + 1).padStart(2, "0");

              return (
                <li key={step.id} className="flex">
                  <button
                    type="button"
                    disabled={!isClickable}
                    onClick={() => handleStepSelect(idx)}
                    className={`w-full h-full flex flex-col justify-start text-left px-4 py-3.5 rounded-lg border transition-colors ${
                      isActive
                        ? "border-[#6B1D4A] bg-[#6B1D4A] text-white"
                        : isCompleted
                        ? "border-emerald-300 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-slate-800 dark:text-slate-100 hover:bg-emerald-100/70"
                        : isClickable
                        ? "border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 text-slate-800 dark:text-slate-200"
                        : "border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02] text-slate-400 dark:text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    <div className="w-full flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`text-xs font-mono font-bold ${
                          isActive
                            ? "text-white/90"
                            : isCompleted
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {stepNumber}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          isActive
                            ? "text-white/90"
                            : isCompleted
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {isActive
                          ? t("formsV2.common.statusCurrent")
                          : isCompleted
                          ? t("formsV2.common.statusCompleted")
                          : t("formsV2.common.statusLocked")}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold leading-snug">
                      {step.title}
                    </p>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Active Step Form */}
        <form onSubmit={handleFormSubmit} noValidate>
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 shadow-sm mb-6">
            <div className="border-b border-slate-200 dark:border-white/10 pb-4 mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {activeStep.title}
              </h2>
              {activeStep.description && (
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {activeStep.description}
                </p>
              )}
            </div>

            {/* Validation Errors */}
            {!hideTopErrorBox && stepErrors.length > 0 && (
              <div
                role="alert"
                className="mb-6 rounded-lg border border-red-300 dark:border-red-700/60 bg-red-50 dark:bg-red-950/30 p-4"
              >
                <p className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">
                  {t("formsV2.common.validationHeader")}
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-red-700 dark:text-red-300">
                  {stepErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Server Error */}
            {serverError && (
              <div
                role="alert"
                className="mb-6 rounded-lg border border-red-400 dark:border-red-700 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-800 dark:text-red-200"
              >
                <p className="font-semibold mb-1">{t("formsV2.common.submissionFailed")}</p>
                <p>{serverError}</p>
              </div>
            )}

            <div className="space-y-8">{activeStep.content}</div>
          </div>

          {/* Wizard Navigation Footer (No Icons) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl px-6 py-4 shadow-sm">
            <div>
              {!isFirstStep && (
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {t("formsV2.common.previous")}
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {!isLastStep ? (
                <button
                  key="wizard-next-btn"
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNext();
                  }}
                  className="px-6 py-2.5 rounded-lg bg-[#6B1D4A] hover:bg-[#4C1333] text-white text-sm font-semibold transition-colors"
                >
                  {t("formsV2.common.nextStep")}
                </button>
              ) : (
                <button
                  key="wizard-submit-btn"
                  type="button"
                  onClick={handleExplicitSubmit}
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                >
                  {isSubmitting && (
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  )}
                  {isSubmitting
                    ? t("formsV2.common.submitting")
                    : t("formsV2.common.submitApplication")}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// ---------- Section Card ----------

interface FormSectionCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export const FormSectionCard: React.FC<FormSectionCardProps> = ({
  title,
  description,
  children,
}) => (
  <section className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02] p-5 sm:p-6">
    <div className="mb-4 pb-3 border-b border-slate-200/80 dark:border-white/10">
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      {description && (
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          {description}
        </p>
      )}
    </div>
    <div className="space-y-5">{children}</div>
  </section>
);

// ---------- Multi-Language Input Field (No Icons) ----------

interface MultiLangFieldProps {
  label: string;
  value: MultiLangText;
  onChange: (next: MultiLangText) => void;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  helperText?: string;
  error?: string;
}

export const MultiLangField: React.FC<MultiLangFieldProps> = ({
  label,
  value,
  onChange,
  required = false,
  multiline = false,
  rows = 3,
  placeholder,
  helperText,
  error,
}) => {
  const { i18n } = useTranslation();
  const activeLang: SupportedLang = normalizeLang(i18n.language);

  const currentVal = value?.[activeLang] || "";

  const handleTextChange = (text: string) => {
    onChange({
      ...value,
      [activeLang]: text,
    });
  };

  const inputBaseClass = `w-full rounded-lg border ${
    error
      ? "border-red-500 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20"
      : "border-slate-300 dark:border-white/20 focus:border-[#6B1D4A] focus:ring-[#6B1D4A]/20"
  } bg-white dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2`;

  return (
    <div data-field-error={error ? "true" : undefined}>
      <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
        {label}
        {required && <span className="text-red-600 ml-1">*</span>}
      </label>

      {multiline ? (
        <textarea
          rows={rows}
          value={currentVal}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={placeholder}
          className={inputBaseClass}
        />
      ) : (
        <input
          type="text"
          value={currentVal}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={placeholder}
          className={inputBaseClass}
        />
      )}

      {error ? (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
          {error}
        </p>
      ) : (
        helperText && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>
        )
      )}
    </div>
  );
};

// ---------- Standard Clean Form Inputs (No Icons) ----------

interface PlainTextFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: "text" | "email" | "tel";
  required?: boolean;
  placeholder?: string;
  helperText?: string;
  error?: string;
}

export const PlainTextField: React.FC<PlainTextFieldProps> = ({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
  helperText,
  error,
}) => (
  <div data-field-error={error ? "true" : undefined}>
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
      {label}
      {required && <span className="text-red-600 ml-1">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full rounded-lg border ${
        error
          ? "border-red-500 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20"
          : "border-slate-300 dark:border-white/20 focus:border-[#6B1D4A] focus:ring-[#6B1D4A]/20"
      } bg-white dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2`}
    />
    {error ? (
      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
        {error}
      </p>
    ) : (
      helperText && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>
      )
    )}
  </div>
);

interface NumberFieldProps {
  label: string;
  value: number | string;
  onChange: (val: string) => void;
  required?: boolean;
  min?: number;
  max?: number;
  step?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
}

export const NumberField: React.FC<NumberFieldProps> = ({
  label,
  value,
  onChange,
  required = false,
  min = 0,
  max,
  step = "any",
  placeholder,
  helperText,
  error,
}) => (
  <div data-field-error={error ? "true" : undefined}>
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
      {label}
      {required && <span className="text-red-600 ml-1">*</span>}
    </label>
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full rounded-lg border ${
        error
          ? "border-red-500 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20"
          : "border-slate-300 dark:border-white/20 focus:border-[#6B1D4A] focus:ring-[#6B1D4A]/20"
      } bg-white dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2`}
    />
    {error ? (
      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
        {error}
      </p>
    ) : (
      helperText && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>
      )
    )}
  </div>
);

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
  error?: string;
  helperText?: string;
}

export const DateField: React.FC<DateFieldProps> = ({
  label,
  value,
  onChange,
  required = false,
  error,
  helperText,
}) => (
  <div data-field-error={error ? "true" : undefined}>
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
      {label}
      {required && <span className="text-red-600 ml-1">*</span>}
    </label>
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-lg border ${
        error
          ? "border-red-500 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20"
          : "border-slate-300 dark:border-white/20 focus:border-[#6B1D4A] focus:ring-[#6B1D4A]/20"
      } bg-white dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2`}
    />
    {error ? (
      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
        {error}
      </p>
    ) : (
      helperText && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>
      )
    )}
  </div>
);

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder,
  required = false,
  error,
  helperText,
}) => (
  <div data-field-error={error ? "true" : undefined}>
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
      {label}
      {required && <span className="text-red-600 ml-1">*</span>}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-lg border ${
        error
          ? "border-red-500 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20"
          : "border-slate-300 dark:border-white/20 focus:border-[#6B1D4A] focus:ring-[#6B1D4A]/20"
      } bg-white dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2`}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    {error ? (
      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
        {error}
      </p>
    ) : (
      helperText && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>
      )
    )}
  </div>
);

interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  required?: boolean;
  error?: string;
}

export const CheckboxField: React.FC<CheckboxFieldProps> = ({
  label,
  checked,
  onChange,
  required = false,
  error,
}) => (
  <div data-field-error={error ? "true" : undefined}>
    <label className={`flex items-start gap-3 rounded-lg border ${
      error
        ? "border-red-500 dark:border-red-500"
        : "border-slate-200 dark:border-white/10 hover:border-[#6B1D4A]/60"
    } bg-white dark:bg-[#0B1120] px-3.5 py-2.5 cursor-pointer transition-colors`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#6B1D4A] focus:ring-[#6B1D4A]"
      />
      <span className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
        {label}
        {required && <span className="text-red-600 ml-1">*</span>}
      </span>
    </label>
    {error && (
      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
        {error}
      </p>
    )}
  </div>
);

export const SwitchToggle: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ checked, onChange }) => (
  <span className="relative inline-flex items-center shrink-0">
    <input
      type="checkbox"
      role="switch"
      aria-checked={checked}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="sr-only"
    />
    <span
      className={`inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
        checked ? "bg-[#6B1D4A] dark:bg-[#B84B82]" : "bg-slate-300 dark:bg-white/20"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-[#0B1120] shadow transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </span>
  </span>
);

export const SwitchToggleRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  error?: string;
  required?: boolean;
}> = ({ label, checked, onChange, className = "", error, required = false }) => (
  <div data-field-error={error ? "true" : undefined}>
    <label
      className={`flex items-center justify-between gap-4 py-3 px-4 rounded-lg border transition-colors cursor-pointer ${
        error
          ? "border-red-500 dark:border-red-500"
          : checked
          ? "border-[#6B1D4A] dark:border-[#E082B2] bg-[#6B1D4A]/5 dark:bg-[#B84B82]/5"
          : "border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1120] hover:border-slate-300 dark:hover:border-white/20"
      } ${className}`}
    >
      <span className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-snug pr-2">
        {label}
        {required && <span className="text-red-600 ml-1">*</span>}
      </span>
      <SwitchToggle checked={checked} onChange={onChange} />
    </label>
    {error && (
      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
        {error}
      </p>
    )}
  </div>
);

interface MultiSelectCheckboxGroupProps {
  label: string;
  selectedValues: string[];
  onChange: (next: string[]) => void;
  options: Array<{ value: string; label: string }>;
  required?: boolean;
  error?: string;
  variant?: "checkbox" | "switch";
  columns?: 1 | 2;
}

export const MultiSelectCheckboxGroup: React.FC<MultiSelectCheckboxGroupProps> = ({
  label,
  selectedValues,
  onChange,
  options,
  required = false,
  error,
  variant = "checkbox",
  columns = 2,
}) => {
  const toggleValue = (val: string) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter((v) => v !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  const gridClass =
    columns === 1
      ? "grid grid-cols-1 gap-2.5"
      : "grid grid-cols-1 md:grid-cols-2 gap-2.5";

  return (
    <div data-field-error={error ? "true" : undefined}>
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
        {label}
        {required && <span className="text-red-600 ml-1">*</span>}
      </p>
      <div className={gridClass}>
        {options.map((opt) => {
          const isChecked = selectedValues.includes(opt.value);
          if (variant === "switch") {
            return (
              <SwitchToggleRow
                key={opt.value}
                label={opt.label}
                checked={isChecked}
                onChange={() => toggleValue(opt.value)}
              />
            );
          }
          return (
            <CheckboxField
              key={opt.value}
              label={opt.label}
              checked={isChecked}
              onChange={() => toggleValue(opt.value)}
            />
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
};

// ---------- Clean Single & Multi File Inputs (No Icons) ----------

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB

const DANGEROUS_UPLOAD_EXTENSIONS = new Set([
  "exe", "bat", "cmd", "sh", "bash", "com", "pif", "dll", "msi", "scr", "hta",
  "php", "phtml", "php3", "php4", "php5", "phar", "asp", "aspx", "jsp", "cgi",
  "pl", "py", "rb", "js", "mjs", "cjs", "jsx", "ts", "tsx", "html", "htm",
  "shtml", "xhtml", "svg", "svgz", "xml", "vbs", "jar", "war", "ps1", "lnk", "swf",
]);

const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv", "zip",
  "png", "jpg", "jpeg", "webp", "gif", "mp4", "webm",
]);

const validateSelectedUploadFile = (file: File, accept?: string): string | null => {
  const name = file.name || "";
  if (!name || name.includes("\0") || name.includes("/") || name.includes("\\") || name.includes("..")) {
    return "Invalid file name detected.";
  }
  if (file.size <= 0) {
    return `File "${name}" is empty and cannot be uploaded.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `File "${name}" exceeds the 50 MB maximum size limit.`;
  }

  const parts = name.split(".").filter(Boolean);
  if (parts.length < 2) {
    return `File "${name}" must have a valid file extension.`;
  }

  const ext = parts[parts.length - 1].toLowerCase();
  if (DANGEROUS_UPLOAD_EXTENSIONS.has(ext) || !ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return `File type ".${ext}" is not permitted for security reasons.`;
  }

  for (let i = 1; i < parts.length - 1; i++) {
    const innerExt = parts[i].toLowerCase();
    if (DANGEROUS_UPLOAD_EXTENSIONS.has(innerExt)) {
      return `Suspicious double file extension ".${innerExt}.${ext}" is not permitted.`;
    }
  }

  if (accept) {
    const acceptedExts = accept
      .split(",")
      .map((s) => s.trim().toLowerCase().replace(/^\./, ""))
      .filter((s) => s && !s.includes("/"));
    if (acceptedExts.length > 0 && !acceptedExts.includes(ext)) {
      return `File type ".${ext}" is not accepted for this field.`;
    }
  }

  return null;
};

interface SingleFileUploadFieldProps {
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  required?: boolean;
  helperText?: string;
  error?: string;
}

export const SingleFileUploadField: React.FC<SingleFileUploadFieldProps> = ({
  label,
  file,
  onChange,
  accept = ".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg",
  required = false,
  helperText,
  error,
}) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const displayError = localError || error;

  return (
    <div
      data-field-error={displayError ? "true" : undefined}
      className={`rounded-lg border ${
        displayError
          ? "border-red-500 dark:border-red-500"
          : "border-slate-200 dark:border-white/15"
      } bg-white dark:bg-[#0B1120] p-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {label}
          {required && <span className="text-red-600 ml-1">*</span>}
        </label>
        {file && (
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {t("formsV2.common.fileAttached")}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => {
          const picked = e.target.files?.[0] || null;
          if (picked) {
            const validationError = validateSelectedUploadFile(picked, accept);
            if (validationError) {
              setLocalError(validationError);
              onChange(null);
              if (inputRef.current) inputRef.current.value = "";
              return;
            }
          }
          setLocalError(null);
          onChange(picked);
        }}
        className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-4 file:py-1.5 file:px-3.5 file:rounded-md file:border file:border-slate-300 dark:file:border-white/20 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-white/10 file:text-slate-800 dark:file:text-white hover:file:bg-slate-200 cursor-pointer"
      />

      {file && (
        <div className="mt-2.5 flex items-center justify-between gap-3 rounded bg-slate-50 dark:bg-white/5 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300">
          <span className="truncate">
            {file.name} ({(file.size / 1024).toFixed(1)} KB)
          </span>
          <button
            type="button"
            onClick={() => {
              setLocalError(null);
              onChange(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="text-red-600 dark:text-red-400 font-semibold hover:underline shrink-0"
          >
            {t("formsV2.common.remove")}
          </button>
        </div>
      )}

      {displayError ? (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
          {displayError}
        </p>
      ) : (
        helperText && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{helperText}</p>
        )
      )}
    </div>
  );
};

interface MultiFileUploadFieldProps {
  label: string;
  files: File[];
  onChange: (files: File[]) => void;
  accept?: string;
  helperText?: string;
}

export const MultiFileUploadField: React.FC<MultiFileUploadFieldProps> = ({
  label,
  files,
  onChange,
  accept = ".pdf,.png,.jpg,.jpeg,.webp,.gif,.mp4,.webm,.doc,.docx",
  helperText,
}) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  return (
    <div
      data-field-error={localError ? "true" : undefined}
      className={`rounded-lg border ${
        localError
          ? "border-red-500 dark:border-red-500"
          : "border-slate-200 dark:border-white/15"
      } bg-white dark:bg-[#0B1120] p-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {label}
        </label>
        {files.length > 0 && (
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {t("formsV2.common.filesSelectedCount", { count: files.length })}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        onChange={(e) => {
          const picked = e.target.files ? Array.from(e.target.files) : [];
          if (picked.length > 0) {
            const accepted: File[] = [];
            const rejectedErrors: string[] = [];
            for (const f of picked) {
              const err = validateSelectedUploadFile(f, accept);
              if (err) {
                rejectedErrors.push(err);
              } else {
                accepted.push(f);
              }
            }
            setLocalError(rejectedErrors.length > 0 ? rejectedErrors.join(" ") : null);
            if (accepted.length > 0) {
              onChange([...files, ...accepted]);
            }
            if (inputRef.current) inputRef.current.value = "";
          }
        }}
        className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-4 file:py-1.5 file:px-3.5 file:rounded-md file:border file:border-slate-300 dark:file:border-white/20 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-white/10 file:text-slate-800 dark:file:text-white hover:file:bg-slate-200 cursor-pointer"
      />

      {files.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-3 rounded bg-slate-50 dark:bg-white/5 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
            >
              <span className="truncate">
                {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </span>
              <button
                type="button"
                onClick={() => onChange(files.filter((_, i) => i !== idx))}
                className="text-red-600 dark:text-red-400 font-semibold hover:underline shrink-0"
              >
                {t("formsV2.common.remove")}
              </button>
            </li>
          ))}
        </ul>
      )}

      {localError ? (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
          {localError}
        </p>
      ) : (
        helperText && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{helperText}</p>
        )
      )}
    </div>
  );
};

