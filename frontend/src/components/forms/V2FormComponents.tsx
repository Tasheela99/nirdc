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
}) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const topRef = useRef<HTMLDivElement>(null);

  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (serverError) {
      scrollToTop();
    }
  }, [serverError]);

  const handleNext = () => {
    const errors = steps[currentStep].validate();
    if (errors.length > 0) {
      setStepErrors(errors);
      scrollToTop();
      return;
    }
    setStepErrors([]);
    const nextIdx = currentStep + 1;
    setMaxUnlockedStep((prev) => Math.max(prev, nextIdx));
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
          scrollToTop();
          return;
        }
      }
    }
    setStepErrors([]);
    setCurrentStep(idx);
    scrollToTop();
  };

  const handleExplicitSubmit = async () => {
    if (!isLastStep || isSubmitting) return;
    const errors = steps[currentStep].validate();
    if (errors.length > 0) {
      setStepErrors(errors);
      scrollToTop();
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
      <div className="min-h-[80vh] bg-[#FAFAFA] dark:bg-[#0D050A] pt-28 pb-16">
        <div className="max-w-screen-xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-[#160B12] border border-slate-200 dark:border-white/10 rounded-xl p-8 sm:p-10 shadow-sm">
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
            <span className="text-xl font-mono font-bold text-[#6B1D4A] dark:text-[#FAD154]">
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
      className="min-h-screen bg-[#FAFAFA] dark:bg-[#0D050A] pt-24 sm:pt-28 pb-16"
    >
      {isSubmitting && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#160B12] border border-slate-200 dark:border-white/15 rounded-2xl p-8 max-w-md w-full text-center shadow-xl">
            <div className="mx-auto mb-5 h-12 w-12 rounded-full border-4 border-[#6B1D4A]/20 border-t-[#6B1D4A] dark:border-[#FAD154]/20 dark:border-t-[#FAD154] animate-spin" />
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
              className="text-sm font-medium text-[#6B1D4A] dark:text-[#FAD154] hover:underline"
            >
              {t("formsV2.common.backToSelection")}
            </Link>
          </div>
          <div className="bg-white dark:bg-[#160B12] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B1D4A] dark:text-[#FAD154] mb-2">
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
        <div className="mb-8 bg-white dark:bg-[#160B12] border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-5 shadow-sm">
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
              const isCompleted = idx < currentStep || (idx <= maxUnlockedStep && idx !== currentStep && step.validate().length === 0);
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
          <div className="bg-white dark:bg-[#160B12] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 shadow-sm mb-6">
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
            {stepErrors.length > 0 && (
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
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#160B12] border border-slate-200 dark:border-white/10 rounded-xl px-6 py-4 shadow-sm">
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

  const inputBaseClass =
    "w-full rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-[#0D050A] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#6B1D4A] focus:outline-none focus:ring-2 focus:ring-[#6B1D4A]/20";

  return (
    <div>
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

      {helperText && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>
      )}
    </div>
  );
};

// ---------- Standard Clean Form Inputs (No Icons) ----------

const FIELD_INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-[#0D050A] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#6B1D4A] focus:outline-none focus:ring-2 focus:ring-[#6B1D4A]/20";

interface PlainTextFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: "text" | "email" | "tel";
  required?: boolean;
  placeholder?: string;
  helperText?: string;
}

export const PlainTextField: React.FC<PlainTextFieldProps> = ({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
  helperText,
}) => (
  <div>
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
      {label}
      {required && <span className="text-red-600 ml-1">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={FIELD_INPUT_CLASS}
    />
    {helperText && (
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>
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
}) => (
  <div>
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
      className={FIELD_INPUT_CLASS}
    />
    {helperText && (
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>
    )}
  </div>
);

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
}

export const DateField: React.FC<DateFieldProps> = ({
  label,
  value,
  onChange,
  required = false,
}) => (
  <div>
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
      {label}
      {required && <span className="text-red-600 ml-1">*</span>}
    </label>
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={FIELD_INPUT_CLASS}
    />
  </div>
);

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
  required?: boolean;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder,
  required = false,
}) => (
  <div>
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
      {label}
      {required && <span className="text-red-600 ml-1">*</span>}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={FIELD_INPUT_CLASS}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  required?: boolean;
}

export const CheckboxField: React.FC<CheckboxFieldProps> = ({
  label,
  checked,
  onChange,
  required = false,
}) => (
  <label className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D050A] px-3.5 py-2.5 cursor-pointer hover:border-[#6B1D4A]/60 transition-colors">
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
);

interface MultiSelectCheckboxGroupProps {
  label: string;
  selectedValues: string[];
  onChange: (next: string[]) => void;
  options: Array<{ value: string; label: string }>;
  required?: boolean;
}

export const MultiSelectCheckboxGroup: React.FC<MultiSelectCheckboxGroupProps> = ({
  label,
  selectedValues,
  onChange,
  options,
  required = false,
}) => {
  const toggleValue = (val: string) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter((v) => v !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  return (
    <div>
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
        {label}
        {required && <span className="text-red-600 ml-1">*</span>}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {options.map((opt) => (
          <CheckboxField
            key={opt.value}
            label={opt.label}
            checked={selectedValues.includes(opt.value)}
            onChange={() => toggleValue(opt.value)}
          />
        ))}
      </div>
    </div>
  );
};

// ---------- Clean Single & Multi File Inputs (No Icons) ----------

interface SingleFileUploadFieldProps {
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  required?: boolean;
  helperText?: string;
}

export const SingleFileUploadField: React.FC<SingleFileUploadFieldProps> = ({
  label,
  file,
  onChange,
  accept = ".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg",
  required = false,
  helperText,
}) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D050A] p-4">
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
              onChange(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="text-red-600 dark:text-red-400 font-semibold hover:underline shrink-0"
          >
            {t("formsV2.common.remove")}
          </button>
        </div>
      )}

      {helperText && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{helperText}</p>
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
  accept = ".pdf,.png,.jpg,.jpeg,.mp4,.mov,.doc,.docx",
  helperText,
}) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D050A] p-4">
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
            onChange([...files, ...picked]);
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

      {helperText && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{helperText}</p>
      )}
    </div>
  );
};

