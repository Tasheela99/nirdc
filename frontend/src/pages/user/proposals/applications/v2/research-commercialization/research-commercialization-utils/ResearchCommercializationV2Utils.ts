import type { TFunction } from "i18next";
import {
  emptyMultiLang,
  hasMultiLangContent,
  isValidEmail,
} from "@/components/forms/V2FormComponents";
import type {
  BadgeTone,
  RcaDocumentDescriptor,
  RcaFieldErrors,
  RcaFinancialSummary,
  RcaSelectOption,
  RcaV2ApplicableDocumentFieldState,
  RcaV2DocumentFieldState,
  RcaV2PrototypeOrPilotStatus,
  RcaV2SystematicRDStatus,
  ResearchCommercializationV2Payload,
} from "../research-commercialization-types/ResearchCommercializationV2Types";

export const DEFAULT_ACCEPT =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.webp,.zip";

export const MEDIA_ACCEPT =
  ".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.gif,.mp4,.webm,.zip";

export const BADGE_CLASSES: Record<BadgeTone, string> = {
  mandatory:
    "bg-[#6B1D4A]/10 text-[#6B1D4A] dark:bg-[#B84B82]/15 dark:text-[#F09BC5] border-[#6B1D4A]/20 dark:border-[#E082B2]/30",
  existingBusinessOnly:
    "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-700/50",
  whereApplicable:
    "bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-700/50",
  atLeastOne:
    "bg-purple-50 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-700/50",
  ifAvailable:
    "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300 border-slate-200 dark:border-white/15",
};

export const PROTOTYPE_OR_PILOT_OPTIONS: RcaV2PrototypeOrPilotStatus[] = [
  "PROTOTYPE_DEVELOPED",
  "PILOT_PROJECT_SUCCESSFULLY_COMPLETED",
  "BOTH_REQUIREMENTS_FULFILLED",
];

export const SYSTEMATIC_RD_OPTIONS: RcaV2SystematicRDStatus[] = [
  "DEVELOPED_FOLLOWING_SYSTEMATIC_RD_METHODOLOGY",
  "NOT_DEVELOPED_FOLLOWING_SYSTEMATIC_RD_METHODOLOGY",
];

export const FIN_MARKETING_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath: "financialMarketingDocuments.detailedMarketingPlanWithMarketAnalysis",
    labelKey:
      "formsV2.researchCommercialization.financialDocLabels.detailedMarketingPlanWithMarketAnalysis",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.budgetedProfitAndLossAccountFiveYears",
    labelKey:
      "formsV2.researchCommercialization.financialDocLabels.budgetedProfitAndLossAccountFiveYears",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.projectedCashFlowStatementFiveYears",
    labelKey:
      "formsV2.researchCommercialization.financialDocLabels.projectedCashFlowStatementFiveYears",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.balanceSheetsFiveYears",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.balanceSheetsFiveYears",
    badgeTone: "mandatory",
  },
  {
    fieldPath:
      "financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.financialAndMarketingFeasibilityQuestionnaire",
    labelKey:
      "formsV2.researchCommercialization.financialDocLabels.financialAndMarketingFeasibilityQuestionnaire",
    badgeTone: "mandatory",
  },
];

export const COMPANY_REG_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath:
      "financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.certificateOfIncorporation",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.certificateOfIncorporation",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath:
      "financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form01",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.form01",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath:
      "financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form15",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.form15",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath:
      "financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form18",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.form18",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath:
      "financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form19",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.form19",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath:
      "financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form20",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.form20",
    badgeTone: "existingBusinessOnly",
  },
];

export const SOLE_PROP_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath:
      "financialMarketingDocuments.certifiedBusinessRegistrationDocuments.businessNameRegistrationCertificate",
    labelKey:
      "formsV2.researchCommercialization.financialDocLabels.businessNameRegistrationCertificate",
    badgeTone: "existingBusinessOnly",
  },
];

