import React from "react";
import { useTranslation } from "react-i18next";
import { FormSectionCard, SwitchToggleRow } from "@/components/forms/V2FormComponents";
import type { RcaDocStepProps } from "../research-commercialization-types/ResearchCommercializationV2Types";
import { MEDIA_ACCEPT } from "../research-commercialization-utils/ResearchCommercializationV2Utils";
import { RcaBoundDocumentList, type RcaDocumentDescriptor } from "./RcaDocumentUploadItem";

const TECH_CORE_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath: "technicalEvaluationDocuments.detailedRDInnovationDescription",
    labelKey: "formsV2.researchCommercialization.technicalDocLabels.detailedRDInnovationDescription",
    badgeTone: "mandatory",
  },
  {
    fieldPath: "technicalEvaluationDocuments.detailedRDMethodology",
    labelKey: "formsV2.researchCommercialization.technicalDocLabels.detailedRDMethodology",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "technicalEvaluationDocuments.principalInvestigatorAndProjectTeamQualifications",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.principalInvestigatorAndProjectTeamQualifications",
    badgeTone: "mandatory",
  },
  {
    fieldPath: "technicalEvaluationDocuments.detailedCommercializationPlan",
    labelKey: "formsV2.researchCommercialization.technicalDocLabels.detailedCommercializationPlan",
    badgeTone: "mandatory",
  },
  {
    fieldPath: "technicalEvaluationDocuments.detailedMilestoneBasedFundDisbursementPlan",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.detailedMilestoneBasedFundDisbursementPlan",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "technicalEvaluationDocuments.technicalSpecificationsDrawingsDesignsAndProcessNotes",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.technicalSpecificationsDrawingsDesignsAndProcessNotes",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "technicalEvaluationDocuments.prototypeEquipmentOrProductionProcessPhotosAndVideos",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.prototypeEquipmentOrProductionProcessPhotosAndVideos",
    badgeTone: "mandatory",
    accept: MEDIA_ACCEPT,
  },
];

const TECH_EXPENDITURE_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath:
      "technicalEvaluationDocuments.detailedExpenditurePlan.totalEstimatedProjectCostPlan",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.totalEstimatedProjectCostPlan",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "technicalEvaluationDocuments.detailedExpenditurePlan.nirdcFundingExpenditurePlan",
    labelKey: "formsV2.researchCommercialization.technicalDocLabels.nirdcFundingExpenditurePlan",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "technicalEvaluationDocuments.detailedExpenditurePlan.otherSourcesExpenditurePlan",
    labelKey: "formsV2.researchCommercialization.technicalDocLabels.otherSourcesExpenditurePlan",
    badgeTone: "mandatory",
  },
];

const TECH_APPLICABLE_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath:
      "technicalEvaluationDocuments.supportingTechnicalCollaborationOrLegalDocuments",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.supportingTechnicalCollaborationOrLegalDocuments",
    badgeTone: "whereApplicable",
  },
];

const TECH_OPTIONAL_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath: "technicalEvaluationDocuments.laboratoryOrFieldValidationReports",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.laboratoryOrFieldValidationReports",
    badgeTone: "atLeastOne",
  },
  {
    fieldPath:
      "technicalEvaluationDocuments.researchResultsDataPublicationsAndConferencePapers",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.researchResultsDataPublicationsAndConferencePapers",
    badgeTone: "atLeastOne",
  },
  {
    fieldPath: "technicalEvaluationDocuments.patentAndIntellectualPropertyDocuments",
    labelKey:
      "formsV2.researchCommercialization.technicalDocLabels.patentAndIntellectualPropertyDocuments",
    badgeTone: "atLeastOne",
  },
  {
    fieldPath: "technicalEvaluationDocuments.qualityStandardsCertificates",
    labelKey: "formsV2.researchCommercialization.technicalDocLabels.qualityStandardsCertificates",
    badgeTone: "ifAvailable",
  },
];

/** Step 3 (Section C): Renders the 15 Technical Evaluation supporting document upload sections (I-XIII). */
export const SectionCTechnicalDocsStep: React.FC<RcaDocStepProps> = ({
  formData,
  setFormData,
  docHandlers,
}) => {
  const { t } = useTranslation();
  const isCollaborationApplicable = Boolean(
    formData.technicalEvaluationDocuments.supportingTechnicalCollaborationOrLegalDocuments
      .isApplicable
  );

  return (
    <>
      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {t("formsV2.researchCommercialization.fields.techSectionNote")}
      </div>

      <FormSectionCard title={t("formsV2.researchCommercialization.sections.techCoreDocs")}>
        <RcaBoundDocumentList items={TECH_CORE_DOCS} docHandlers={docHandlers} />
      </FormSectionCard>

      <FormSectionCard title={t("formsV2.researchCommercialization.sections.techExpenditurePlan")}>
        <RcaBoundDocumentList items={TECH_EXPENDITURE_DOCS} docHandlers={docHandlers} />
      </FormSectionCard>

      <FormSectionCard
        title={t("formsV2.researchCommercialization.sections.techApplicableDocs")}
      >
        <SwitchToggleRow
          label={t("formsV2.researchCommercialization.fields.isApplicableDoc")}
          checked={isCollaborationApplicable}
          onChange={(checked) =>
            setFormData((prev) => ({
              ...prev,
              technicalEvaluationDocuments: {
                ...prev.technicalEvaluationDocuments,
                supportingTechnicalCollaborationOrLegalDocuments: {
                  ...prev.technicalEvaluationDocuments
                    .supportingTechnicalCollaborationOrLegalDocuments,
                  isApplicable: checked,
                },
              },
            }))
          }
        />

        {isCollaborationApplicable && (
          <div className="pt-2">
            <RcaBoundDocumentList items={TECH_APPLICABLE_DOCS} docHandlers={docHandlers} />
          </div>
        )}
      </FormSectionCard>

      <FormSectionCard title={t("formsV2.researchCommercialization.sections.techOptionalDocs")}>
        <RcaBoundDocumentList items={TECH_OPTIONAL_DOCS} docHandlers={docHandlers} />
      </FormSectionCard>
    </>
  );
};

export default SectionCTechnicalDocsStep;
