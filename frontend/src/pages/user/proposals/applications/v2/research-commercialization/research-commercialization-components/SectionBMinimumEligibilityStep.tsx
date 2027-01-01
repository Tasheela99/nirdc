import React from "react";
import { useTranslation } from "react-i18next";
import { FormSectionCard } from "@/components/forms/V2FormComponents";
import type { RcaStepCommonProps } from "../research-commercialization-types/ResearchCommercializationV2Types";
import {
  PROTOTYPE_OR_PILOT_OPTIONS,
  SYSTEMATIC_RD_OPTIONS,
} from "../research-commercialization-utils/ResearchCommercializationV2Utils";

/** Step 2 (Section B): Renders B1 Prototype/Pilot status and B2 Systematic R&D Methodology eligibility checks. */
export const SectionBMinimumEligibilityStep: React.FC<RcaStepCommonProps> = ({
  formData,
  setFormData,
  fieldErrors,
  clearFieldError,
}) => {
  const { t } = useTranslation();
  const { minimumEligibility } = formData;

  return (
    <>
      <FormSectionCard
        title={t("formsV2.researchCommercialization.sections.eligibilityB1")}
        description={t("formsV2.researchCommercialization.fields.eligibilityB1Help")}
      >
        <div
          data-field-error={fieldErrors.prototypeOrPilotProjectStatus ? "true" : undefined}
          className="space-y-3"
        >
          {PROTOTYPE_OR_PILOT_OPTIONS.map((optionValue) => {
            const selected = minimumEligibility.prototypeOrPilotProjectStatus === optionValue;
            return (
              <label
                key={optionValue}
                className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                  selected
                    ? "border-[#6B1D4A] dark:border-[#E082B2] bg-[#6B1D4A]/5 dark:bg-[#B84B82]/5"
                    : fieldErrors.prototypeOrPilotProjectStatus
                    ? "border-red-500 bg-white dark:bg-[#0B1120]"
                    : "border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1120] hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="prototypeOrPilotProjectStatus"
                  checked={selected}
                  onChange={() => {
                    clearFieldError("prototypeOrPilotProjectStatus");
                    setFormData((prev) => ({
                      ...prev,
                      minimumEligibility: {
                        ...prev.minimumEligibility,
                        prototypeOrPilotProjectStatus: optionValue,
                      },
                    }));
                  }}
                  className="mt-1 h-4 w-4 text-[#6B1D4A] border-slate-300 focus:ring-[#6B1D4A]"
                />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {t(
                    `formsV2.researchCommercialization.enums.prototypeOrPilotProjectStatus.${optionValue}`
                  )}
                </span>
              </label>
            );
          })}
          {fieldErrors.prototypeOrPilotProjectStatus && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {fieldErrors.prototypeOrPilotProjectStatus}
            </p>
          )}
        </div>
      </FormSectionCard>

      <FormSectionCard
        title={t("formsV2.researchCommercialization.sections.eligibilityB2")}
        description={t("formsV2.researchCommercialization.fields.eligibilityB2Help")}
      >
        <div
          data-field-error={fieldErrors.systematicRDMethodologyStatus ? "true" : undefined}
          className="space-y-3"
        >
          {SYSTEMATIC_RD_OPTIONS.map((optionValue) => {
            const selected = minimumEligibility.systematicRDMethodologyStatus === optionValue;
            return (
              <label
                key={optionValue}
                className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                  selected
                    ? "border-[#6B1D4A] dark:border-[#E082B2] bg-[#6B1D4A]/5 dark:bg-[#B84B82]/5"
                    : fieldErrors.systematicRDMethodologyStatus
                    ? "border-red-500 bg-white dark:bg-[#0B1120]"
                    : "border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1120] hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="systematicRDMethodologyStatus"
                  checked={selected}
                  onChange={() => {
                    clearFieldError("systematicRDMethodologyStatus");
                    setFormData((prev) => ({
                      ...prev,
                      minimumEligibility: {
                        ...prev.minimumEligibility,
                        systematicRDMethodologyStatus: optionValue,
                      },
                    }));
                  }}
                  className="mt-1 h-4 w-4 text-[#6B1D4A] border-slate-300 focus:ring-[#6B1D4A]"
                />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {t(
                    `formsV2.researchCommercialization.enums.systematicRDMethodologyStatus.${optionValue}`
                  )}
                </span>
              </label>
            );
          })}

          {minimumEligibility.systematicRDMethodologyStatus ===
            "NOT_DEVELOPED_FOLLOWING_SYSTEMATIC_RD_METHODOLOGY" && (
            <div className="rounded-lg border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
              {t("formsV2.researchCommercialization.fields.systematicRDWarning")}
            </div>
          )}

          {fieldErrors.systematicRDMethodologyStatus && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {fieldErrors.systematicRDMethodologyStatus}
            </p>
          )}
        </div>
      </FormSectionCard>
    </>
  );
};

export default SectionBMinimumEligibilityStep;