export const PARTNERSHIP_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath:
      "financialMarketingDocuments.certifiedBusinessRegistrationDocuments.partnershipBusinessRegistrationCertificate",
    labelKey:
      "formsV2.researchCommercialization.financialDocLabels.partnershipBusinessRegistrationCertificate",
    badgeTone: "existingBusinessOnly",
  },
];

export const STATUTORY_FIN_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath: "financialMarketingDocuments.certifiedStaffOrganizationalStructure",
    labelKey:
      "formsV2.researchCommercialization.financialDocLabels.certifiedStaffOrganizationalStructure",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath: "financialMarketingDocuments.certifiedTaxRegistrationDocuments.tinCertificate",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.tinCertificate",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath:
      "financialMarketingDocuments.certifiedTaxRegistrationDocuments.vatRegistrationCertificate",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.vatRegistrationCertificate",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath: "financialMarketingDocuments.certifiedCRIBReport",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.certifiedCRIBReport",
    badgeTone: "existingBusinessOnly",
  },
  {
    fieldPath:
      "financialMarketingDocuments.certifiedAuditedFinancialStatementsPastThreeYears",
    labelKey:
      "formsV2.researchCommercialization.financialDocLabels.certifiedAuditedFinancialStatementsPastThreeYears",
    badgeTone: "existingBusinessOnly",
  },
];

export const ADDITIONAL_FACILITY_DOCS: RcaDocumentDescriptor[] = [
  {
    fieldPath: "financialMarketingDocuments.etfReports",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.etfReports",
    badgeTone: "ifAvailable",
  },
  {
    fieldPath: "financialMarketingDocuments.epfReports",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.epfReports",
    badgeTone: "ifAvailable",
  },
  {
    fieldPath: "financialMarketingDocuments.utilityBills",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.utilityBills",
    badgeTone: "ifAvailable",
  },
  {
    fieldPath: "financialMarketingDocuments.leaseAgreement",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.leaseAgreement",
    badgeTone: "ifAvailable",
  },
  {
    fieldPath: "financialMarketingDocuments.deedAndSurveyPlan",
    labelKey: "formsV2.researchCommercialization.financialDocLabels.deedAndSurveyPlan",
    badgeTone: "ifAvailable",
  },
];

/** Checks whether at least one primary or additional file is attached for a document field. */
export const hasUploadedDocument = (
  fieldPath: string,
  primaryFiles: Record<string, File | null>,
  additionalFiles: Record<string, File[]>
): boolean =>
  Boolean(primaryFiles[fieldPath]) || (additionalFiles[fieldPath]?.length ?? 0) > 0;

/** Returns the default unprovided document field state. */
export const emptyDoc = (): RcaV2DocumentFieldState => ({ isProvided: false });

/** Returns the default unprovided, non-applicable document field state. */
export const emptyApplicableDoc = (): RcaV2ApplicableDocumentFieldState => ({
  isApplicable: false,
  isProvided: false,
});

