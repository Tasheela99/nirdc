import React from "react";
import { useTranslation } from "react-i18next";
import { FormSectionCard, SelectField } from "@/components/forms/V2FormComponents";
import type {
  RcaDocStepProps,
  RcaV2BusinessRegistrationType,
} from "../research-commercialization-types/ResearchCommercializationV2Types";
import {
  ADDITIONAL_FACILITY_DOCS,
  COMPANY_REG_DOCS,
  FIN_MARKETING_DOCS,
  getBusinessRegTypeOptions,
  PARTNERSHIP_DOCS,
  SOLE_PROP_DOCS,
  STATUTORY_FIN_DOCS,
} from "../research-commercialization-utils/ResearchCommercializationV2Utils";
import { RcaBoundDocumentList } from "./RcaDocumentUploadItem";

/** Step 5 (Section E): Renders the 23 Financial & Marketing Potential Evaluation supporting documents (II-XV). */
export const SectionEFinancialMarketingDocsStep: React.FC<RcaDocStepProps> = ({
  formData,
  setFormData,
  fieldErrors,
  clearFieldError,
  docHandlers,
}) => {
  const { t } = useTranslation();
  const businessRegTypeOptions = getBusinessRegTypeOptions(t);
  const selectedBizType =
    formData.financialMarketingDocuments.certifiedBusinessRegistrationDocuments
      .businessRegistrationType;

  const handleBusinessRegTypeChange = (val: string) => {
    clearFieldError("businessRegistrationType");
    for (const doc of [...COMPANY_REG_DOCS, ...SOLE_PROP_DOCS, ...PARTNERSHIP_DOCS]) {
      clearFieldError(doc.fieldPath);
    }
    setFormData((prev) => ({
      ...prev,
      financialMarketingDocuments: {
        ...prev.financialMarketingDocuments,
        certifiedBusinessRegistrationDocuments: {
          ...prev.financialMarketingDocuments.certifiedBusinessRegistrationDocuments,
          businessRegistrationType: val as RcaV2BusinessRegistrationType,
        },
      },
    }));
  };

  return (
    <>
      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {t("formsV2.researchCommercialization.fields.finSectionNote")}
      </div>

      <FormSectionCard title={t("formsV2.researchCommercialization.sections.finMarketingDocs")}>
        <RcaBoundDocumentList
          items={FIN_MARKETING_DOCS}
          docHandlers={docHandlers}
          fieldErrors={fieldErrors}
        />
      </FormSectionCard>

      <FormSectionCard
        title={t("formsV2.researchCommercialization.sections.businessRegistrationDocs")}
      >
        <SelectField
          label={t("formsV2.researchCommercialization.fields.businessRegistrationType")}
          value={selectedBizType}
          placeholder={t("formsV2.common.selectOption")}
          options={businessRegTypeOptions}
          error={fieldErrors.businessRegistrationType}
          required={formData.projectInformation.isExistingBusinessEntity}
          onChange={handleBusinessRegTypeChange}
        />

        {(selectedBizType === "PRIVATE_LIMITED_COMPANY" ||
          selectedBizType === "PUBLIC_LIMITED_COMPANY") && (
          <div className="pt-2">
            <RcaBoundDocumentList
              items={COMPANY_REG_DOCS}
              docHandlers={docHandlers}
              fieldErrors={fieldErrors}
            />
          </div>
        )}

        {selectedBizType === "SOLE_PROPRIETORSHIP" && (
          <div className="pt-2">
            <RcaBoundDocumentList
              items={SOLE_PROP_DOCS}
              docHandlers={docHandlers}
              fieldErrors={fieldErrors}
            />
          </div>
        )}

        {selectedBizType === "PARTNERSHIP_FIRM" && (
          <div className="pt-2">
            <RcaBoundDocumentList
              items={PARTNERSHIP_DOCS}
              docHandlers={docHandlers}
              fieldErrors={fieldErrors}
            />
          </div>
        )}
      </FormSectionCard>

      <FormSectionCard
        title={t("formsV2.researchCommercialization.sections.statutoryFinancialDocs")}
      >
        <RcaBoundDocumentList
          items={STATUTORY_FIN_DOCS}
          docHandlers={docHandlers}
          fieldErrors={fieldErrors}
        />
      </FormSectionCard>

      <FormSectionCard
        title={t("formsV2.researchCommercialization.sections.additionalFacilityDocs")}
      >
        <RcaBoundDocumentList items={ADDITIONAL_FACILITY_DOCS} docHandlers={docHandlers} />
      </FormSectionCard>
    </>
  );
};

export default SectionEFinancialMarketingDocsStep;
