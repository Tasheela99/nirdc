import React from "react";
import { useTranslation } from "react-i18next";
import { FormSectionCard, NumberField } from "@/components/forms/V2FormComponents";
import type { RcaStepCommonProps } from "../research-commercialization-types/ResearchCommercializationV2Types";
import { computeFinancialSummary } from "../research-commercialization-utils/ResearchCommercializationV2Utils";

/** Step 4 (Section D): Renders financial provisions summary inputs and live funding ratio calculation. */
export const SectionDFinancialProvisionsStep: React.FC<RcaStepCommonProps> = ({
  formData,
  setFormData,
  fieldErrors,
  clearFieldError,
}) => {
  const { t } = useTranslation();
  const { financialProvisions } = formData;
  const { declaredSum, nirdcSharePct } = computeFinancialSummary(financialProvisions);

  return (
    <FormSectionCard title={t("formsV2.researchCommercialization.sections.financialSummary")}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <NumberField
          label={t("formsV2.researchCommercialization.fields.totalEstimatedProjectCost")}
          value={financialProvisions.totalEstimatedProjectCost}
          error={fieldErrors.totalEstimatedProjectCost}
          onChange={(val) => {
            clearFieldError("totalEstimatedProjectCost");
            setFormData((prev) => ({
              ...prev,
              financialProvisions: {
                ...prev.financialProvisions,
                totalEstimatedProjectCost: val,
              },
            }));
          }}
          required
        />
        <NumberField
          label={t("formsV2.researchCommercialization.fields.expectedFundingFromNIRDC")}
          value={financialProvisions.expectedFundingFromNIRDC}
          error={fieldErrors.expectedFundingFromNIRDC}
          onChange={(val) => {
            clearFieldError("expectedFundingFromNIRDC");
            setFormData((prev) => ({
              ...prev,
              financialProvisions: {
                ...prev.financialProvisions,
                expectedFundingFromNIRDC: val,
              },
            }));
          }}
          required
        />
        <NumberField
          label={t("formsV2.researchCommercialization.fields.expectedFundingFromOtherSources")}
          value={financialProvisions.expectedFundingFromOtherSources ?? 0}
          error={fieldErrors.expectedFundingFromOtherSources}
          onChange={(val) => {
            clearFieldError("expectedFundingFromOtherSources");
            setFormData((prev) => ({
              ...prev,
              financialProvisions: {
                ...prev.financialProvisions,
                expectedFundingFromOtherSources: val,
              },
            }));
          }}
        />
        <NumberField
          label={t("formsV2.researchCommercialization.fields.applicantOwnContribution")}
          value={financialProvisions.applicantOwnContribution ?? 0}
          error={fieldErrors.applicantOwnContribution}
          onChange={(val) => {
            clearFieldError("applicantOwnContribution");
            setFormData((prev) => ({
              ...prev,
              financialProvisions: {
                ...prev.financialProvisions,
                applicantOwnContribution: val,
              },
            }));
          }}
        />
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1120] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("formsV2.researchCommercialization.fields.totalSourcesSummary")}
          </p>
          <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            Rs. {declaredSum.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("formsV2.researchCommercialization.fields.nirdcShareLabel")}
          </p>
          <p className="text-lg font-bold text-[#6B1D4A] dark:text-[#F09BC5] mt-0.5">
            {nirdcSharePct}%
          </p>
        </div>
      </div>
    </FormSectionCard>
  );
};

export default SectionDFinancialProvisionsStep;