/** Creates a fresh, empty Annexure II application payload. */
export const createInitialPayload = (): ResearchCommercializationV2Payload => ({
  projectInformation: {
    projectName: emptyMultiLang(),
    briefIntroduction: emptyMultiLang(),
    applyingInstitutionName: emptyMultiLang(),
    institutionAddress: emptyMultiLang(),
    institutionNature: "",
    otherInstitutionNature: emptyMultiLang(),
    projectCategory: "",
    businessRegistrationNumber: "",
    taxIdentificationNumber: "",
    isExistingBusinessEntity: false,
    principalInvestigator: {
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      telephoneNumber: "",
      email: "",
    },
    applicationCoordinatingOfficer: {
      isSameAsPrincipalInvestigator: false,
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      telephoneNumber: "",
      email: "",
    },
    projectImplementingLocation: emptyMultiLang(),
  },
  minimumEligibility: {
    prototypeOrPilotProjectStatus: "",
    systematicRDMethodologyStatus: "",
  },
  technicalEvaluationDocuments: {
    detailedRDInnovationDescription: emptyDoc(),
    detailedRDMethodology: emptyDoc(),
    principalInvestigatorAndProjectTeamQualifications: emptyDoc(),
    detailedCommercializationPlan: emptyDoc(),
    detailedExpenditurePlan: {
      totalEstimatedProjectCostPlan: emptyDoc(),
      nirdcFundingExpenditurePlan: emptyDoc(),
      otherSourcesExpenditurePlan: emptyDoc(),
    },
    detailedMilestoneBasedFundDisbursementPlan: emptyDoc(),
    technicalSpecificationsDrawingsDesignsAndProcessNotes: emptyDoc(),
    prototypeEquipmentOrProductionProcessPhotosAndVideos: emptyDoc(),
    supportingTechnicalCollaborationOrLegalDocuments: emptyApplicableDoc(),
    laboratoryOrFieldValidationReports: emptyDoc(),
    researchResultsDataPublicationsAndConferencePapers: emptyDoc(),
    patentAndIntellectualPropertyDocuments: emptyDoc(),
    qualityStandardsCertificates: emptyDoc(),
  },
  financialProvisions: {
    totalEstimatedProjectCost: "",
    expectedFundingFromNIRDC: "",
    expectedFundingFromOtherSources: 0,
    applicantOwnContribution: 0,
  },
  financialMarketingDocuments: {
    detailedMarketingPlanWithMarketAnalysis: emptyDoc(),
    nirdcFinancialAndMarketingSupportingDocuments: {
      budgetedProfitAndLossAccountFiveYears: emptyDoc(),
      projectedCashFlowStatementFiveYears: emptyDoc(),
      balanceSheetsFiveYears: emptyDoc(),
      financialAndMarketingFeasibilityQuestionnaire: emptyDoc(),
    },
    certifiedBusinessRegistrationDocuments: {
      businessRegistrationType: "",
      companyRegistration: {
        certificateOfIncorporation: emptyDoc(),
        form01: emptyDoc(),
        form15: emptyDoc(),
        form18: emptyDoc(),
        form19: emptyDoc(),
        form20: emptyDoc(),
      },
      businessNameRegistrationCertificate: emptyDoc(),
      partnershipBusinessRegistrationCertificate: emptyDoc(),
    },
    certifiedStaffOrganizationalStructure: emptyDoc(),
    certifiedTaxRegistrationDocuments: {
      tinCertificate: emptyDoc(),
      vatRegistrationCertificate: emptyDoc(),
    },
    certifiedCRIBReport: emptyDoc(),
    certifiedAuditedFinancialStatementsPastThreeYears: emptyDoc(),
    etfReports: emptyDoc(),
    epfReports: emptyDoc(),
    utilityBills: emptyDoc(),
    leaseAgreement: emptyDoc(),
    deedAndSurveyPlan: emptyDoc(),
  },
});

/** Reads a nested property by dot-separated path. */
export const getNestedValue = (obj: any, path: string): any => {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), obj);
};

/** Immutably updates a nested property identified by dot-separated path. */
export const setNestedValue = <T extends Record<string, any>>(
  obj: T,
  path: string,
  updater: (prev: any) => any
): T => {
  const keys = path.split(".");
  const clone: any = { ...obj };
  let cursor = clone;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    cursor[k] = { ...(cursor[k] || {}) };
    cursor = cursor[k];
  }
  const leafKey = keys[keys.length - 1];
  cursor[leafKey] = updater(cursor[leafKey]);
  return clone;
};

