import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import ApplicationV2Api, {
  CommercializationApplicationPayload,
  CommercializationMilestoneTranche,
  CommercializationRequiredDocItem,
  MultiLangText,
} from "../../../../../api/ApplicationV2Api";
import {
  emptyMultiLang,
  hasMultiLangContent,
  isValidEmail,
  MultiLangField,
  PlainTextField,
  normalizeLang,
} from "../../../../../components/forms/V2FormComponents";

const GUIDELINES_PDF_URL = "/guidelines/commercialization-guidelines.pdf";
const GUIDELINES_PDF_FILENAME = "NIRDC-Commercialization-Category-03-Guidelines.pdf";
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;
const MAX_NIRDC_PROVISION_LKR = 500_000_000;

const todayIsoDate = (): string => new Date().toISOString().split("T")[0];

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "multipart/x-zip",
]);

const isAllowedPdfOrZip = (file: File): boolean => {
  const lower = file.name.toLowerCase();
  return lower.endsWith(".pdf") || lower.endsWith(".zip") || ALLOWED_UPLOAD_MIME_TYPES.has(file.type);
};

const createInitialPayload = (): CommercializationApplicationPayload => ({
  sectionA1_projectDetails: {
    projectName: emptyMultiLang(),
    briefDescriptionOfInnovation: emptyMultiLang(),
    applyingInstitutionName: emptyMultiLang(),
    institutionAddress: emptyMultiLang(),
    institutionNature: {
      isGovernmentInstitution: false,
      isUniversityOrHigherEd: false,
      isResearchInstitution: false,
      isPrivateCompany: false,
      isStartup: false,
      isOther: false,
      otherDescription: emptyMultiLang(),
    },
    businessRegistrationNumber: "",
    taxIdentificationNumber: "",
    principalInvestigator: {
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      telephoneNumber: "",
      emailAddress: "",
    },
    applicationCoordinatingOfficer: {
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      telephoneNumber: "",
      emailAddress: "",
    },
    projectImplementationLocation: emptyMultiLang(),
  },
  sectionB_trlAndMinimumQualifications: {
    rndMethodologyFollowed: false,
    prototypeCreatedAndTested: false,
    pilotProjectSuccessfullyCompleted: false,
    projectIsTrl6OrHigher: false,
  },
  sectionC_documentsChecklist: {
    technicalAndScientificMerit: {
      detailedProjectProposal: false,
      proofOfConceptData: false,
      freedomToOperate: false,
      cvsAndSkillsOfTeam: false,
      technicalSpecsAndDiagrams: false,
      researchResultsAndCertificates: false,
    },
    commercializationAndMarketPotential: {
      businessAndCommercializationPlan: false,
      marketAnalysis: false,
      scalingRoadmap: false,
    },
    bankConfirmationAndFinancialDoc: {
      bankConfirmation: false,
      financialStatementsAndETF_EPF: false,
      budgetBreakdown: false,
      threeQuotationsForCapEx: false,
      fiveYearFinancialProjections: false,
      coFundingEvidence: false,
    },
    legalAndRegulatoryCompliance: {
      institutionalRegistrationDocs: false,
      certifiedOrganizationalStructureAndTIN: false,
      regulatoryPathwayAndApproval: false,
      declarationsOfComplianceAndRights: false,
      utilityBillsLeaseDeedSurvey: false,
    },
  },
  sectionD_financialProvisionsSummary: {
    totalEstimatedProjectCost: "",
    expectedFinancialProvisionFromNIRDC: "",
    provisionsFromOtherSources: "",
    applicantInstitutionContribution: "",
  },
  sectionE_milestoneDisbursementPlan: [
    {
      trancheNumber: { en: "Tranche 1", si: "à·€à·à¶»à·’à¶š 1", ta: "à®¤à®µà®£à¯ˆ 1" },
      expectedFundPercentage: "",
      maximumAmount: "",
      milestonesAndExpectedKPIs: emptyMultiLang(),
    },
  ],
  sectionF_declarationsAndSignatures: {
    principalInvestigatorDeclaration: {
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      isSigned: false,
      dateSigned: todayIsoDate(),
    },
    headOfInstitutionApproval: {
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      isSignedAndSealed: false,
      dateSigned: todayIsoDate(),
    },
  },
});

const getMultiLangText = (val: MultiLangText | undefined, lang: "en" | "si" | "ta"): string =>
  val?.[lang] ?? "";

const setMultiLangValue = (
  val: MultiLangText | undefined,
  lang: "en" | "si" | "ta",
  next: string
): MultiLangText => ({
  en: val?.en || "",
  si: val?.si || "",
  ta: val?.ta || "",
  [lang]: next,
});

const SwitchToggle: React.FC<{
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
        checked ? "bg-[#6B1D4A]" : "bg-slate-300 dark:bg-white/20"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </span>
  </span>
);

const ChecklistToggleRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}> = ({ label, checked, onChange, className = "" }) => (
  <label
    className={`flex items-center justify-between gap-4 py-2.5 px-3 rounded-lg border border-slate-100 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer transition-colors ${className}`}
  >
    <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-snug pr-2">
      {label}
    </span>
    <SwitchToggle checked={checked} onChange={onChange} />
  </label>
);

