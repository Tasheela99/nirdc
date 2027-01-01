import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ApplicationV2Api, {
  CurrencyCode,
  ProblemSolvingCommunicationHistoryItem,
  ProblemSolvingIntervention,
  ProblemSolvingIpStatus,
  ProblemSolvingNatureOfChallenge,
  ProblemSolvingOrganizationType,
  ProblemSolvingRegulatoryAuthority,
  ProblemSolvingSectorIndustry,
  ProblemSolvingTrl,
  ProblemSolvingV2Payload,
} from "../../../../../api/ApplicationV2Api";
import {
  DateField,
  emptyMultiLang,
  FormSectionCard,
  hasMultiLangContent,
  MultiLangField,
  MultiSelectCheckboxGroup,
  NumberField,
  PlainTextField,
  SelectField,
  StepWizardShell,
  SwitchToggleRow,
  WizardStepConfig,
} from "../../../../../components/forms/V2FormComponents";

const CHECKLIST_KEYS = [
  "businessRegistrationOrId",
  "applicationsOrFilesSubmitted",
  "productTechExecutiveSummary",
  "financialBudgetSummary",
  "testReportsCertificatesProvisionalLetters",
] as const;

const createInitialPayload = (): ProblemSolvingV2Payload => ({
  applicantDetails: {
    organizationName: emptyMultiLang(),
    organizationType: "",
    contactPersonName: emptyMultiLang(),
    designationOrDepartment: emptyMultiLang(),
    officialAddress: emptyMultiLang(),
    email: "",
    phone: "",
    businessRegistrationNumber: "",
  },
  projectOverview: {
    projectName: emptyMultiLang(),
    targetSectorIndustry: "",
    otherSectorIndustryDetails: emptyMultiLang(),
    currentTrl: "",
    ipStatus: "",
  },
  bottleneckDetails: {
    regulatoryAuthorities: [],
    otherAuthorityDetails: emptyMultiLang(),
    natureOfChallenges: [],
    otherChallengeDetails: emptyMultiLang(),
    detailedDescription: emptyMultiLang(),
    communicationHistory: [
      {
        dateOfSubmission: "",
        referenceNumber: "",
        authorityOrDivision: "",
        currentStatusOrResponse: "",
      },
    ],
  },
  socioEconomicImpact: {
    expectedCommercializationDate: "",
    expectedImportSubstitutionValue: "",
    expectedImportSubstitutionCurrency: "LKR",
    exportPotentialAndTargetMarkets: emptyMultiLang(),
    nationalStrategicImportance: emptyMultiLang(),
    directImpactOfDelay: emptyMultiLang(),
  },
  requestedIntervention: {
    interventions: [],
    otherInterventionDetails: emptyMultiLang(),
  },
  checklist: {
    businessRegistrationOrId: { isProvided: false },
    applicationsOrFilesSubmitted: { isProvided: false },
    productTechExecutiveSummary: { isProvided: false },
    financialBudgetSummary: { isProvided: false },
    testReportsCertificatesProvisionalLetters: { isProvided: false },
  },
  declaration: {
    agreedToTerms: false,
    authorizedSignatoryName: emptyMultiLang(),
    authorizedSignatoryDesignation: emptyMultiLang(),
    signatureDate: "",
  },
});

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

const isAllowedPdfOrZip = (file: File) => {
  const name = file.name.toLowerCase();
  return (
    name.endsWith(".pdf") ||
    name.endsWith(".zip") ||
    file.type === "application/pdf" ||
    file.type === "application/zip" ||
    file.type === "application/x-zip-compressed"
  );
};