/** Builds translated options for Project Category select field. */
export const getProjectCategoryOptions = (t: TFunction): RcaSelectOption[] => [
  {
    value: "PROJECT_CATEGORY_01",
    label: t("formsV2.researchCommercialization.enums.projectCategory.PROJECT_CATEGORY_01"),
  },
  {
    value: "PROJECT_CATEGORY_02",
    label: t("formsV2.researchCommercialization.enums.projectCategory.PROJECT_CATEGORY_02"),
  },
];

/** Builds translated options for Institution Nature select field. */
export const getInstitutionNatureOptions = (t: TFunction): RcaSelectOption[] => [
  {
    value: "GOVERNMENT_INSTITUTION",
    label: t("formsV2.researchCommercialization.enums.institutionNature.GOVERNMENT_INSTITUTION"),
  },
  {
    value: "UNIVERSITY_HIGHER_EDUCATION_INSTITUTION",
    label: t(
      "formsV2.researchCommercialization.enums.institutionNature.UNIVERSITY_HIGHER_EDUCATION_INSTITUTION"
    ),
  },
  {
    value: "RESEARCH_INSTITUTE",
    label: t("formsV2.researchCommercialization.enums.institutionNature.RESEARCH_INSTITUTE"),
  },
  {
    value: "PRIVATE_COMPANY",
    label: t("formsV2.researchCommercialization.enums.institutionNature.PRIVATE_COMPANY"),
  },
  {
    value: "STARTUP_BUSINESS",
    label: t("formsV2.researchCommercialization.enums.institutionNature.STARTUP_BUSINESS"),
  },
  {
    value: "OTHER",
    label: t("formsV2.researchCommercialization.enums.institutionNature.OTHER"),
  },
];

/** Builds translated options for Business Registration Type select field. */
export const getBusinessRegTypeOptions = (t: TFunction): RcaSelectOption[] => [
  {
    value: "PRIVATE_LIMITED_COMPANY",
    label: t(
      "formsV2.researchCommercialization.enums.businessRegistrationType.PRIVATE_LIMITED_COMPANY"
    ),
  },
  {
    value: "PUBLIC_LIMITED_COMPANY",
    label: t(
      "formsV2.researchCommercialization.enums.businessRegistrationType.PUBLIC_LIMITED_COMPANY"
    ),
  },
  {
    value: "SOLE_PROPRIETORSHIP",
    label: t(
      "formsV2.researchCommercialization.enums.businessRegistrationType.SOLE_PROPRIETORSHIP"
    ),
  },
  {
    value: "PARTNERSHIP_FIRM",
    label: t(
      "formsV2.researchCommercialization.enums.businessRegistrationType.PARTNERSHIP_FIRM"
    ),
  },
];

/** Computes live summary totals and NIRDC funding share percentage for Step 4. */
export const computeFinancialSummary = (
  financialProvisions: ResearchCommercializationV2Payload["financialProvisions"]
): RcaFinancialSummary => {
  const totalCostNum = Number(financialProvisions.totalEstimatedProjectCost) || 0;
  const nirdcNum = Number(financialProvisions.expectedFundingFromNIRDC) || 0;
  const otherNum = Number(financialProvisions.expectedFundingFromOtherSources) || 0;
  const ownNum = Number(financialProvisions.applicantOwnContribution) || 0;
  const declaredSum = nirdcNum + otherNum + ownNum;
  const nirdcSharePct =
    totalCostNum > 0 && nirdcNum > 0 ? ((nirdcNum / totalCostNum) * 100).toFixed(1) : "0.0";

  return {
    totalCostNum,
    nirdcNum,
    otherNum,
    ownNum,
    declaredSum,
    nirdcSharePct,
  };
};