const CommercializationApplicationV2Page: React.FC = () => {
  const { t, i18n } = useTranslation();
  const activeLang = normalizeLang(i18n.language);
  const topRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<CommercializationApplicationPayload>(createInitialPayload);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  // Backend-persisted guidelines confirmation gate
  const [guidelinesLoading, setGuidelinesLoading] = useState(true);
  const [guidelinesUpdating, setGuidelinesUpdating] = useState(false);
  const [isReadGuidelines, setIsReadGuidelines] = useState(false);
  const [guidelinesError, setGuidelinesError] = useState<string | null>(null);

  // 5-Step Wizard state
  const [currentStep, setCurrentStep] = useState(0);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToFirstError = () => {
    setTimeout(() => {
      const firstErrEl = document.querySelector('[data-field-error="true"]');
      if (firstErrEl) {
        firstErrEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 30);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    let mounted = true;

    const loadGuidelinesStatus = async () => {
      setGuidelinesLoading(true);
      setGuidelinesError(null);
      try {
        const res = await ApplicationV2Api.getCommercializationGuidelinesStatus();
        if (mounted) {
          setIsReadGuidelines(Boolean(res?.data?.isReadGuidelines));
        }
      } catch (err: any) {
        if (mounted) {
          setIsReadGuidelines(false);
          setGuidelinesError(
            err?.response?.data?.message || err?.message || "Failed to verify guidelines status."
          );
        }
      } finally {
        if (mounted) {
          setGuidelinesLoading(false);
        }
      }
    };

    loadGuidelinesStatus();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (serverError) {
      scrollToTop();
    }
  }, [serverError]);

  const handleToggleGuidelines = async (checked: boolean) => {
    setGuidelinesUpdating(true);
    setGuidelinesError(null);
    try {
      const res = await ApplicationV2Api.updateCommercializationGuidelinesStatus(checked);
      setIsReadGuidelines(Boolean(res?.data?.isReadGuidelines));
      setFieldErrors({});
    } catch (err: any) {
      setGuidelinesError(
        err?.response?.data?.message || err?.message || "Failed to save guidelines confirmation."
      );
    } finally {
      setGuidelinesUpdating(false);
    }
  };

  const sectionA1 = formData.sectionA1_projectDetails;
  const sectionB = formData.sectionB_trlAndMinimumQualifications;
  const sectionC = formData.sectionC_documentsChecklist;
  const sectionD = formData.sectionD_financialProvisionsSummary;
  const sectionE = formData.sectionE_milestoneDisbursementPlan;
  const sectionF = formData.sectionF_declarationsAndSignatures;

  const totalCostNum = Number(sectionD.totalEstimatedProjectCost) || 0;
  const calcPercentOfTotal = (val: number | string | undefined): string => {
    const num = Number(val) || 0;
    if (totalCostNum <= 0 || num <= 0) return "0.0";
    return ((num / totalCostNum) * 100).toFixed(1);
  };

  const totalTrancheAllocation = useMemo(
    () =>
      sectionE.reduce(
        (sum, tranche) => sum + (Number(tranche.expectedFundPercentage) || 0),
        0
      ),
    [sectionE]
  );

  const updateTranche = (
    index: number,
    updater: (prev: CommercializationMilestoneTranche) => CommercializationMilestoneTranche
  ) => {
    setFormData((prev) => ({
      ...prev,
      sectionE_milestoneDisbursementPlan: prev.sectionE_milestoneDisbursementPlan.map((item, idx) =>
        idx === index ? updater(item) : item
      ),
    }));
  };

  const handleReset = () => {
    setFormData(createInitialPayload());
    setUploadedFiles([]);
    setCurrentStep(0);
    setMaxUnlockedStep(0);
    setFieldErrors({});
    setServerError(null);
    setSubmittedAppId(null);
  };

  const handleFileSelection = (filesList: FileList | null) => {
    if (!filesList || filesList.length === 0) return;
    const validFiles: File[] = [];
    const invalidType: string[] = [];
    const oversized: string[] = [];

    Array.from(filesList).forEach((file) => {
      if (!isAllowedPdfOrZip(file)) {
        invalidType.push(file.name);
      } else if (file.size > MAX_FILE_SIZE_BYTES) {
        oversized.push(file.name);
      } else {
        validFiles.push(file);
      }
    });

    const messages: string[] = [];
    if (invalidType.length > 0) {
      messages.push(
        t("formsV2.commercialization.uploadCategories.invalidTypeError", {
          files: invalidType.join(", "),
        })
      );
    }
    if (oversized.length > 0) {
      messages.push(
        t("formsV2.commercialization.uploadCategories.oversizedError", {
          files: oversized.join(", "),
        })
      );
    }

    if (messages.length > 0) {
      setFieldErrors((prev) => ({ ...prev, uploadedFiles: messages.join(" ") }));
    } else if (validFiles.length > 0) {
      clearFieldError("uploadedFiles");
    }

    if (validFiles.length > 0) {
      setUploadedFiles((prev) => {
        const existingKeys = new Set(prev.map((f) => `${f.name}-${f.size}`));
        const nextAdded = validFiles.filter((f) => !existingKeys.has(`${f.name}-${f.size}`));
        return [...prev, ...nextAdded];
      });
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const requiredDocs: CommercializationRequiredDocItem[] = uploadedFiles.map((file) => ({
        documentType: {
          en: file.name,
          si: file.name,
          ta: file.name,
        },
        file,
      }));

      const response = await ApplicationV2Api.submitCommercializationApplication(
        formData,
        requiredDocs
      );
      setSubmittedAppId(response.data?.applicationId || "COMM-SUBMITTED");
    } catch (err: any) {
      const apiErrors = err?.response?.data?.errors;
      const apiMessage =
        Array.isArray(apiErrors) && apiErrors.length > 0
          ? apiErrors.map((e: any) => `${e.field}: ${e.message}`).join(" | ")
          : err?.response?.data?.message || err?.message || t("formsV2.common.submissionFailed");
      setServerError(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#6B1D4A] focus:outline-none focus:ring-2 focus:ring-[#6B1D4A]/20";

  const errorInputClass =
    "w-full rounded-lg border border-red-500 dark:border-red-500 bg-white dark:bg-[#0B1120] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/20";

  const steps = [
    {
      id: "step-project-details",
      title: t("formsV2.commercialization.steps.step1.title"),
      description: t("formsV2.commercialization.steps.step1.description"),
      validate: (): Record<string, string> => {
        const errors: Record<string, string> = {};
        if (!hasMultiLangContent(sectionA1.projectName)) {
          errors.projectName = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.projectName"),
          });
        }
        if (!hasMultiLangContent(sectionA1.briefDescriptionOfInnovation)) {
          errors.briefDescriptionOfInnovation = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.briefDescriptionOfInnovation"),
          });
        }
        if (!hasMultiLangContent(sectionA1.applyingInstitutionName)) {
          errors.applyingInstitutionName = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.applyingInstitutionName"),
          });
        }
        if (!hasMultiLangContent(sectionA1.institutionAddress)) {
          errors.institutionAddress = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.institutionAddress"),
          });
        }
        const nat = sectionA1.institutionNature;
        const hasNature =
          nat.isGovernmentInstitution ||
          nat.isUniversityOrHigherEd ||
          nat.isResearchInstitution ||
          nat.isPrivateCompany ||
          nat.isStartup ||
          nat.isOther;
        if (!hasNature) {
          errors.institutionNature = t("formsV2.common.validationSelectAtLeastOne", {
            field: t("formsV2.commercialization.sections.institutionNature"),
          });
        }
        if (nat.isOther && !hasMultiLangContent(nat.otherDescription)) {
          errors.otherDescription = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.otherDescription"),
          });
        }
        if (!hasMultiLangContent(sectionA1.projectImplementationLocation)) {
          errors.projectImplementationLocation = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.projectImplementationLocation"),
          });
        }
        if (!hasMultiLangContent(sectionA1.principalInvestigator.name)) {
          errors.piName = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.officerName"),
          });
        }
        if (!hasMultiLangContent(sectionA1.principalInvestigator.designation)) {
          errors.piDesignation = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.officerDesignation"),
          });
        }
        if (!sectionA1.principalInvestigator.telephoneNumber?.trim()) {
          errors.piTelephone = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.fields.telephoneNumber"),
          });
        }
        if (!isValidEmail(sectionA1.principalInvestigator.emailAddress)) {
          errors.piEmail = t("formsV2.common.validationEmail", {
            field: t("formsV2.commercialization.fields.emailAddress"),
          });
        }
        if (
          sectionA1.applicationCoordinatingOfficer.emailAddress?.trim() &&
          !isValidEmail(sectionA1.applicationCoordinatingOfficer.emailAddress)
        ) {
          errors.coordEmail = t("formsV2.common.validationEmail", {
            field: t("formsV2.commercialization.fields.emailAddress"),
          });
        }
        return errors;
      },
      content: (
        <div className="space-y-6">
          {/* Project Overview */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] p-5 sm:p-6 space-y-5">
            <h3 className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5] border-b border-slate-200 dark:border-white/10 pb-2.5">
              {t("formsV2.commercialization.sections.projectOverview")}
            </h3>
            <MultiLangField
              label={t("formsV2.commercialization.fields.projectName")}
              value={sectionA1.projectName}
              error={fieldErrors.projectName}
              onChange={(val) => {
                clearFieldError("projectName");
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    projectName: val,
                  },
                }));
              }}
              required
            />
            <MultiLangField
              label={t("formsV2.commercialization.fields.briefDescriptionOfInnovation")}
              value={sectionA1.briefDescriptionOfInnovation}
              error={fieldErrors.briefDescriptionOfInnovation}
              onChange={(val) => {
                clearFieldError("briefDescriptionOfInnovation");
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    briefDescriptionOfInnovation: val,
                  },
                }));
              }}
              multiline
              rows={4}
              required
            />
            <MultiLangField
              label={t("formsV2.commercialization.fields.projectImplementationLocation")}
              value={sectionA1.projectImplementationLocation}
              error={fieldErrors.projectImplementationLocation}
              onChange={(val) => {
                clearFieldError("projectImplementationLocation");
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    projectImplementationLocation: val,
                  },
                }));
              }}
              required
            />
          </div>

          {/* Applying Institution */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] p-5 sm:p-6 space-y-5">
            <h3 className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5] border-b border-slate-200 dark:border-white/10 pb-2.5">
              {t("formsV2.commercialization.sections.institutionDetails")}
            </h3>
            <MultiLangField
              label={t("formsV2.commercialization.fields.applyingInstitutionName")}
              value={sectionA1.applyingInstitutionName}
              error={fieldErrors.applyingInstitutionName}
              onChange={(val) => {
                clearFieldError("applyingInstitutionName");
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    applyingInstitutionName: val,
                  },
                }));
              }}
              required
            />
            <MultiLangField
              label={t("formsV2.commercialization.fields.institutionAddress")}
              value={sectionA1.institutionAddress}
              error={fieldErrors.institutionAddress}
              onChange={(val) => {
                clearFieldError("institutionAddress");
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    institutionAddress: val,
                  },
                }));
              }}
              multiline
              rows={2}
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <PlainTextField
                label={t("formsV2.commercialization.fields.businessRegistrationNumber")}
                value={sectionA1.businessRegistrationNumber || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      businessRegistrationNumber: val,
                    },
                  }))
                }
              />
              <PlainTextField
                label={t("formsV2.commercialization.fields.taxIdentificationNumber")}
                value={sectionA1.taxIdentificationNumber || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      taxIdentificationNumber: val,
                    },
                  }))
                }
              />
            </div>

            <div data-field-error={fieldErrors.institutionNature ? "true" : undefined}>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
                {t("formsV2.commercialization.sections.institutionNature")}{" "}
                <span className="text-red-600">*</span>
              </p>
              <div
                className={`space-y-2 ${
                  fieldErrors.institutionNature ? "rounded-lg ring-1 ring-red-500 p-2" : ""
                }`}
              >
                {(
                  [
                    "isGovernmentInstitution",
                    "isUniversityOrHigherEd",
                    "isResearchInstitution",
                    "isPrivateCompany",
                    "isStartup",
                    "isOther",
                  ] as const
                ).map((key) => (
                  <ChecklistToggleRow
                    key={key}
                    label={t(`formsV2.commercialization.fields.${key}`)}
                    checked={sectionA1.institutionNature[key]}
                    className="bg-white dark:bg-[#0B1120] border-slate-200 dark:border-white/15 px-3.5 hover:border-[#6B1D4A]/60"
                    onChange={(nextChecked) => {
                      clearFieldError("institutionNature");
                      if (key === "isOther" && !nextChecked) {
                        clearFieldError("otherDescription");
                      }
                      setFormData((prev) => ({
                        ...prev,
                        sectionA1_projectDetails: {
                          ...prev.sectionA1_projectDetails,
                          institutionNature: {
                            ...prev.sectionA1_projectDetails.institutionNature,
                            [key]: nextChecked,
                          },
                        },
                      }));
                    }}
                  />
                ))}
              </div>
              {fieldErrors.institutionNature && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                  {fieldErrors.institutionNature}
                </p>
              )}
              {sectionA1.institutionNature.isOther && (
                <div className="mt-4">
                  <MultiLangField
                    label={t("formsV2.commercialization.fields.otherDescription")}
                    value={sectionA1.institutionNature.otherDescription || emptyMultiLang()}
                    error={fieldErrors.otherDescription}
                    onChange={(val) => {
                      clearFieldError("otherDescription");
                      setFormData((prev) => ({
                        ...prev,
                        sectionA1_projectDetails: {
                          ...prev.sectionA1_projectDetails,
                          institutionNature: {
                            ...prev.sectionA1_projectDetails.institutionNature,
                            otherDescription: val,
                          },
                        },
                      }));
                    }}
                    required
                  />
                </div>
              )}
            </div>
          </div>

          {/* Principal Investigator */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] p-5 sm:p-6 space-y-5">
            <h3 className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5] border-b border-slate-200 dark:border-white/10 pb-2.5">
              {t("formsV2.commercialization.sections.principalInvestigator")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerName")}
                value={sectionA1.principalInvestigator.name}
                error={fieldErrors.piName}
                onChange={(val) => {
                  clearFieldError("piName");
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      principalInvestigator: {
                        ...prev.sectionA1_projectDetails.principalInvestigator,
                        name: val,
                      },
                    },
                  }));
                }}
                required
              />
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerDesignation")}
                value={sectionA1.principalInvestigator.designation}
                error={fieldErrors.piDesignation}
                onChange={(val) => {
                  clearFieldError("piDesignation");
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      principalInvestigator: {
                        ...prev.sectionA1_projectDetails.principalInvestigator,
                        designation: val,
                      },
                    },
                  }));
                }}
                required
              />
              <PlainTextField
                label={t("formsV2.commercialization.fields.telephoneNumber")}
                type="tel"
                value={sectionA1.principalInvestigator.telephoneNumber || ""}
                error={fieldErrors.piTelephone}
                onChange={(val) => {
                  clearFieldError("piTelephone");
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      principalInvestigator: {
                        ...prev.sectionA1_projectDetails.principalInvestigator,
                        telephoneNumber: val,
                      },
                    },
                  }));
                }}
                required
              />
              <PlainTextField
                label={t("formsV2.commercialization.fields.emailAddress")}
                type="email"
                value={sectionA1.principalInvestigator.emailAddress || ""}
                error={fieldErrors.piEmail}
                onChange={(val) => {
                  clearFieldError("piEmail");
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      principalInvestigator: {
                        ...prev.sectionA1_projectDetails.principalInvestigator,
                        emailAddress: val,
                      },
                    },
                  }));
                }}
                required
              />
            </div>
          </div>

          {/* Coordinating Officer */}
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] p-5 sm:p-6 space-y-5">
            <h3 className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5] border-b border-slate-200 dark:border-white/10 pb-2.5">
              {t("formsV2.commercialization.sections.coordinatingOfficer")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerName")}
                value={sectionA1.applicationCoordinatingOfficer.name}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      applicationCoordinatingOfficer: {
                        ...prev.sectionA1_projectDetails.applicationCoordinatingOfficer,
                        name: val,
                      },
                    },
                  }))
                }
              />
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerDesignation")}
                value={sectionA1.applicationCoordinatingOfficer.designation}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      applicationCoordinatingOfficer: {
                        ...prev.sectionA1_projectDetails.applicationCoordinatingOfficer,
                        designation: val,
                      },
                    },
                  }))
                }
              />
              <PlainTextField
                label={t("formsV2.commercialization.fields.telephoneNumber")}
                type="tel"
                value={sectionA1.applicationCoordinatingOfficer.telephoneNumber || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      applicationCoordinatingOfficer: {
                        ...prev.sectionA1_projectDetails.applicationCoordinatingOfficer,
                        telephoneNumber: val,
                      },
                    },
                  }))
                }
              />
              <PlainTextField
                label={t("formsV2.commercialization.fields.emailAddress")}
                type="email"
                value={sectionA1.applicationCoordinatingOfficer.emailAddress || ""}
                error={fieldErrors.coordEmail}
                onChange={(val) => {
                  clearFieldError("coordEmail");
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      applicationCoordinatingOfficer: {
                        ...prev.sectionA1_projectDetails.applicationCoordinatingOfficer,
                        emailAddress: val,
                      },
                    },
                  }));
                }}
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "step-trl-qualifications",
      title: t("formsV2.commercialization.steps.step2.title"),
      description: t("formsV2.commercialization.steps.step2.description"),
      validate: (): Record<string, string> => ({}),
      content: (
        <div>
          <div className="mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
              {t("formsV2.commercialization.sections.trlQualifications")}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {t("formsV2.commercialization.sections.trlSubtitle")}
            </p>
          </div>

          <div className="space-y-4">
            {(
              [
                {
                  key: "rndMethodologyFollowed",
                  titleKey: "formsV2.commercialization.trlItems.rndMethodologyTitle",
                  descKey: "formsV2.commercialization.trlItems.rndMethodologyDesc",
                },
                {
                  key: "prototypeCreatedAndTested",
                  titleKey: "formsV2.commercialization.trlItems.prototypeTitle",
                  descKey: "formsV2.commercialization.trlItems.prototypeDesc",
                },
                {
                  key: "pilotProjectSuccessfullyCompleted",
                  titleKey: "formsV2.commercialization.trlItems.pilotTitle",
                  descKey: "formsV2.commercialization.trlItems.pilotDesc",
                },
                {
                  key: "projectIsTrl6OrHigher",
                  titleKey: "formsV2.commercialization.trlItems.trl6Title",
                  descKey: "formsV2.commercialization.trlItems.trl6Desc",
                },
              ] as const
            ).map((item) => {
              const checked = sectionB[item.key];
              return (
                <label
                  key={item.key}
                  className={`flex items-center justify-between gap-4 rounded-xl border p-4 sm:p-5 cursor-pointer transition-colors ${
                    checked
                      ? "border-[#6B1D4A]/60 bg-[#FAF5F8] dark:bg-[#1E293B]"
                      : "border-slate-200 dark:border-white/15 bg-white dark:bg-[#0B1120] hover:border-[#6B1D4A]/40"
                  }`}
                >
                  <div className="flex-1 pr-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {t(item.titleKey)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {t(item.descKey)}
                    </p>
                  </div>
                  <SwitchToggle
                    checked={checked}
                    onChange={(nextChecked) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectionB_trlAndMinimumQualifications: {
                          ...prev.sectionB_trlAndMinimumQualifications,
                          [item.key]: nextChecked,
                        },
                      }))
                    }
                  />
                </label>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: "step-documents-checklist",
      title: t("formsV2.commercialization.steps.step3.title"),
      description: t("formsV2.commercialization.steps.step3.description"),
      validate: (): Record<string, string> => ({}),
      content: (
        <div>
          <div className="mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
              {t("formsV2.commercialization.sections.checklistTitle")}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {t("formsV2.commercialization.sections.checklistSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {(
              [
                {
                  groupKey: "technicalAndScientificMerit",
                  titleKey: "formsV2.commercialization.sections.checklistTechnical",
                  keys: [
                    "detailedProjectProposal",
                    "proofOfConceptData",
                    "freedomToOperate",
                    "cvsAndSkillsOfTeam",
                    "technicalSpecsAndDiagrams",
                    "researchResultsAndCertificates",
                  ],
                },
                {
                  groupKey: "commercializationAndMarketPotential",
                  titleKey: "formsV2.commercialization.sections.checklistCommercial",
                  keys: [
                    "businessAndCommercializationPlan",
                    "marketAnalysis",
                    "scalingRoadmap",
                  ],
                },
                {
                  groupKey: "bankConfirmationAndFinancialDoc",
                  titleKey: "formsV2.commercialization.sections.checklistFinancial",
                  keys: [
                    "bankConfirmation",
                    "financialStatementsAndETF_EPF",
                    "budgetBreakdown",
                    "threeQuotationsForCapEx",
                    "fiveYearFinancialProjections",
                    "coFundingEvidence",
                  ],
                },
                {
                  groupKey: "legalAndRegulatoryCompliance",
                  titleKey: "formsV2.commercialization.sections.checklistLegal",
                  keys: [
                    "institutionalRegistrationDocs",
                    "certifiedOrganizationalStructureAndTIN",
                    "regulatoryPathwayAndApproval",
                    "declarationsOfComplianceAndRights",
                    "utilityBillsLeaseDeedSurvey",
                  ],
                },
              ] as const
            ).map((section) => {
              const groupValues = sectionC[section.groupKey] as Record<string, boolean>;
              return (
                <div
                  key={section.groupKey}
                  className="rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0B1120] p-5"
                >
                  <h3 className="text-sm sm:text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5] mb-3.5">
                    {t(section.titleKey)}
                  </h3>
                  <div className="space-y-2">
                    {section.keys.map((key) => (
                      <ChecklistToggleRow
                        key={key}
                        label={t(`formsV2.commercialization.checklistItems.${key}`)}
                        checked={Boolean(groupValues[key])}
                        onChange={(nextChecked) =>
                          setFormData((prev) => ({
                            ...prev,
                            sectionC_documentsChecklist: {
                              ...prev.sectionC_documentsChecklist,
                              [section.groupKey]: {
                                ...prev.sectionC_documentsChecklist[section.groupKey],
                                [key]: nextChecked,
                              },
                            },
                          }))
                        }
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: "step-financial-milestones",
      title: t("formsV2.commercialization.steps.step4.title"),
      description: t("formsV2.commercialization.steps.step4.description"),
      validate: (): Record<string, string> => {
        const errors: Record<string, string> = {};
        if (
          sectionD.totalEstimatedProjectCost === "" ||
          Number(sectionD.totalEstimatedProjectCost) <= 0
        ) {
          errors.totalEstimatedProjectCost = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.financialHints.totalCostLabel"),
          });
        }
        const nirdcAmt = Number(sectionD.expectedFinancialProvisionFromNIRDC);
        if (
          sectionD.expectedFinancialProvisionFromNIRDC === "" ||
          Number.isNaN(nirdcAmt) ||
          nirdcAmt <= 0
        ) {
          errors.expectedFinancialProvisionFromNIRDC = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.financialHints.nirdcLabel"),
          });
        } else if (nirdcAmt > MAX_NIRDC_PROVISION_LKR) {
          errors.expectedFinancialProvisionFromNIRDC = t(
            "formsV2.commercialization.financialHints.validationMaxNirdc"
          );
        }

        if (Math.abs(totalTrancheAllocation - 100) > 0.01) {
          errors.trancheAllocation = t(
            "formsV2.commercialization.financialHints.validationAllocation100"
          );
        }

        sectionE.forEach((tranche, idx) => {
          if (!hasMultiLangContent(tranche.trancheNumber)) {
            errors[`tranche_${idx}_title`] = t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.financialHints.trancheTitleLabel"),
            });
          }
          if (!hasMultiLangContent(tranche.milestonesAndExpectedKPIs)) {
            errors[`tranche_${idx}_kpis`] = t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.financialHints.trancheKpisLabel"),
            });
          }
        });
        return errors;
      },
      content: (
        <div className="space-y-8">
          {/* Section D */}
          <div>
            <div className="mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                {t("formsV2.commercialization.sections.financialSummary")}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t("formsV2.commercialization.sections.financialSubtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* 1. Total Estimated Cost */}
              <div
                data-field-error={fieldErrors.totalEstimatedProjectCost ? "true" : undefined}
                className="rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0B1120] p-4 sm:p-5 flex flex-col justify-between"
              >
                <label className="block text-sm font-bold text-[#6B1D4A] dark:text-[#F09BC5] mb-3">
                  {t("formsV2.commercialization.financialHints.totalCostLabel")}{" "}
                  <span className="text-red-600">*</span>
                </label>
                <div
                  className={`flex items-center rounded-lg border ${
                    fieldErrors.totalEstimatedProjectCost
                      ? "border-red-500 focus-within:border-red-600 focus-within:ring-red-500/20"
                      : "border-slate-300 dark:border-white/20 focus-within:border-[#6B1D4A] focus-within:ring-[#6B1D4A]/20"
                  } bg-white dark:bg-[#111827] px-3 py-2 focus-within:ring-2`}
                >
                  <span className="text-xs font-bold text-slate-400 mr-2.5 select-none">LKR</span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    placeholder="0.00"
                    value={sectionD.totalEstimatedProjectCost ?? ""}
                    onChange={(e) => {
                      clearFieldError("totalEstimatedProjectCost");
                      setFormData((prev) => ({
                        ...prev,
                        sectionD_financialProvisionsSummary: {
                          ...prev.sectionD_financialProvisionsSummary,
                          totalEstimatedProjectCost:
                            e.target.value === "" ? "" : Number(e.target.value),
                        },
                      }));
                    }}
                    className="w-full !border-0 !p-0 !ring-0 !outline-none shadow-none bg-transparent text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:!ring-0 focus:!outline-none"
                  />
                </div>
                {fieldErrors.totalEstimatedProjectCost ? (
                  <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                    {fieldErrors.totalEstimatedProjectCost}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    {t("formsV2.commercialization.financialHints.totalCostHint")}
                  </p>
                )}
              </div>

              {/* 2. NIRDC Request */}
              <div
                data-field-error={fieldErrors.expectedFinancialProvisionFromNIRDC ? "true" : undefined}
                className="rounded-xl border border-[#6B1D4A]/25 bg-white dark:bg-[#0B1120] p-4 sm:p-5 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <label className="block text-sm font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                    {t("formsV2.commercialization.financialHints.nirdcLabel")}{" "}
                    <span className="text-red-600">*</span>
                  </label>
                  <span className="shrink-0 rounded-full bg-[#6B1D4A]/10 text-[#6B1D4A] dark:bg-[#B84B82]/15 dark:text-[#F09BC5] px-2.5 py-0.5 text-[11px] font-bold">
                    {t("formsV2.commercialization.financialHints.pctOfTotal", {
                      pct: calcPercentOfTotal(sectionD.expectedFinancialProvisionFromNIRDC),
                    })}
                  </span>
                </div>
                <div
                  className={`flex items-center rounded-lg border ${
                    fieldErrors.expectedFinancialProvisionFromNIRDC
                      ? "border-red-500 focus-within:border-red-600 focus-within:ring-red-500/20"
                      : "border-slate-300 dark:border-white/20 focus-within:border-[#6B1D4A] focus-within:ring-[#6B1D4A]/20"
                  } bg-white dark:bg-[#111827] px-3 py-2 focus-within:ring-2`}
                >
                  <span className="text-xs font-bold text-slate-400 mr-2.5 select-none">LKR</span>
                  <input
                    type="number"
                    min={0}
                    max={MAX_NIRDC_PROVISION_LKR}
                    step="any"
                    placeholder="0.00"
                    value={sectionD.expectedFinancialProvisionFromNIRDC ?? ""}
                    onChange={(e) => {
                      clearFieldError("expectedFinancialProvisionFromNIRDC");
                      setFormData((prev) => ({
                        ...prev,
                        sectionD_financialProvisionsSummary: {
                          ...prev.sectionD_financialProvisionsSummary,
                          expectedFinancialProvisionFromNIRDC:
                            e.target.value === "" ? "" : Number(e.target.value),
                        },
                      }));
                    }}
                    className="w-full !border-0 !p-0 !ring-0 !outline-none shadow-none bg-transparent text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:!ring-0 focus:!outline-none"
                  />
                </div>
                {fieldErrors.expectedFinancialProvisionFromNIRDC ? (
                  <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                    {fieldErrors.expectedFinancialProvisionFromNIRDC}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    {t("formsV2.commercialization.financialHints.nirdcHint")}
                  </p>
                )}
              </div>

              {/* 3. Other Sources */}
              <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0B1120] p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <label className="block text-sm font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                    {t("formsV2.commercialization.financialHints.otherLabel")}
                  </label>
                  <span className="shrink-0 rounded-full bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300 px-2.5 py-0.5 text-[11px] font-bold">
                    {t("formsV2.commercialization.financialHints.pctOfTotal", {
                      pct: calcPercentOfTotal(sectionD.provisionsFromOtherSources),
                    })}
                  </span>
                </div>
                <div className="flex items-center rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-[#111827] px-3 py-2 focus-within:border-[#6B1D4A] focus-within:ring-2 focus-within:ring-[#6B1D4A]/20">
                  <span className="text-xs font-bold text-slate-400 mr-2.5 select-none">LKR</span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    placeholder="0.00"
                    value={sectionD.provisionsFromOtherSources ?? ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectionD_financialProvisionsSummary: {
                          ...prev.sectionD_financialProvisionsSummary,
                          provisionsFromOtherSources:
                            e.target.value === "" ? "" : Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full !border-0 !p-0 !ring-0 !outline-none shadow-none bg-transparent text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:!ring-0 focus:!outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {t("formsV2.commercialization.financialHints.otherHint")}
                </p>
              </div>

              {/* 4. Applicant Contribution */}
              <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0B1120] p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <label className="block text-sm font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                    {t("formsV2.commercialization.financialHints.applicantLabel")}
                  </label>
                  <span className="shrink-0 rounded-full bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300 px-2.5 py-0.5 text-[11px] font-bold">
                    {t("formsV2.commercialization.financialHints.pctOfTotal", {
                      pct: calcPercentOfTotal(sectionD.applicantInstitutionContribution),
                    })}
                  </span>
                </div>
                <div className="flex items-center rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-[#111827] px-3 py-2 focus-within:border-[#6B1D4A] focus-within:ring-2 focus-within:ring-[#6B1D4A]/20">
                  <span className="text-xs font-bold text-slate-400 mr-2.5 select-none">LKR</span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    placeholder="0.00"
                    value={sectionD.applicantInstitutionContribution ?? ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectionD_financialProvisionsSummary: {
                          ...prev.sectionD_financialProvisionsSummary,
                          applicantInstitutionContribution:
                            e.target.value === "" ? "" : Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full !border-0 !p-0 !ring-0 !outline-none shadow-none bg-transparent text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:!ring-0 focus:!outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {t("formsV2.commercialization.financialHints.applicantHint")}
                </p>
              </div>
            </div>
          </div>

          {/* Section E */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                  {t("formsV2.commercialization.sections.milestonePlan")}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {t("formsV2.commercialization.sections.milestoneSubtitle")}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>
                  {t("formsV2.commercialization.financialHints.totalAllocation", {
                    pct: totalTrancheAllocation,
                  })}
                </span>
              </div>
            </div>

            {/* Allocation Warning / Complete Banner */}
            {Math.abs(totalTrancheAllocation - 100) > 0.01 ? (
              <div
                data-field-error={fieldErrors.trancheAllocation ? "true" : undefined}
                className={`mb-5 rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold ${
                  fieldErrors.trancheAllocation
                    ? "border-red-400 bg-red-50 text-red-700 dark:bg-red-950/30 dark:border-red-700/60 dark:text-red-300"
                    : "border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:border-amber-700/60 dark:text-amber-300"
                }`}
              >
                {fieldErrors.trancheAllocation ||
                  t("formsV2.commercialization.financialHints.allocationIncomplete", {
                    pct: totalTrancheAllocation,
                  })}
              </div>
            ) : (
              <div className="mb-5 rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-700/60 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                {t("formsV2.commercialization.financialHints.allocationComplete")}
              </div>
            )}

            <div className="space-y-4">
              {sectionE.map((tranche, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0B1120] p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center rounded-md bg-[#6B1D4A]/10 text-[#6B1D4A] dark:bg-[#B84B82]/15 dark:text-[#F09BC5] px-2.5 py-1 text-xs font-bold">
                      {t("formsV2.commercialization.financialHints.trancheBadge", { num: idx + 1 })}
                    </span>
                    {sectionE.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            sectionE_milestoneDisbursementPlan:
                              prev.sectionE_milestoneDisbursementPlan.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                      >
                        {t("formsV2.commercialization.fields.removeTranche")}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div data-field-error={fieldErrors[`tranche_${idx}_title`] ? "true" : undefined}>
                      <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                        {t("formsV2.commercialization.financialHints.trancheTitleLabel")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={getMultiLangText(tranche.trancheNumber, activeLang)}
                        onChange={(e) => {
                          clearFieldError(`tranche_${idx}_title`);
                          updateTranche(idx, (cur) => ({
                            ...cur,
                            trancheNumber: setMultiLangValue(
                              cur.trancheNumber,
                              activeLang,
                              e.target.value
                            ),
                          }));
                        }}
                        placeholder={`Tranche ${idx + 1}`}
                        className={fieldErrors[`tranche_${idx}_title`] ? errorInputClass : inputClass}
                      />
                      {fieldErrors[`tranche_${idx}_title`] && (
                        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                          {fieldErrors[`tranche_${idx}_title`]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                        {t("formsV2.commercialization.financialHints.trancheShareLabel")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        placeholder={t(
                          "formsV2.commercialization.financialHints.trancheSharePlaceholder"
                        )}
                        value={tranche.expectedFundPercentage ?? ""}
                        onChange={(e) => {
                          clearFieldError("trancheAllocation");
                          const raw = e.target.value;
                          const pctVal = raw === "" ? "" : Number(raw);
                          const nirdcTotal = Number(sectionD.expectedFinancialProvisionFromNIRDC) || 0;
                          const autoMax =
                            raw !== "" && nirdcTotal > 0
                              ? Math.round((nirdcTotal * Number(raw)) / 100)
                              : tranche.maximumAmount;
                          updateTranche(idx, (cur) => ({
                            ...cur,
                            expectedFundPercentage: pctVal,
                            maximumAmount: raw === "" ? cur.maximumAmount : autoMax,
                          }));
                        }}
                        className={`${inputClass} border-amber-400/80`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                        {t("formsV2.commercialization.financialHints.trancheMaxAmountLabel")}{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        placeholder="0.00"
                        value={tranche.maximumAmount ?? ""}
                        onChange={(e) =>
                          updateTranche(idx, (cur) => ({
                            ...cur,
                            maximumAmount: e.target.value === "" ? "" : Number(e.target.value),
                          }))
                        }
                        className={`${inputClass} border-amber-400/80`}
                      />
                    </div>
                  </div>

                  <div data-field-error={fieldErrors[`tranche_${idx}_kpis`] ? "true" : undefined}>
                    <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                      {t("formsV2.commercialization.financialHints.trancheKpisLabel")}{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={getMultiLangText(tranche.milestonesAndExpectedKPIs, activeLang)}
                      onChange={(e) => {
                        clearFieldError(`tranche_${idx}_kpis`);
                        updateTranche(idx, (cur) => ({
                          ...cur,
                          milestonesAndExpectedKPIs: setMultiLangValue(
                            cur.milestonesAndExpectedKPIs,
                            activeLang,
                            e.target.value
                          ),
                        }));
                      }}
                      placeholder={t(
                        "formsV2.commercialization.financialHints.trancheKpisPlaceholder"
                      )}
                      className={
                        fieldErrors[`tranche_${idx}_kpis`]
                          ? errorInputClass
                          : `${inputClass} border-amber-400/80`
                      }
                    />
                    {fieldErrors[`tranche_${idx}_kpis`] && (
                      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                        {fieldErrors[`tranche_${idx}_kpis`]}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {sectionE.length < 3 && (
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => {
                      if (prev.sectionE_milestoneDisbursementPlan.length >= 3) {
                        return prev;
                      }
                      return {
                        ...prev,
                        sectionE_milestoneDisbursementPlan: [
                          ...prev.sectionE_milestoneDisbursementPlan,
                          {
                            trancheNumber: {
                              en: `Tranche ${prev.sectionE_milestoneDisbursementPlan.length + 1}`,
                              si: `à·€à·à¶»à·’à¶š ${prev.sectionE_milestoneDisbursementPlan.length + 1}`,
                              ta: `à®¤à®µà®£à¯ˆ ${prev.sectionE_milestoneDisbursementPlan.length + 1}`,
                            },
                            expectedFundPercentage: "",
                            maximumAmount: "",
                            milestonesAndExpectedKPIs: emptyMultiLang(),
                          },
                        ],
                      };
                    })
                  }
                  className="w-full py-3 rounded-xl border border-dashed border-[#6B1D4A]/40 dark:border-[#E082B2]/40 text-[#6B1D4A] dark:text-[#F09BC5] text-sm font-bold hover:bg-[#6B1D4A]/5 transition-colors"
                >
                  {t("formsV2.commercialization.financialHints.addAnotherTranche")} ({sectionE.length}/3)
                </button>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "step-declarations-uploads",
      title: t("formsV2.commercialization.steps.step5.title"),
      description: t("formsV2.commercialization.steps.step5.description"),
      validate: (): Record<string, string> => {
        const errors: Record<string, string> = {};
        if (!sectionF.principalInvestigatorDeclaration.isSigned) {
          errors.piIsSigned = t("formsV2.common.validationConfirmSignature");
        }
        if (!hasMultiLangContent(sectionF.principalInvestigatorDeclaration.name)) {
          errors.piDeclName = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.declarationsText.piNameLabel"),
          });
        }
        if (!hasMultiLangContent(sectionF.principalInvestigatorDeclaration.designation)) {
          errors.piDeclDesignation = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.declarationsText.designationLabel"),
          });
        }
        if (!sectionF.headOfInstitutionApproval.isSignedAndSealed) {
          errors.headIsSigned = t("formsV2.common.validationConfirmSignature");
        }
        if (!hasMultiLangContent(sectionF.headOfInstitutionApproval.name)) {
          errors.headDeclName = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.declarationsText.headNameLabel"),
          });
        }
        if (!hasMultiLangContent(sectionF.headOfInstitutionApproval.designation)) {
          errors.headDeclDesignation = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.declarationsText.designationLabel"),
          });
        }
        if (uploadedFiles.length === 0) {
          errors.uploadedFiles = t("formsV2.common.validationRequired", {
            field: t("formsV2.commercialization.uploadCategories.singleUploadTitle"),
          });
        }
        return errors;
      },
      content: (
        <div className="space-y-8">
          {/* Section F: Declarations & Approvals */}
          <div>
            <div className="mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                {t("formsV2.commercialization.sections.declarationsTitle")}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t("formsV2.commercialization.sections.declarationsSubtitle")}
              </p>
            </div>

            <div className="space-y-6">
              {/* Principal Investigator Declaration */}
              <div className="rounded-xl border border-[#6B1D4A]/20 bg-white dark:bg-[#0B1120] p-5 space-y-4">
                <h3 className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                  {t("formsV2.commercialization.sections.piDeclaration")}
                </h3>

                <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3.5 text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">
                  {t("formsV2.commercialization.declarationsText.piQuote")}
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-3.5 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                  <p>{t("formsV2.commercialization.declarationsText.piItem1")}</p>
                  <p>{t("formsV2.commercialization.declarationsText.piItem2")}</p>
                  <p>{t("formsV2.commercialization.declarationsText.piItem3")}</p>
                </div>

                <div data-field-error={fieldErrors.piIsSigned ? "true" : undefined}>
                  <label
                    className={`flex items-center justify-between gap-4 rounded-lg border px-3.5 py-2.5 cursor-pointer transition-colors ${
                      fieldErrors.piIsSigned
                        ? "border-red-500 bg-red-50/40 dark:bg-red-900/10"
                        : "border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 pr-2">
                      {t("formsV2.commercialization.declarationsText.piCheckbox")}{" "}
                      <span className="text-red-600">*</span>
                    </span>
                    <SwitchToggle
                      checked={sectionF.principalInvestigatorDeclaration.isSigned}
                      onChange={(nextChecked) => {
                        clearFieldError("piIsSigned");
                        setFormData((prev) => ({
                          ...prev,
                          sectionF_declarationsAndSignatures: {
                            ...prev.sectionF_declarationsAndSignatures,
                            principalInvestigatorDeclaration: {
                              ...prev.sectionF_declarationsAndSignatures
                                .principalInvestigatorDeclaration,
                              isSigned: nextChecked,
                            },
                          },
                        }));
                      }}
                    />
                  </label>
                  {fieldErrors.piIsSigned && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1">
                      {fieldErrors.piIsSigned}
                    </p>
                  )}
                </div>

                <div data-field-error={fieldErrors.piDeclName ? "true" : undefined}>
                  <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                    {t("formsV2.commercialization.declarationsText.piNameLabel")}
                  </label>
                  <input
                    type="text"
                    placeholder={t("formsV2.commercialization.declarationsText.piNameLabel")}
                    value={getMultiLangText(
                      sectionF.principalInvestigatorDeclaration.name,
                      activeLang
                    )}
                    onChange={(e) => {
                      clearFieldError("piDeclName");
                      setFormData((prev) => ({
                        ...prev,
                        sectionF_declarationsAndSignatures: {
                          ...prev.sectionF_declarationsAndSignatures,
                          principalInvestigatorDeclaration: {
                            ...prev.sectionF_declarationsAndSignatures
                              .principalInvestigatorDeclaration,
                            name: setMultiLangValue(
                              prev.sectionF_declarationsAndSignatures
                                .principalInvestigatorDeclaration.name,
                              activeLang,
                              e.target.value
                            ),
                          },
                        },
                      }));
                    }}
                    className={fieldErrors.piDeclName ? errorInputClass : inputClass}
                  />
                  {fieldErrors.piDeclName && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                      {fieldErrors.piDeclName}
                    </p>
                  )}
                </div>

                <div data-field-error={fieldErrors.piDeclDesignation ? "true" : undefined}>
                  <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                    {t("formsV2.commercialization.declarationsText.designationLabel")}
                  </label>
                  <input
                    type="text"
                    placeholder={t("formsV2.commercialization.declarationsText.designationLabel")}
                    value={getMultiLangText(
                      sectionF.principalInvestigatorDeclaration.designation,
                      activeLang
                    )}
                    onChange={(e) => {
                      clearFieldError("piDeclDesignation");
                      setFormData((prev) => ({
                        ...prev,
                        sectionF_declarationsAndSignatures: {
                          ...prev.sectionF_declarationsAndSignatures,
                          principalInvestigatorDeclaration: {
                            ...prev.sectionF_declarationsAndSignatures
                              .principalInvestigatorDeclaration,
                            designation: setMultiLangValue(
                              prev.sectionF_declarationsAndSignatures
                                .principalInvestigatorDeclaration.designation,
                              activeLang,
                              e.target.value
                            ),
                          },
                        },
                      }));
                    }}
                    className={fieldErrors.piDeclDesignation ? errorInputClass : inputClass}
                  />
                  {fieldErrors.piDeclDesignation && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                      {fieldErrors.piDeclDesignation}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                    {t("formsV2.commercialization.declarationsText.dateSignedLabel")}
                  </label>
                  <input
                    type="date"
                    value={sectionF.principalInvestigatorDeclaration.dateSigned || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectionF_declarationsAndSignatures: {
                          ...prev.sectionF_declarationsAndSignatures,
                          principalInvestigatorDeclaration: {
                            ...prev.sectionF_declarationsAndSignatures
                              .principalInvestigatorDeclaration,
                            dateSigned: e.target.value,
                          },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Head of Institution Approval */}
              <div className="rounded-xl border border-[#6B1D4A]/20 bg-white dark:bg-[#0B1120] p-5 space-y-4">
                <h3 className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                  {t("formsV2.commercialization.sections.headApproval")}
                </h3>

                <div data-field-error={fieldErrors.headIsSigned ? "true" : undefined}>
                  <label
                    className={`flex items-center justify-between gap-4 rounded-lg border px-3.5 py-2.5 cursor-pointer transition-colors ${
                      fieldErrors.headIsSigned
                        ? "border-red-500 bg-red-50/40 dark:bg-red-900/10"
                        : "border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 pr-2">
                      {t("formsV2.commercialization.declarationsText.headCheckbox")}{" "}
                      <span className="text-red-600">*</span>
                    </span>
                    <SwitchToggle
                      checked={sectionF.headOfInstitutionApproval.isSignedAndSealed}
                      onChange={(nextChecked) => {
                        clearFieldError("headIsSigned");
                        setFormData((prev) => ({
                          ...prev,
                          sectionF_declarationsAndSignatures: {
                            ...prev.sectionF_declarationsAndSignatures,
                            headOfInstitutionApproval: {
                              ...prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval,
                              isSignedAndSealed: nextChecked,
                            },
                          },
                        }));
                      }}
                    />
                  </label>
                  {fieldErrors.headIsSigned && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1">
                      {fieldErrors.headIsSigned}
                    </p>
                  )}
                </div>

                <div data-field-error={fieldErrors.headDeclName ? "true" : undefined}>
                  <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                    {t("formsV2.commercialization.declarationsText.headNameLabel")}
                  </label>
                  <input
                    type="text"
                    placeholder={t("formsV2.commercialization.declarationsText.headNameLabel")}
                    value={getMultiLangText(sectionF.headOfInstitutionApproval.name, activeLang)}
                    onChange={(e) => {
                      clearFieldError("headDeclName");
                      setFormData((prev) => ({
                        ...prev,
                        sectionF_declarationsAndSignatures: {
                          ...prev.sectionF_declarationsAndSignatures,
                          headOfInstitutionApproval: {
                            ...prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval,
                            name: setMultiLangValue(
                              prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval
                                .name,
                              activeLang,
                              e.target.value
                            ),
                          },
                        },
                      }));
                    }}
                    className={fieldErrors.headDeclName ? errorInputClass : inputClass}
                  />
                  {fieldErrors.headDeclName && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                      {fieldErrors.headDeclName}
                    </p>
                  )}
                </div>

                <div data-field-error={fieldErrors.headDeclDesignation ? "true" : undefined}>
                  <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                    {t("formsV2.commercialization.declarationsText.designationLabel")}
                  </label>
                  <input
                    type="text"
                    placeholder={t("formsV2.commercialization.declarationsText.designationLabel")}
                    value={getMultiLangText(
                      sectionF.headOfInstitutionApproval.designation,
                      activeLang
                    )}
                    onChange={(e) => {
                      clearFieldError("headDeclDesignation");
                      setFormData((prev) => ({
                        ...prev,
                        sectionF_declarationsAndSignatures: {
                          ...prev.sectionF_declarationsAndSignatures,
                          headOfInstitutionApproval: {
                            ...prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval,
                            designation: setMultiLangValue(
                              prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval
                                .designation,
                              activeLang,
                              e.target.value
                            ),
                          },
                        },
                      }));
                    }}
                    className={fieldErrors.headDeclDesignation ? errorInputClass : inputClass}
                  />
                  {fieldErrors.headDeclDesignation && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                      {fieldErrors.headDeclDesignation}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] mb-1.5">
                    {t("formsV2.commercialization.declarationsText.dateApprovedLabel")}
                  </label>
                  <input
                    type="date"
                    value={sectionF.headOfInstitutionApproval.dateSigned || ""}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectionF_declarationsAndSignatures: {
                          ...prev.sectionF_declarationsAndSignatures,
                          headOfInstitutionApproval: {
                            ...prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval,
                            dateSigned: e.target.value,
                          },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Supporting Documents & Attachments (Single Multi-File PDF / ZIP Upload) */}
          <div>
            <div className="mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                {t("formsV2.commercialization.sections.supportingDocs")}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t("formsV2.commercialization.uploadCategories.singleUploadDesc")}
              </p>
            </div>

            <div
              data-field-error={fieldErrors.uploadedFiles ? "true" : undefined}
              className={`rounded-xl border border-dashed ${
                fieldErrors.uploadedFiles
                  ? "border-red-500 dark:border-red-500"
                  : "border-slate-300 dark:border-white/25"
              } bg-white dark:bg-[#0B1120] p-6 sm:p-8 space-y-5`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                    {t("formsV2.commercialization.uploadCategories.singleUploadTitle")}{" "}
                    <span className="text-red-600">*</span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    .pdf / .zip â€” Max 50MB per file
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center px-4 py-2 rounded-lg bg-[#6B1D4A] hover:bg-[#4C1333] text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors">
                    {t("formsV2.commercialization.uploadCategories.chooseFiles")}
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.zip,application/pdf,application/zip,application/x-zip-compressed"
                      onChange={(e) => {
                        handleFileSelection(e.target.files);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                  {uploadedFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setUploadedFiles([])}
                      className="text-xs sm:text-sm font-semibold text-red-600 dark:text-red-400 hover:underline"
                    >
                      {t("formsV2.commercialization.uploadCategories.clear")}
                    </button>
                  )}
                </div>
              </div>

              {uploadedFiles.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t("formsV2.commercialization.uploadCategories.noFileChosen")}
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-white/10 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
                  {uploadedFiles.map((file, idx) => (
                    <li
                      key={`${file.name}-${file.size}-${idx}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                    >
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium truncate">
                        {file.name}{" "}
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setUploadedFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline shrink-0"
                      >
                        {t("formsV2.common.remove")}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {fieldErrors.uploadedFiles && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1.5">
                  {fieldErrors.uploadedFiles}
                </p>
              )}
            </div>
          </div>
        </div>
      ),
    },
  ];

  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;
  const activeStep = steps[currentStep];
  const nextStepTitle = !isLastStep ? steps[currentStep + 1].title : "";

  const handleNext = () => {
    const errors = activeStep.validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      scrollToFirstError();
      return;
    }
    setFieldErrors({});
    const nextIdx = currentStep + 1;
    setMaxUnlockedStep((prev) => Math.max(prev, nextIdx));
    setCurrentStep(nextIdx);
    scrollToTop();
  };

  const handlePrevious = () => {
    if (isFirstStep) return;
    setFieldErrors({});
    setCurrentStep((prev) => prev - 1);
    scrollToTop();
  };

  const handleStepSelect = (idx: number) => {
    if (!isReadGuidelines || idx === currentStep || idx > maxUnlockedStep) return;
    if (idx > currentStep) {
      for (let i = currentStep; i < idx; i++) {
        const errs = steps[i].validate();
        if (Object.keys(errs).length > 0) {
          setFieldErrors(errs);
          setCurrentStep(i);
          scrollToFirstError();
          return;
        }
      }
    }
    setFieldErrors({});
    setCurrentStep(idx);
    scrollToTop();
  };

  const handleExplicitSubmit = async () => {
    if (!isReadGuidelines || !isLastStep || isSubmitting) return;
    const errors = activeStep.validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      scrollToFirstError();
      return;
    }
    setFieldErrors({});
    await handleSubmit();
  };

  if (submittedAppId) {
    return (
      <div className="min-h-[80vh] bg-[#FAFAFA] dark:bg-[#0B1120] pt-28 pb-16">
        <div className="max-w-screen-xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-8 sm:p-10 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-2">
              {t("formsV2.common.submissionComplete")}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
              {t("formsV2.commercialization.pageTitle")}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-6">
              {t("formsV2.common.submissionSuccessMessage")}
            </p>

            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-4 mb-8">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block mb-1">
                {t("formsV2.common.referenceIdLabel")}
              </span>
              <span className="text-xl font-bold font-mono text-emerald-900 dark:text-emerald-200">
                {submittedAppId}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/view-my-proposals"
                className="px-5 py-2.5 rounded-lg bg-[#6B1D4A] hover:bg-[#4C1333] text-white text-sm font-semibold transition-colors"
              >
                {t("formsV2.common.viewMyApplications")}
              </Link>
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold transition-colors"
              >
                {t("formsV2.common.submitAnother")}
              </button>
              <Link
                to="/applications"
                className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold transition-colors"
              >
                {t("formsV2.common.backToPortal")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B1120] pt-28 pb-16">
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

      <div className="max-w-screen-xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Back Link */}
        <div>
          <Link
            to="/applications"
            className="text-xs font-semibold text-[#6B1D4A] dark:text-[#F09BC5] hover:underline"
          >
            {t("formsV2.common.backToPortal")}
          </Link>
        </div>

        {/* Header + 5-Step Progress Card */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              {t("formsV2.commercialization.pageTitle")}
            </h1>
            <div className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap self-start sm:self-auto">
              {t("formsV2.commercialization.stepCounter", {
                current: currentStep + 1,
                total: steps.length,
              })}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-white/10 my-6" />

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-stretch">
            {steps.map((step, idx) => {
              const isActive = idx === currentStep && isReadGuidelines;
              const isCompleted =
                isReadGuidelines && (idx < currentStep || idx < maxUnlockedStep);
              const isLocked = !isReadGuidelines || idx > maxUnlockedStep;

              return (
                <li key={step.id} className="flex">
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleStepSelect(idx)}
                    className={`w-full h-full text-left rounded-xl border p-3.5 transition-all flex items-start gap-3 ${
                      isActive
                        ? "border-[#6B1D4A] bg-white dark:bg-[#0F172A] ring-1 ring-[#6B1D4A]/20 shadow-sm"
                        : isCompleted
                        ? "border-emerald-500/60 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50/70"
                        : "border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`shrink-0 mt-0.5 h-6 w-6 rounded-full text-xs font-bold flex items-center justify-center ${
                        isActive
                          ? "bg-[#6B1D4A] text-white"
                          : isCompleted
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {isCompleted ? "âœ“" : idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-xs sm:text-sm font-bold leading-snug ${
                          isActive
                            ? "text-slate-900 dark:text-white"
                            : isCompleted
                            ? "text-emerald-800 dark:text-emerald-300"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p
                        className={`text-[11px] leading-snug mt-0.5 ${
                          isActive
                            ? "text-slate-600 dark:text-slate-300"
                            : isCompleted
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Application Guidelines Gate Card */}
        <div className="rounded-xl border border-[#6B1D4A]/20 bg-[#FAF5F8] dark:bg-[#0F172A] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                {t("formsV2.commercialization.guidelines.title")}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                {t("formsV2.commercialization.guidelines.subtitle")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={GUIDELINES_PDF_URL}
                download={GUIDELINES_PDF_FILENAME}
                className="px-4 py-2 rounded-lg bg-[#6B1D4A] hover:bg-[#4C1333] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                {t("formsV2.commercialization.guidelines.downloadPdf")}
              </a>
              <a
                href={GUIDELINES_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg border border-[#6B1D4A]/35 bg-white dark:bg-[#0B1120] text-[#6B1D4A] dark:text-[#F09BC5] hover:bg-[#6B1D4A]/5 text-xs sm:text-sm font-bold transition-colors"
              >
                {t("formsV2.commercialization.guidelines.openInTab")}
              </a>
            </div>
          </div>

          <div className="border-t border-[#6B1D4A]/15 my-4" />

          <label className="inline-flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isReadGuidelines}
              disabled={guidelinesLoading || guidelinesUpdating}
              onChange={(e) => handleToggleGuidelines(e.target.checked)}
              className="h-4 w-4 rounded border-[#6B1D4A] text-[#6B1D4A] focus:ring-[#6B1D4A] disabled:opacity-60"
            />
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              {t("formsV2.commercialization.guidelines.confirmCheckbox")}
            </span>
          </label>

          {guidelinesError && (
            <p className="mt-2.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {guidelinesError}
            </p>
          )}
        </div>

        {/* Checking / Locked Gate vs Unlocked 5-Step Form */}
        {guidelinesLoading ? (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-8 text-center text-sm font-medium text-slate-600 dark:text-slate-300 shadow-sm">
            {t("formsV2.commercialization.guidelines.checkingStatus")}
          </div>
        ) : !isReadGuidelines ? (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-8 sm:p-10 text-center shadow-sm">
            <h3 className="text-lg font-bold text-[#6B1D4A] dark:text-[#F09BC5] mb-2">
              {t("formsV2.commercialization.guidelines.lockedTitle")}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
              {t("formsV2.commercialization.guidelines.lockedMessage")}
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => e.preventDefault()} noValidate>
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 shadow-sm">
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

              <div>{activeStep.content}</div>

              {/* Step Card Inline Navigation Footer */}
              <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div>
                  {!isFirstStep && (
                    <button
                      key="comm-wizard-prev-btn"
                      type="button"
                      onClick={handlePrevious}
                      disabled={isSubmitting}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-semibold transition-colors disabled:opacity-50"
                    >
                      {t("formsV2.common.previous")}
                    </button>
                  )}
                </div>

                <div>
                  {!isLastStep ? (
                    <button
                      key="comm-wizard-next-btn"
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNext();
                      }}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#6B1D4A] hover:bg-[#4C1333] text-white text-sm font-bold transition-colors"
                    >
                      {t("formsV2.commercialization.nextStepNamed", { name: nextStepTitle })}
                    </button>
                  ) : (
                    <button
                      key="comm-wizard-submit-btn"
                      type="button"
                      onClick={handleExplicitSubmit}
                      disabled={isSubmitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-2.5 rounded-lg bg-[#6B1D4A] hover:bg-[#4C1333] text-white text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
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
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CommercializationApplicationV2Page;