const ProblemSolvingApplicationPage: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<ProblemSolvingV2Payload>(createInitialPayload);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const {
    applicantDetails,
    projectOverview,
    bottleneckDetails,
    socioEconomicImpact,
    requestedIntervention,
    checklist,
    declaration,
  } = formData;

  const currencyOptions = [
    { value: "LKR", label: t("formsV2.common.currencyLKR") },
    { value: "USD", label: t("formsV2.common.currencyUSD") },
  ];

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
      setFieldErrors((prev) => ({
        ...prev,
        uploadedFiles: messages.join(" | "),
      }));
    } else {
      clearFieldError("uploadedFiles");
    }

    if (validFiles.length > 0) {
      setUploadedFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const handleReset = () => {
    setFormData(createInitialPayload());
    setUploadedFiles([]);
    setServerError(null);
    setSubmittedAppId(null);
    setFieldErrors({});
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const response = await ApplicationV2Api.submitProblemSolvingApplication(formData, {
        uploadedFiles,
      });
      setSubmittedAppId(response.data?.applicationId || "PSOL-SUBMITTED");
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

  const addHistoryItem = () => {
    setFormData((prev) => ({
      ...prev,
      bottleneckDetails: {
        ...prev.bottleneckDetails,
        communicationHistory: [
          ...prev.bottleneckDetails.communicationHistory,
          {
            dateOfSubmission: "",
            referenceNumber: "",
            authorityOrDivision: "",
            currentStatusOrResponse: "",
          },
        ],
      },
    }));
  };

  const updateHistoryItem = (
    index: number,
    field: keyof ProblemSolvingCommunicationHistoryItem,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      bottleneckDetails: {
        ...prev.bottleneckDetails,
        communicationHistory: prev.bottleneckDetails.communicationHistory.map((item, idx) =>
          idx === index ? { ...item, [field]: value } : item
        ),
      },
    }));
  };

  const removeHistoryItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      bottleneckDetails: {
        ...prev.bottleneckDetails,
        communicationHistory: prev.bottleneckDetails.communicationHistory.filter(
          (_, idx) => idx !== index
        ),
      },
    }));
  };

  const steps: WizardStepConfig[] = [
    {
      id: "step-applicant-details",
      title: t("formsV2.problemSolving.steps.step1.title"),
      description: t("formsV2.problemSolving.steps.step1.description"),
      validate: () => {
        const errors: Record<string, string> = {};
        if (!hasMultiLangContent(applicantDetails.organizationName)) {
          errors.organizationName = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.organizationName"),
          });
        }
        if (!applicantDetails.organizationType) {
          errors.organizationType = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.organizationType"),
          });
        }
        if (!hasMultiLangContent(applicantDetails.contactPersonName)) {
          errors.contactPersonName = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.contactPersonName"),
          });
        }
        if (!hasMultiLangContent(applicantDetails.designationOrDepartment)) {
          errors.designationOrDepartment = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.designationOrDepartment"),
          });
        }
        if (!hasMultiLangContent(applicantDetails.officialAddress)) {
          errors.officialAddress = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.officialAddress"),
          });
        }
        if (!applicantDetails.email?.trim()) {
          errors.email = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.email"),
          });
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicantDetails.email.trim())) {
          errors.email = t("formsV2.common.validationEmail", {
            field: t("formsV2.problemSolving.fields.email"),
          });
        }
        if (!applicantDetails.phone?.trim()) {
          errors.phone = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.phone"),
          });
        }
        setFieldErrors(errors);
        return Object.values(errors);
      },
      content: (
        <>
          <div className="rounded-xl border border-[#6B1D4A]/20 dark:border-[#E082B2]/20 bg-gradient-to-br from-[#6B1D4A]/5 to-[#B84B82]/5 p-5 space-y-3 mb-6">
            <h3 className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
              {t("formsV2.problemSolving.instructions.title")}
            </h3>
            <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-2 list-none">
              <li>{t("formsV2.problemSolving.instructions.item1")}</li>
              <li>{t("formsV2.problemSolving.instructions.item2")}</li>
            </ul>
          </div>

          <FormSectionCard title={t("formsV2.problemSolving.sections.applicantDetails")}>
            <MultiLangField
              label={t("formsV2.problemSolving.fields.organizationName")}
              value={applicantDetails.organizationName}
              error={fieldErrors.organizationName}
              onChange={(val) => {
                clearFieldError("organizationName");
                setFormData((prev) => ({
                  ...prev,
                  applicantDetails: { ...prev.applicantDetails, organizationName: val },
                }));
              }}
              required
            />

            <SelectField
              label={t("formsV2.problemSolving.fields.organizationType")}
              value={applicantDetails.organizationType}
              placeholder={t("formsV2.common.selectOption")}
              error={fieldErrors.organizationType}
              onChange={(val) => {
                clearFieldError("organizationType");
                setFormData((prev) => ({
                  ...prev,
                  applicantDetails: {
                    ...prev.applicantDetails,
                    organizationType: val as ProblemSolvingOrganizationType | "",
                  },
                }));
              }}
              options={(
                [
                  "UNIVERSITY_HIGHER_EDUCATION",
                  "GOVERNMENT_RESEARCH_INSTITUTION",
                  "PRIVATE_SECTOR_COMPANY",
                  "PARTNERSHIP_PPP",
                  "INDIVIDUAL_INNOVATOR_STARTUP",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.problemSolving.enums.organizationType.${code}`),
              }))}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.problemSolving.fields.contactPersonName")}
                value={applicantDetails.contactPersonName}
                error={fieldErrors.contactPersonName}
                onChange={(val) => {
                  clearFieldError("contactPersonName");
                  setFormData((prev) => ({
                    ...prev,
                    applicantDetails: { ...prev.applicantDetails, contactPersonName: val },
                  }));
                }}
                required
              />
              <MultiLangField
                label={t("formsV2.problemSolving.fields.designationOrDepartment")}
                value={applicantDetails.designationOrDepartment}
                error={fieldErrors.designationOrDepartment}
                onChange={(val) => {
                  clearFieldError("designationOrDepartment");
                  setFormData((prev) => ({
                    ...prev,
                    applicantDetails: {
                      ...prev.applicantDetails,
                      designationOrDepartment: val,
                    },
                  }));
                }}
                required
              />
            </div>

            <MultiLangField
              label={t("formsV2.problemSolving.fields.officialAddress")}
              value={applicantDetails.officialAddress}
              error={fieldErrors.officialAddress}
              onChange={(val) => {
                clearFieldError("officialAddress");
                setFormData((prev) => ({
                  ...prev,
                  applicantDetails: { ...prev.applicantDetails, officialAddress: val },
                }));
              }}
              multiline
              rows={2}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <PlainTextField
                label={t("formsV2.problemSolving.fields.email")}
                value={applicantDetails.email || ""}
                error={fieldErrors.email}
                onChange={(val) => {
                  clearFieldError("email");
                  setFormData((prev) => ({
                    ...prev,
                    applicantDetails: { ...prev.applicantDetails, email: val },
                  }));
                }}
                required
              />
              <PlainTextField
                label={t("formsV2.problemSolving.fields.phone")}
                value={applicantDetails.phone || ""}
                error={fieldErrors.phone}
                onChange={(val) => {
                  clearFieldError("phone");
                  setFormData((prev) => ({
                    ...prev,
                    applicantDetails: { ...prev.applicantDetails, phone: val },
                  }));
                }}
                required
              />
            </div>

            <PlainTextField
              label={t("formsV2.problemSolving.fields.businessRegistrationNumber")}
              value={applicantDetails.businessRegistrationNumber || ""}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  applicantDetails: { ...prev.applicantDetails, businessRegistrationNumber: val },
                }))
              }
            />
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-project-overview",
      title: t("formsV2.problemSolving.steps.step2.title"),
      description: t("formsV2.problemSolving.steps.step2.description"),
      validate: () => {
        const errors: Record<string, string> = {};
        if (!hasMultiLangContent(projectOverview.projectName)) {
          errors.projectName = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.projectName"),
          });
        }
        if (!projectOverview.targetSectorIndustry) {
          errors.targetSectorIndustry = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.targetSectorIndustry"),
          });
        }
        if (
          projectOverview.targetSectorIndustry === "OTHER" &&
          !hasMultiLangContent(projectOverview.otherSectorIndustryDetails)
        ) {
          errors.otherSectorIndustryDetails = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.otherSectorIndustryDetails"),
          });
        }
        if (!projectOverview.currentTrl) {
          errors.currentTrl = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.currentTrl"),
          });
        }
        if (!projectOverview.ipStatus) {
          errors.ipStatus = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.ipStatus"),
          });
        }
        setFieldErrors(errors);
        return Object.values(errors);
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.problemSolving.sections.projectOverview")}>
            <MultiLangField
              label={t("formsV2.problemSolving.fields.projectName")}
              value={projectOverview.projectName}
              error={fieldErrors.projectName}
              onChange={(val) => {
                clearFieldError("projectName");
                setFormData((prev) => ({
                  ...prev,
                  projectOverview: { ...prev.projectOverview, projectName: val },
                }));
              }}
              required
            />

            <SelectField
              label={t("formsV2.problemSolving.fields.targetSectorIndustry")}
              value={projectOverview.targetSectorIndustry}
              placeholder={t("formsV2.common.selectOption")}
              error={fieldErrors.targetSectorIndustry}
              onChange={(val) => {
                clearFieldError("targetSectorIndustry");
                setFormData((prev) => ({
                  ...prev,
                  projectOverview: {
                    ...prev.projectOverview,
                    targetSectorIndustry: val as ProblemSolvingSectorIndustry | "",
                  },
                }));
              }}
              options={(
                [
                  "MEDICAL_DEVICES_HEALTHCARE_PHARMA",
                  "AGRI_BIOTECH_FOOD_TECH",
                  "INDUSTRIAL_MATERIALS_CHEMICAL_EXTRACTION",
                  "CLEAN_ENERGY_ENVIRONMENTAL_TECH",
                  "ELECTRONICS_ADVANCED_PRODUCTS",
                  "OTHER",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.problemSolving.enums.targetSectorIndustry.${code}`),
              }))}
              required
            />

            {projectOverview.targetSectorIndustry === "OTHER" && (
              <MultiLangField
                label={t("formsV2.problemSolving.fields.otherSectorIndustryDetails")}
                value={projectOverview.otherSectorIndustryDetails || emptyMultiLang()}
                error={fieldErrors.otherSectorIndustryDetails}
                onChange={(val) => {
                  clearFieldError("otherSectorIndustryDetails");
                  setFormData((prev) => ({
                    ...prev,
                    projectOverview: {
                      ...prev.projectOverview,
                      otherSectorIndustryDetails: val,
                    },
                  }));
                }}
                required
              />
            )}

            <SelectField
              label={t("formsV2.problemSolving.fields.currentTrl")}
              value={projectOverview.currentTrl}
              placeholder={t("formsV2.common.selectOption")}
              error={fieldErrors.currentTrl}
              onChange={(val) => {
                clearFieldError("currentTrl");
                setFormData((prev) => ({
                  ...prev,
                  projectOverview: {
                    ...prev.projectOverview,
                    currentTrl: val as ProblemSolvingTrl | "",
                  },
                }));
              }}
              options={(
                [
                  "TRL_4_PROTOTYPE_VALIDATED_IN_LAB",
                  "TRL_5_SYSTEM_PROTOTYPE_VALIDATED_IN_RELEVANT_ENV",
                  "TRL_6_PROTOTYPE_DEMONSTRATED_IN_OPERATIONAL_ENV",
                  "TRL_7_FULL_SCALE_PRE_COMMERCIAL_PILOT",
                  "TRL_8_9_READY_FOR_COMMERCIAL_ENTRY_SCALE_UP",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.problemSolving.enums.currentTrl.${code}`),
              }))}
              required
            />

            <SelectField
              label={t("formsV2.problemSolving.fields.ipStatus")}
              value={projectOverview.ipStatus}
              placeholder={t("formsV2.common.selectOption")}
              error={fieldErrors.ipStatus}
              onChange={(val) => {
                clearFieldError("ipStatus");
                setFormData((prev) => ({
                  ...prev,
                  projectOverview: {
                    ...prev.projectOverview,
                    ipStatus: val as ProblemSolvingIpStatus | "",
                  },
                }));
              }}
              options={(
                [
                  "PATENT_GRANTED",
                  "PATENT_PENDING_FILED",
                  "PROPRIETARY_KNOW_HOW",
                  "NONE",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.problemSolving.enums.ipStatus.${code}`),
              }))}
              required
            />
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-bottleneck-details",
      title: t("formsV2.problemSolving.steps.step3.title"),
      description: t("formsV2.problemSolving.steps.step3.description"),
      validate: () => {
        const errors: Record<string, string> = {};
        if (bottleneckDetails.regulatoryAuthorities.length === 0) {
          errors.regulatoryAuthorities = t("formsV2.common.validationSelectAtLeastOne", {
            field: t("formsV2.problemSolving.fields.regulatoryAuthorities"),
          });
        }
        if (
          bottleneckDetails.regulatoryAuthorities.includes("OTHER") &&
          !hasMultiLangContent(bottleneckDetails.otherAuthorityDetails)
        ) {
          errors.otherAuthorityDetails = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.otherAuthorityDetails"),
          });
        }
        if (bottleneckDetails.natureOfChallenges.length === 0) {
          errors.natureOfChallenges = t("formsV2.common.validationSelectAtLeastOne", {
            field: t("formsV2.problemSolving.fields.natureOfChallenges"),
          });
        }
        if (
          bottleneckDetails.natureOfChallenges.includes("OTHER") &&
          !hasMultiLangContent(bottleneckDetails.otherChallengeDetails)
        ) {
          errors.otherChallengeDetails = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.otherChallengeDetails"),
          });
        }
        if (!hasMultiLangContent(bottleneckDetails.detailedDescription)) {
          errors.detailedDescription = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.detailedDescription"),
          });
        }
        setFieldErrors(errors);
        return Object.values(errors);
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.problemSolving.sections.bottlenecks")}>
            <MultiSelectCheckboxGroup
              label={t("formsV2.problemSolving.fields.regulatoryAuthorities")}
              selectedValues={bottleneckDetails.regulatoryAuthorities}
              variant="switch"
              columns={1}
              error={fieldErrors.regulatoryAuthorities}
              onChange={(next) => {
                clearFieldError("regulatoryAuthorities");
                setFormData((prev) => ({
                  ...prev,
                  bottleneckDetails: {
                    ...prev.bottleneckDetails,
                    regulatoryAuthorities: next as ProblemSolvingRegulatoryAuthority[],
                  },
                }));
              }}
              options={(
                [
                  "NMRA",
                  "AYURVEDA",
                  "CEA",
                  "SLSI",
                  "MOH",
                  "CUSTOMS_IMPORT_EXPORT",
                  "IDB",
                  "BOI",
                  "UDA",
                  "OTHER",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.problemSolving.enums.regulatoryAuthorities.${code}`),
              }))}
              required
            />

            {bottleneckDetails.regulatoryAuthorities.includes("OTHER") && (
              <MultiLangField
                label={t("formsV2.problemSolving.fields.otherAuthorityDetails")}
                value={bottleneckDetails.otherAuthorityDetails || emptyMultiLang()}
                error={fieldErrors.otherAuthorityDetails}
                onChange={(val) => {
                  clearFieldError("otherAuthorityDetails");
                  setFormData((prev) => ({
                    ...prev,
                    bottleneckDetails: {
                      ...prev.bottleneckDetails,
                      otherAuthorityDetails: val,
                    },
                  }));
                }}
                required
              />
            )}

            <MultiSelectCheckboxGroup
              label={t("formsV2.problemSolving.fields.natureOfChallenges")}
              selectedValues={bottleneckDetails.natureOfChallenges}
              variant="switch"
              columns={1}
              error={fieldErrors.natureOfChallenges}
              onChange={(next) => {
                clearFieldError("natureOfChallenges");
                setFormData((prev) => ({
                  ...prev,
                  bottleneckDetails: {
                    ...prev.bottleneckDetails,
                    natureOfChallenges: next as ProblemSolvingNatureOfChallenge[],
                  },
                }));
              }}
              options={(
                [
                  "PRODUCT_REGISTRATION_CLINICAL_TRIAL",
                  "LACK_OF_TESTING_STANDARDS_ISO",
                  "IMPORT_CLEARANCE_REAGENTS",
                  "FACTORY_PILOT_OPERATIONAL_LICENSES",
                  "INTER_AGENCY_POLICY_INCONSISTENCIES",
                  "OTHER",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.problemSolving.enums.natureOfChallenges.${code}`),
              }))}
              required
            />

            {bottleneckDetails.natureOfChallenges.includes("OTHER") && (
              <MultiLangField
                label={t("formsV2.problemSolving.fields.otherChallengeDetails")}
                value={bottleneckDetails.otherChallengeDetails || emptyMultiLang()}
                error={fieldErrors.otherChallengeDetails}
                onChange={(val) => {
                  clearFieldError("otherChallengeDetails");
                  setFormData((prev) => ({
                    ...prev,
                    bottleneckDetails: {
                      ...prev.bottleneckDetails,
                      otherChallengeDetails: val,
                    },
                  }));
                }}
                required
              />
            )}

            <MultiLangField
              label={t("formsV2.problemSolving.fields.detailedDescription")}
              helperText={t("formsV2.problemSolving.fields.detailedDescriptionHint")}
              value={bottleneckDetails.detailedDescription}
              error={fieldErrors.detailedDescription}
              onChange={(val) => {
                clearFieldError("detailedDescription");
                setFormData((prev) => ({
                  ...prev,
                  bottleneckDetails: {
                    ...prev.bottleneckDetails,
                    detailedDescription: val,
                  },
                }));
              }}
              multiline
              rows={4}
              required
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.problemSolving.sections.communicationHistory")}>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4">
              {t("formsV2.problemSolving.fields.detailedDescriptionHint")}
            </p>
            <div className="space-y-4">
              {bottleneckDetails.communicationHistory.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1120] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                      #{idx + 1}
                    </span>
                    {bottleneckDetails.communicationHistory.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeHistoryItem(idx)}
                        className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                      >
                        {t("formsV2.problemSolving.fields.removeHistoryRow")}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DateField
                      label={t("formsV2.problemSolving.fields.historyDateOfSubmission")}
                      value={item.dateOfSubmission}
                      onChange={(val) => updateHistoryItem(idx, "dateOfSubmission", val)}
                    />
                    <PlainTextField
                      label={t("formsV2.problemSolving.fields.historyReferenceNumber")}
                      value={item.referenceNumber}
                      onChange={(val) => updateHistoryItem(idx, "referenceNumber", val)}
                    />
                    <PlainTextField
                      label={t("formsV2.problemSolving.fields.historyAuthorityOrDivision")}
                      value={item.authorityOrDivision}
                      onChange={(val) => updateHistoryItem(idx, "authorityOrDivision", val)}
                    />
                    <PlainTextField
                      label={t("formsV2.problemSolving.fields.historyCurrentStatusOrResponse")}
                      value={item.currentStatusOrResponse}
                      onChange={(val) => updateHistoryItem(idx, "currentStatusOrResponse", val)}
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addHistoryItem}
                className="w-full py-2.5 rounded-lg border border-dashed border-[#6B1D4A]/40 dark:border-[#E082B2]/40 text-[#6B1D4A] dark:text-[#F09BC5] text-xs sm:text-sm font-semibold hover:bg-[#6B1D4A]/5 transition-colors"
              >
                {t("formsV2.problemSolving.fields.addHistoryRow")}
              </button>
            </div>
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-impact-intervention",
      title: t("formsV2.problemSolving.steps.step4.title"),
      description: t("formsV2.problemSolving.steps.step4.description"),
      validate: () => {
        const errors: Record<string, string> = {};
        if (!hasMultiLangContent(socioEconomicImpact.exportPotentialAndTargetMarkets)) {
          errors.exportPotentialAndTargetMarkets = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.exportPotentialAndTargetMarkets"),
          });
        }
        if (!hasMultiLangContent(socioEconomicImpact.nationalStrategicImportance)) {
          errors.nationalStrategicImportance = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.nationalStrategicImportance"),
          });
        }
        if (!hasMultiLangContent(socioEconomicImpact.directImpactOfDelay)) {
          errors.directImpactOfDelay = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.directImpactOfDelay"),
          });
        }
        if (requestedIntervention.interventions.length === 0) {
          errors.interventions = t("formsV2.common.validationSelectAtLeastOne", {
            field: t("formsV2.problemSolving.sections.requestedIntervention"),
          });
        }
        if (
          requestedIntervention.interventions.includes("OTHER") &&
          !hasMultiLangContent(requestedIntervention.otherInterventionDetails)
        ) {
          errors.otherInterventionDetails = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.otherInterventionDetails"),
          });
        }
        setFieldErrors(errors);
        return Object.values(errors);
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.problemSolving.sections.socioEconomicImpact")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <DateField
                label={t("formsV2.problemSolving.fields.expectedCommercializationDate")}
                value={socioEconomicImpact.expectedCommercializationDate || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    socioEconomicImpact: {
                      ...prev.socioEconomicImpact,
                      expectedCommercializationDate: val,
                    },
                  }))
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  label={t("formsV2.problemSolving.fields.expectedImportSubstitutionValue")}
                  value={socioEconomicImpact.expectedImportSubstitutionValue ?? ""}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      socioEconomicImpact: {
                        ...prev.socioEconomicImpact,
                        expectedImportSubstitutionValue: val,
                      },
                    }))
                  }
                />
                <SelectField
                  label={t("formsV2.problemSolving.fields.expectedImportSubstitutionCurrency")}
                  value={socioEconomicImpact.expectedImportSubstitutionCurrency}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      socioEconomicImpact: {
                        ...prev.socioEconomicImpact,
                        expectedImportSubstitutionCurrency: val as CurrencyCode,
                      },
                    }))
                  }
                  options={currencyOptions}
                />
              </div>
            </div>

            <MultiLangField
              label={t("formsV2.problemSolving.fields.exportPotentialAndTargetMarkets")}
              value={socioEconomicImpact.exportPotentialAndTargetMarkets}
              error={fieldErrors.exportPotentialAndTargetMarkets}
              onChange={(val) => {
                clearFieldError("exportPotentialAndTargetMarkets");
                setFormData((prev) => ({
                  ...prev,
                  socioEconomicImpact: {
                    ...prev.socioEconomicImpact,
                    exportPotentialAndTargetMarkets: val,
                  },
                }));
              }}
              multiline
              rows={3}
              required
            />

            <MultiLangField
              label={t("formsV2.problemSolving.fields.nationalStrategicImportance")}
              value={socioEconomicImpact.nationalStrategicImportance}
              error={fieldErrors.nationalStrategicImportance}
              onChange={(val) => {
                clearFieldError("nationalStrategicImportance");
                setFormData((prev) => ({
                  ...prev,
                  socioEconomicImpact: {
                    ...prev.socioEconomicImpact,
                    nationalStrategicImportance: val,
                  },
                }));
              }}
              multiline
              rows={3}
              required
            />

            <MultiLangField
              label={t("formsV2.problemSolving.fields.directImpactOfDelay")}
              value={socioEconomicImpact.directImpactOfDelay}
              error={fieldErrors.directImpactOfDelay}
              onChange={(val) => {
                clearFieldError("directImpactOfDelay");
                setFormData((prev) => ({
                  ...prev,
                  socioEconomicImpact: {
                    ...prev.socioEconomicImpact,
                    directImpactOfDelay: val,
                  },
                }));
              }}
              multiline
              rows={3}
              required
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.problemSolving.sections.requestedIntervention")}>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-3">
              {t("formsV2.problemSolving.fields.requestedInterventionHelp")}
            </p>
            <MultiSelectCheckboxGroup
              label={t("formsV2.problemSolving.sections.requestedIntervention")}
              selectedValues={requestedIntervention.interventions}
              variant="switch"
              columns={1}
              error={fieldErrors.interventions}
              onChange={(next) => {
                clearFieldError("interventions");
                setFormData((prev) => ({
                  ...prev,
                  requestedIntervention: {
                    ...prev.requestedIntervention,
                    interventions: next as ProblemSolvingIntervention[],
                  },
                }));
              }}
              options={(
                [
                  "INTER_AGENCY_MEETING",
                  "FORMAL_FAST_TRACK_REQUEST",
                  "POLICY_REGULATORY_ALIGNMENT",
                  "TESTING_CERTIFICATION_ACCESS",
                  "OTHER",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.problemSolving.enums.interventions.${code}`),
              }))}
              required
            />

            {requestedIntervention.interventions.includes("OTHER") && (
              <MultiLangField
                label={t("formsV2.problemSolving.fields.otherInterventionDetails")}
                value={requestedIntervention.otherInterventionDetails || emptyMultiLang()}
                error={fieldErrors.otherInterventionDetails}
                onChange={(val) => {
                  clearFieldError("otherInterventionDetails");
                  setFormData((prev) => ({
                    ...prev,
                    requestedIntervention: {
                      ...prev.requestedIntervention,
                      otherInterventionDetails: val,
                    },
                  }));
                }}
                required
              />
            )}
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-declaration-checklist",
      title: t("formsV2.problemSolving.steps.step5.title"),
      description: t("formsV2.problemSolving.steps.step5.description"),
      validate: () => {
        const errors: Record<string, string> = {};
        if (!declaration.agreedToTerms) {
          errors.agreedToTerms = t("formsV2.common.validationAgreeTerms");
        }
        if (!hasMultiLangContent(declaration.authorizedSignatoryName)) {
          errors.authorizedSignatoryName = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.authorizedSignatoryName"),
          });
        }
        if (!hasMultiLangContent(declaration.authorizedSignatoryDesignation)) {
          errors.authorizedSignatoryDesignation = t("formsV2.common.validationRequired", {
            field: t("formsV2.problemSolving.fields.authorizedSignatoryDesignation"),
          });
        }
        setFieldErrors(errors);
        return Object.values(errors);
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.problemSolving.sections.attachmentsChecklist")}>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4">
              {t("formsV2.problemSolving.fields.checklistHelp")}
            </p>
            <div className="space-y-2.5">
              {CHECKLIST_KEYS.map((key) => (
                <SwitchToggleRow
                  key={key}
                  label={t(`formsV2.problemSolving.fields.${key}`)}
                  checked={Boolean(checklist[key]?.isProvided)}
                  onChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      checklist: {
                        ...prev.checklist,
                        [key]: {
                          ...prev.checklist[key],
                          isProvided: checked,
                        },
                      },
                    }))
                  }
                />
              ))}
            </div>

            {/* Single Multi-File Upload Section (.pdf, .zip only) */}
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-white/10 space-y-3">
              <div
                data-field-error={fieldErrors.uploadedFiles ? "true" : undefined}
                className={`rounded-xl border border-dashed ${
                  fieldErrors.uploadedFiles
                    ? "border-red-500 dark:border-red-500"
                    : "border-slate-300 dark:border-white/25"
                } bg-white dark:bg-[#0B1120] p-5 sm:p-6 space-y-4`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm sm:text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
                      {t("formsV2.commercialization.uploadCategories.singleUploadTitle")}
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
                        onClick={() => {
                          setUploadedFiles([]);
                          clearFieldError("uploadedFiles");
                        }}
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
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.problemSolving.sections.declaration")}>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-4 space-y-3 mb-5">
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                "{t("formsV2.problemSolving.declarationTerms.statement")}"
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              <MultiLangField
                label={t("formsV2.problemSolving.fields.authorizedSignatoryName")}
                value={declaration.authorizedSignatoryName}
                error={fieldErrors.authorizedSignatoryName}
                onChange={(val) => {
                  clearFieldError("authorizedSignatoryName");
                  setFormData((prev) => ({
                    ...prev,
                    declaration: { ...prev.declaration, authorizedSignatoryName: val },
                  }));
                }}
                required
              />
              <MultiLangField
                label={t("formsV2.problemSolving.fields.authorizedSignatoryDesignation")}
                value={declaration.authorizedSignatoryDesignation}
                error={fieldErrors.authorizedSignatoryDesignation}
                onChange={(val) => {
                  clearFieldError("authorizedSignatoryDesignation");
                  setFormData((prev) => ({
                    ...prev,
                    declaration: {
                      ...prev.declaration,
                      authorizedSignatoryDesignation: val,
                    },
                  }));
                }}
                required
              />
              <DateField
                label={t("formsV2.problemSolving.fields.signatureDate")}
                value={declaration.signatureDate || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    declaration: { ...prev.declaration, signatureDate: val },
                  }))
                }
              />
            </div>

            <SwitchToggleRow
              label={t("formsV2.problemSolving.declarationTerms.agreeSwitch")}
              checked={declaration.agreedToTerms}
              error={fieldErrors.agreedToTerms}
              onChange={(checked) => {
                clearFieldError("agreedToTerms");
                setFormData((prev) => ({
                  ...prev,
                  declaration: { ...prev.declaration, agreedToTerms: checked },
                }));
              }}
              required
            />
          </FormSectionCard>
        </>
      ),
    },
  ];

  return (
    <StepWizardShell
      title={t("formsV2.problemSolving.pageTitle")}
      subtitle={t("formsV2.problemSolving.pageSubtitle")}
      steps={steps}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      serverError={serverError}
      submittedApplicationId={submittedAppId}
      onResetForm={handleReset}
      hideTopErrorBox={true}
    />
  );
};

export default ProblemSolvingApplicationPage;