/** Validates Step 1 (Section A: Project & Applicant Information). */
export const validateStep1ProjectInfo = (
  formData: ResearchCommercializationV2Payload,
  t: TFunction
): RcaFieldErrors => {
  const { projectInformation } = formData;
  const errors: RcaFieldErrors = {};
  const reqMsg = (fieldKey: string) =>
    t("formsV2.common.validationRequired", {
      field: t(fieldKey),
    });

  if (!projectInformation.projectCategory) {
    errors.projectCategory = reqMsg("formsV2.researchCommercialization.fields.projectCategory");
  }
  if (!hasMultiLangContent(projectInformation.projectName)) {
    errors.projectName = reqMsg("formsV2.researchCommercialization.fields.projectName");
  }
  if (!hasMultiLangContent(projectInformation.briefIntroduction)) {
    errors.briefIntroduction = reqMsg(
      "formsV2.researchCommercialization.fields.briefIntroduction"
    );
  }
  if (!hasMultiLangContent(projectInformation.projectImplementingLocation)) {
    errors.projectImplementingLocation = reqMsg(
      "formsV2.researchCommercialization.fields.projectImplementingLocation"
    );
  }
  if (!hasMultiLangContent(projectInformation.applyingInstitutionName)) {
    errors.applyingInstitutionName = reqMsg(
      "formsV2.researchCommercialization.fields.applyingInstitutionName"
    );
  }
  if (!hasMultiLangContent(projectInformation.institutionAddress)) {
    errors.institutionAddress = reqMsg(
      "formsV2.researchCommercialization.fields.institutionAddress"
    );
  }
  if (!projectInformation.institutionNature) {
    errors.institutionNature = reqMsg(
      "formsV2.researchCommercialization.fields.institutionNature"
    );
  }
  if (
    projectInformation.institutionNature === "OTHER" &&
    !hasMultiLangContent(projectInformation.otherInstitutionNature)
  ) {
    errors.otherInstitutionNature = reqMsg(
      "formsV2.researchCommercialization.fields.otherInstitutionNature"
    );
  }
  if (!hasMultiLangContent(projectInformation.principalInvestigator.name)) {
    errors.piName = reqMsg("formsV2.researchCommercialization.fields.officerName");
  }
  if (!hasMultiLangContent(projectInformation.principalInvestigator.designation)) {
    errors.piDesignation = reqMsg(
      "formsV2.researchCommercialization.fields.officerDesignation"
    );
  }
  if (!projectInformation.principalInvestigator.telephoneNumber?.trim()) {
    errors.piTelephone = reqMsg("formsV2.researchCommercialization.fields.telephoneNumber");
  }
  if (!isValidEmail(projectInformation.principalInvestigator.email)) {
    errors.piEmail = t("formsV2.common.validationEmail", {
      field: t("formsV2.researchCommercialization.fields.email"),
    });
  }
  if (
    !projectInformation.applicationCoordinatingOfficer.isSameAsPrincipalInvestigator &&
    projectInformation.applicationCoordinatingOfficer.email?.trim() &&
    !isValidEmail(projectInformation.applicationCoordinatingOfficer.email)
  ) {
    errors.coordEmail = t("formsV2.common.validationEmail", {
      field: t("formsV2.researchCommercialization.fields.email"),
    });
  }

  return errors;
};

/** Validates Step 2 (Section B: Minimum Eligibility Check). */
export const validateStep2MinimumEligibility = (
  formData: ResearchCommercializationV2Payload,
  t: TFunction
): RcaFieldErrors => {
  const { minimumEligibility } = formData;
  const errors: RcaFieldErrors = {};

  if (!minimumEligibility.prototypeOrPilotProjectStatus) {
    errors.prototypeOrPilotProjectStatus = t("formsV2.common.validationSelectAtLeastOne", {
      field: t("formsV2.researchCommercialization.sections.eligibilityB1"),
    });
  }
  if (!minimumEligibility.systematicRDMethodologyStatus) {
    errors.systematicRDMethodologyStatus = t("formsV2.common.validationSelectAtLeastOne", {
      field: t("formsV2.researchCommercialization.sections.eligibilityB2"),
    });
  }

  return errors;
};

/** Validates Step 4 (Section D: Summary of Financial Provisions). */
export const validateStep4FinancialProvisions = (
  formData: ResearchCommercializationV2Payload,
  t: TFunction
): RcaFieldErrors => {
  const { financialProvisions, projectInformation } = formData;
  const errors: RcaFieldErrors = {};

  if (
    financialProvisions.totalEstimatedProjectCost === "" ||
    Number(financialProvisions.totalEstimatedProjectCost) <= 0
  ) {
    errors.totalEstimatedProjectCost = t("formsV2.common.validationRequired", {
      field: t("formsV2.researchCommercialization.fields.totalEstimatedProjectCost"),
    });
  }
  if (
    financialProvisions.expectedFundingFromNIRDC === "" ||
    Number(financialProvisions.expectedFundingFromNIRDC) <= 0
  ) {
    errors.expectedFundingFromNIRDC = t("formsV2.common.validationRequired", {
      field: t("formsV2.researchCommercialization.fields.expectedFundingFromNIRDC"),
    });
  } else if (
    projectInformation.projectCategory === "PROJECT_CATEGORY_01" &&
    Number(financialProvisions.expectedFundingFromNIRDC) > 10000000
  ) {
    errors.expectedFundingFromNIRDC = t(
      "formsV2.researchCommercialization.fields.category01MaxError"
    );
  } else if (
    projectInformation.projectCategory === "PROJECT_CATEGORY_02" &&
    Number(financialProvisions.expectedFundingFromNIRDC) > 50000000
  ) {
    errors.expectedFundingFromNIRDC = t(
      "formsV2.researchCommercialization.fields.category02MaxError"
    );
  }

  if (Number(financialProvisions.expectedFundingFromOtherSources || 0) < 0) {
    errors.expectedFundingFromOtherSources = t(
      "formsV2.researchCommercialization.fields.nonNegativeError"
    );
  }
  if (Number(financialProvisions.applicantOwnContribution || 0) < 0) {
    errors.applicantOwnContribution = t(
      "formsV2.researchCommercialization.fields.nonNegativeError"
    );
  }

  return errors;
};

/** Validates Step 5 (Section E: Financial & Marketing Potential Documents). */
export const validateStep5FinancialMarketingDocs = (
  formData: ResearchCommercializationV2Payload,
  primaryFiles: Record<string, File | null>,
  additionalFiles: Record<string, File[]>,
  t: TFunction
): RcaFieldErrors => {
  const errors: RcaFieldErrors = {};
  const requireDocs = (docs: RcaDocumentDescriptor[]) => {
    for (const doc of docs) {
      if (!hasUploadedDocument(doc.fieldPath, primaryFiles, additionalFiles)) {
        errors[doc.fieldPath] = t("formsV2.common.validationRequired", {
          field: t(doc.labelKey),
        });
      }
    }
  };

  // II & V(a)-(d) are always mandatory
  requireDocs(FIN_MARKETING_DOCS);

  // VI - X are mandatory if existing business entity
  if (formData.projectInformation.isExistingBusinessEntity) {
    const selectedBizType =
      formData.financialMarketingDocuments.certifiedBusinessRegistrationDocuments
        .businessRegistrationType;

    if (!selectedBizType) {
      errors.businessRegistrationType = t("formsV2.common.validationRequired", {
        field: t("formsV2.researchCommercialization.fields.businessRegistrationType"),
      });
    } else if (
      selectedBizType === "PRIVATE_LIMITED_COMPANY" ||
      selectedBizType === "PUBLIC_LIMITED_COMPANY"
    ) {
      requireDocs(COMPANY_REG_DOCS);
    } else if (selectedBizType === "SOLE_PROPRIETORSHIP") {
      requireDocs(SOLE_PROP_DOCS);
    } else if (selectedBizType === "PARTNERSHIP_FIRM") {
      requireDocs(PARTNERSHIP_DOCS);
    }

    requireDocs(STATUTORY_FIN_DOCS);
  }

  return errors;
};
