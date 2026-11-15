import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ApplicationV2Api, {
  CommercializationApplicationPayload,
  CommercializationMilestoneTranche,
  CommercializationRequiredDocItem,
} from "../../../../../api/ApplicationV2Api";
import {
  CheckboxField,
  DateField,
  emptyMultiLang,
  FormSectionCard,
  hasMultiLangContent,
  isValidEmail,
  MultiLangField,
  NumberField,
  PlainTextField,
  StepWizardShell,
  WizardStepConfig,
} from "../../../../../components/forms/V2FormComponents";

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
      trancheNumber: { en: "Tranche 01", si: "වාරික 01", ta: "தவணை 01" },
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
      dateSigned: "",
    },
    headOfInstitutionApproval: {
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      isSignedAndSealed: false,
      dateSigned: "",
    },
  },
});

const createInitialDocs = (): CommercializationRequiredDocItem[] => [
  { documentType: emptyMultiLang(), file: null },
];

const CommercializationApplicationV2Page: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<CommercializationApplicationPayload>(createInitialPayload);
  const [requiredDocs, setRequiredDocs] = useState<CommercializationRequiredDocItem[]>(
    createInitialDocs
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sectionA1 = formData.sectionA1_projectDetails;
  const sectionB = formData.sectionB_trlAndMinimumQualifications;
  const sectionC = formData.sectionC_documentsChecklist;
  const sectionD = formData.sectionD_financialProvisionsSummary;
  const sectionE = formData.sectionE_milestoneDisbursementPlan;
  const sectionF = formData.sectionF_declarationsAndSignatures;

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
    setRequiredDocs(createInitialDocs());
    setServerError(null);
    setSubmittedAppId(null);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setServerError(null);
    try {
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

  const steps: WizardStepConfig[] = [
    {
      id: "step-project-details",
      title: t("formsV2.commercialization.steps.step1.title"),
      description: t("formsV2.commercialization.steps.step1.description"),
      validate: () => {
        const errors: string[] = [];
        if (!hasMultiLangContent(sectionA1.projectName)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.fields.projectName"),
            })
          );
        }
        if (!hasMultiLangContent(sectionA1.briefDescriptionOfInnovation)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.fields.briefDescriptionOfInnovation"),
            })
          );
        }
        if (!hasMultiLangContent(sectionA1.applyingInstitutionName)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.fields.applyingInstitutionName"),
            })
          );
        }
        if (!hasMultiLangContent(sectionA1.institutionAddress)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.fields.institutionAddress"),
            })
          );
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
          errors.push(
            t("formsV2.common.validationSelectAtLeastOne", {
              field: t("formsV2.commercialization.sections.institutionNature"),
            })
          );
        }
        if (nat.isOther && !hasMultiLangContent(nat.otherDescription)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.fields.otherDescription"),
            })
          );
        }
        if (!hasMultiLangContent(sectionA1.projectImplementationLocation)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.fields.projectImplementationLocation"),
            })
          );
        }
        if (!hasMultiLangContent(sectionA1.principalInvestigator.name)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.commercialization.sections.principalInvestigator")} — ${t("formsV2.commercialization.fields.officerName")}`,
            })
          );
        }
        if (!hasMultiLangContent(sectionA1.principalInvestigator.designation)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.commercialization.sections.principalInvestigator")} — ${t("formsV2.commercialization.fields.officerDesignation")}`,
            })
          );
        }
        if (!sectionA1.principalInvestigator.telephoneNumber?.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.commercialization.sections.principalInvestigator")} — ${t("formsV2.commercialization.fields.telephoneNumber")}`,
            })
          );
        }
        if (!isValidEmail(sectionA1.principalInvestigator.emailAddress)) {
          errors.push(
            t("formsV2.common.validationEmail", {
              field: `${t("formsV2.commercialization.sections.principalInvestigator")} — ${t("formsV2.commercialization.fields.emailAddress")}`,
            })
          );
        }
        if (
          sectionA1.applicationCoordinatingOfficer.emailAddress?.trim() &&
          !isValidEmail(sectionA1.applicationCoordinatingOfficer.emailAddress)
        ) {
          errors.push(
            t("formsV2.common.validationEmail", {
              field: `${t("formsV2.commercialization.sections.coordinatingOfficer")} — ${t("formsV2.commercialization.fields.emailAddress")}`,
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.commercialization.sections.projectOverview")}>
            <MultiLangField
              label={t("formsV2.commercialization.fields.projectName")}
              value={sectionA1.projectName}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    projectName: val,
                  },
                }))
              }
              required
            />
            <MultiLangField
              label={t("formsV2.commercialization.fields.briefDescriptionOfInnovation")}
              value={sectionA1.briefDescriptionOfInnovation}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    briefDescriptionOfInnovation: val,
                  },
                }))
              }
              multiline
              rows={4}
              required
            />
            <MultiLangField
              label={t("formsV2.commercialization.fields.projectImplementationLocation")}
              value={sectionA1.projectImplementationLocation}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    projectImplementationLocation: val,
                  },
                }))
              }
              required
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.institutionDetails")}>
            <MultiLangField
              label={t("formsV2.commercialization.fields.applyingInstitutionName")}
              value={sectionA1.applyingInstitutionName}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    applyingInstitutionName: val,
                  },
                }))
              }
              required
            />
            <MultiLangField
              label={t("formsV2.commercialization.fields.institutionAddress")}
              value={sectionA1.institutionAddress}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  sectionA1_projectDetails: {
                    ...prev.sectionA1_projectDetails,
                    institutionAddress: val,
                  },
                }))
              }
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

            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
                {t("formsV2.commercialization.sections.institutionNature")}{" "}
                <span className="text-red-600">*</span>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                  <CheckboxField
                    key={key}
                    label={t(`formsV2.commercialization.fields.${key}`)}
                    checked={sectionA1.institutionNature[key]}
                    onChange={(checked) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectionA1_projectDetails: {
                          ...prev.sectionA1_projectDetails,
                          institutionNature: {
                            ...prev.sectionA1_projectDetails.institutionNature,
                            [key]: checked,
                          },
                        },
                      }))
                    }
                  />
                ))}
              </div>
              {sectionA1.institutionNature.isOther && (
                <div className="mt-4">
                  <MultiLangField
                    label={t("formsV2.commercialization.fields.otherDescription")}
                    value={sectionA1.institutionNature.otherDescription || emptyMultiLang()}
                    onChange={(val) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectionA1_projectDetails: {
                          ...prev.sectionA1_projectDetails,
                          institutionNature: {
                            ...prev.sectionA1_projectDetails.institutionNature,
                            otherDescription: val,
                          },
                        },
                      }))
                    }
                    required
                  />
                </div>
              )}
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.principalInvestigator")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerName")}
                value={sectionA1.principalInvestigator.name}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      principalInvestigator: {
                        ...prev.sectionA1_projectDetails.principalInvestigator,
                        name: val,
                      },
                    },
                  }))
                }
                required
              />
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerDesignation")}
                value={sectionA1.principalInvestigator.designation}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      principalInvestigator: {
                        ...prev.sectionA1_projectDetails.principalInvestigator,
                        designation: val,
                      },
                    },
                  }))
                }
                required
              />
              <PlainTextField
                label={t("formsV2.commercialization.fields.telephoneNumber")}
                type="tel"
                value={sectionA1.principalInvestigator.telephoneNumber || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      principalInvestigator: {
                        ...prev.sectionA1_projectDetails.principalInvestigator,
                        telephoneNumber: val,
                      },
                    },
                  }))
                }
                required
              />
              <PlainTextField
                label={t("formsV2.commercialization.fields.emailAddress")}
                type="email"
                value={sectionA1.principalInvestigator.emailAddress || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      principalInvestigator: {
                        ...prev.sectionA1_projectDetails.principalInvestigator,
                        emailAddress: val,
                      },
                    },
                  }))
                }
                required
              />
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.coordinatingOfficer")}>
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
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionA1_projectDetails: {
                      ...prev.sectionA1_projectDetails,
                      applicationCoordinatingOfficer: {
                        ...prev.sectionA1_projectDetails.applicationCoordinatingOfficer,
                        emailAddress: val,
                      },
                    },
                  }))
                }
              />
            </div>
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-trl-checklist",
      title: t("formsV2.commercialization.steps.step2.title"),
      description: t("formsV2.commercialization.steps.step2.description"),
      validate: () => {
        const errors: string[] = [];
        const hasAnyTrl =
          sectionB.rndMethodologyFollowed ||
          sectionB.prototypeCreatedAndTested ||
          sectionB.pilotProjectSuccessfullyCompleted ||
          sectionB.projectIsTrl6OrHigher;
        if (!hasAnyTrl) {
          errors.push(
            t("formsV2.common.validationSelectAtLeastOne", {
              field: t("formsV2.commercialization.sections.trlQualifications"),
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.commercialization.sections.trlQualifications")}>
            <div className="grid grid-cols-1 gap-3">
              {(
                [
                  "rndMethodologyFollowed",
                  "prototypeCreatedAndTested",
                  "pilotProjectSuccessfullyCompleted",
                  "projectIsTrl6OrHigher",
                ] as const
              ).map((key) => (
                <CheckboxField
                  key={key}
                  label={t(`formsV2.commercialization.fields.${key}`)}
                  checked={sectionB[key]}
                  onChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      sectionB_trlAndMinimumQualifications: {
                        ...prev.sectionB_trlAndMinimumQualifications,
                        [key]: checked,
                      },
                    }))
                  }
                />
              ))}
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.checklistTechnical")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                [
                  "detailedProjectProposal",
                  "proofOfConceptData",
                  "freedomToOperate",
                  "cvsAndSkillsOfTeam",
                  "technicalSpecsAndDiagrams",
                  "researchResultsAndCertificates",
                ] as const
              ).map((key) => (
                <CheckboxField
                  key={key}
                  label={t(`formsV2.commercialization.fields.${key}`)}
                  checked={sectionC.technicalAndScientificMerit[key]}
                  onChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      sectionC_documentsChecklist: {
                        ...prev.sectionC_documentsChecklist,
                        technicalAndScientificMerit: {
                          ...prev.sectionC_documentsChecklist.technicalAndScientificMerit,
                          [key]: checked,
                        },
                      },
                    }))
                  }
                />
              ))}
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.checklistCommercial")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                [
                  "businessAndCommercializationPlan",
                  "marketAnalysis",
                  "scalingRoadmap",
                ] as const
              ).map((key) => (
                <CheckboxField
                  key={key}
                  label={t(`formsV2.commercialization.fields.${key}`)}
                  checked={sectionC.commercializationAndMarketPotential[key]}
                  onChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      sectionC_documentsChecklist: {
                        ...prev.sectionC_documentsChecklist,
                        commercializationAndMarketPotential: {
                          ...prev.sectionC_documentsChecklist.commercializationAndMarketPotential,
                          [key]: checked,
                        },
                      },
                    }))
                  }
                />
              ))}
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.checklistFinancial")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                [
                  "bankConfirmation",
                  "financialStatementsAndETF_EPF",
                  "budgetBreakdown",
                  "threeQuotationsForCapEx",
                  "fiveYearFinancialProjections",
                  "coFundingEvidence",
                ] as const
              ).map((key) => (
                <CheckboxField
                  key={key}
                  label={t(`formsV2.commercialization.fields.${key}`)}
                  checked={sectionC.bankConfirmationAndFinancialDoc[key]}
                  onChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      sectionC_documentsChecklist: {
                        ...prev.sectionC_documentsChecklist,
                        bankConfirmationAndFinancialDoc: {
                          ...prev.sectionC_documentsChecklist.bankConfirmationAndFinancialDoc,
                          [key]: checked,
                        },
                      },
                    }))
                  }
                />
              ))}
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.checklistLegal")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                [
                  "institutionalRegistrationDocs",
                  "certifiedOrganizationalStructureAndTIN",
                  "regulatoryPathwayAndApproval",
                  "declarationsOfComplianceAndRights",
                  "utilityBillsLeaseDeedSurvey",
                ] as const
              ).map((key) => (
                <CheckboxField
                  key={key}
                  label={t(`formsV2.commercialization.fields.${key}`)}
                  checked={sectionC.legalAndRegulatoryCompliance[key]}
                  onChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      sectionC_documentsChecklist: {
                        ...prev.sectionC_documentsChecklist,
                        legalAndRegulatoryCompliance: {
                          ...prev.sectionC_documentsChecklist.legalAndRegulatoryCompliance,
                          [key]: checked,
                        },
                      },
                    }))
                  }
                />
              ))}
            </div>
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-financial-milestones",
      title: t("formsV2.commercialization.steps.step3.title"),
      description: t("formsV2.commercialization.steps.step3.description"),
      validate: () => {
        const errors: string[] = [];
        if (
          sectionD.totalEstimatedProjectCost === "" ||
          Number(sectionD.totalEstimatedProjectCost) <= 0
        ) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.fields.totalEstimatedProjectCost"),
            })
          );
        }
        if (sectionD.expectedFinancialProvisionFromNIRDC === "") {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.commercialization.fields.expectedFinancialProvisionFromNIRDC"),
            })
          );
        }
        sectionE.forEach((tranche, idx) => {
          if (!hasMultiLangContent(tranche.trancheNumber)) {
            errors.push(
              t("formsV2.common.validationRequired", {
                field: `${t("formsV2.commercialization.fields.trancheNumber")} (#${idx + 1})`,
              })
            );
          }
          if (!hasMultiLangContent(tranche.milestonesAndExpectedKPIs)) {
            errors.push(
              t("formsV2.common.validationRequired", {
                field: `${t("formsV2.commercialization.fields.milestonesAndExpectedKPIs")} (#${idx + 1})`,
              })
            );
          }
        });
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.commercialization.sections.financialSummary")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <NumberField
                label={t("formsV2.commercialization.fields.totalEstimatedProjectCost")}
                value={sectionD.totalEstimatedProjectCost ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionD_financialProvisionsSummary: {
                      ...prev.sectionD_financialProvisionsSummary,
                      totalEstimatedProjectCost: val,
                    },
                  }))
                }
                required
              />
              <NumberField
                label={t("formsV2.commercialization.fields.expectedFinancialProvisionFromNIRDC")}
                value={sectionD.expectedFinancialProvisionFromNIRDC ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionD_financialProvisionsSummary: {
                      ...prev.sectionD_financialProvisionsSummary,
                      expectedFinancialProvisionFromNIRDC: val,
                    },
                  }))
                }
                required
              />
              <NumberField
                label={t("formsV2.commercialization.fields.provisionsFromOtherSources")}
                value={sectionD.provisionsFromOtherSources ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionD_financialProvisionsSummary: {
                      ...prev.sectionD_financialProvisionsSummary,
                      provisionsFromOtherSources: val,
                    },
                  }))
                }
              />
              <NumberField
                label={t("formsV2.commercialization.fields.applicantInstitutionContribution")}
                value={sectionD.applicantInstitutionContribution ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionD_financialProvisionsSummary: {
                      ...prev.sectionD_financialProvisionsSummary,
                      applicantInstitutionContribution: val,
                    },
                  }))
                }
              />
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.milestonePlan")}>
            <div className="space-y-5">
              {sectionE.map((tranche, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D050A] p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-2.5">
                    <span className="text-sm font-bold text-[#6B1D4A] dark:text-[#FAD154]">
                      #{idx + 1}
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
                    <MultiLangField
                      label={t("formsV2.commercialization.fields.trancheNumber")}
                      value={tranche.trancheNumber}
                      onChange={(val) =>
                        updateTranche(idx, (cur) => ({ ...cur, trancheNumber: val }))
                      }
                      required
                    />
                    <NumberField
                      label={t("formsV2.commercialization.fields.expectedFundPercentage")}
                      max={100}
                      value={tranche.expectedFundPercentage ?? ""}
                      onChange={(val) =>
                        updateTranche(idx, (cur) => ({ ...cur, expectedFundPercentage: val }))
                      }
                    />
                    <NumberField
                      label={t("formsV2.commercialization.fields.maximumAmount")}
                      value={tranche.maximumAmount ?? ""}
                      onChange={(val) =>
                        updateTranche(idx, (cur) => ({ ...cur, maximumAmount: val }))
                      }
                    />
                  </div>

                  <MultiLangField
                    label={t("formsV2.commercialization.fields.milestonesAndExpectedKPIs")}
                    value={tranche.milestonesAndExpectedKPIs}
                    onChange={(val) =>
                      updateTranche(idx, (cur) => ({ ...cur, milestonesAndExpectedKPIs: val }))
                    }
                    multiline
                    rows={3}
                    required
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionE_milestoneDisbursementPlan: [
                      ...prev.sectionE_milestoneDisbursementPlan,
                      {
                        trancheNumber: {
                          en: `Tranche 0${prev.sectionE_milestoneDisbursementPlan.length + 1}`,
                          si: `වාරික 0${prev.sectionE_milestoneDisbursementPlan.length + 1}`,
                          ta: `தவணை 0${prev.sectionE_milestoneDisbursementPlan.length + 1}`,
                        },
                        expectedFundPercentage: "",
                        maximumAmount: "",
                        milestonesAndExpectedKPIs: emptyMultiLang(),
                      },
                    ],
                  }))
                }
                className="px-4 py-2 rounded-lg border border-[#6B1D4A] text-[#6B1D4A] dark:border-[#FAD154] dark:text-[#FAD154] text-sm font-semibold hover:bg-[#6B1D4A]/5 transition-colors"
              >
                {t("formsV2.commercialization.fields.addTranche")}
              </button>
            </div>
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-docs-declarations",
      title: t("formsV2.commercialization.steps.step4.title"),
      description: t("formsV2.commercialization.steps.step4.description"),
      validate: () => {
        const errors: string[] = [];
        requiredDocs.forEach((doc, idx) => {
          if (doc.file && !hasMultiLangContent(doc.documentType)) {
            errors.push(
              t("formsV2.common.validationRequired", {
                field: `${t("formsV2.commercialization.fields.documentTypeLabel")} (#${idx + 1})`,
              })
            );
          }
          if (!doc.file && hasMultiLangContent(doc.documentType)) {
            errors.push(
              t("formsV2.common.validationRequired", {
                field: `${t("formsV2.commercialization.fields.documentFileLabel")} (#${idx + 1})`,
              })
            );
          }
        });

        if (!hasMultiLangContent(sectionF.principalInvestigatorDeclaration.name)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.commercialization.sections.piDeclaration")} — ${t("formsV2.commercialization.fields.officerName")}`,
            })
          );
        }
        if (!hasMultiLangContent(sectionF.principalInvestigatorDeclaration.designation)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.commercialization.sections.piDeclaration")} — ${t("formsV2.commercialization.fields.officerDesignation")}`,
            })
          );
        }
        if (!sectionF.principalInvestigatorDeclaration.isSigned) {
          errors.push(t("formsV2.common.validationConfirmSignature"));
        }
        if (!hasMultiLangContent(sectionF.headOfInstitutionApproval.name)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.commercialization.sections.headApproval")} — ${t("formsV2.commercialization.fields.officerName")}`,
            })
          );
        }
        if (!hasMultiLangContent(sectionF.headOfInstitutionApproval.designation)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.commercialization.sections.headApproval")} — ${t("formsV2.commercialization.fields.officerDesignation")}`,
            })
          );
        }
        if (!sectionF.headOfInstitutionApproval.isSignedAndSealed) {
          errors.push(t("formsV2.common.validationConfirmSignature"));
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.commercialization.sections.requiredDocuments")}>
            <div className="space-y-4">
              {requiredDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D050A] p-4 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-2">
                    <span className="text-sm font-bold text-[#6B1D4A] dark:text-[#FAD154]">
                      #{idx + 1}
                    </span>
                    {requiredDocs.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRequiredDocs((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                      >
                        {t("formsV2.commercialization.fields.removeDocument")}
                      </button>
                    )}
                  </div>

                  <MultiLangField
                    label={t("formsV2.commercialization.fields.documentTypeLabel")}
                    value={doc.documentType}
                    onChange={(val) =>
                      setRequiredDocs((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, documentType: val } : item))
                      )
                    }
                  />

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                      {t("formsV2.commercialization.fields.documentFileLabel")}
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setRequiredDocs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, file } : item))
                        );
                      }}
                      className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-4 file:py-1.5 file:px-3.5 file:rounded-md file:border file:border-slate-300 dark:file:border-white/20 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-white/10 file:text-slate-800 dark:file:text-white cursor-pointer"
                    />
                    {doc.file && (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1.5">
                        {doc.file.name} ({(doc.file.size / 1024).toFixed(1)} KB)
                      </p>
                    )}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setRequiredDocs((prev) => [
                    ...prev,
                    { documentType: emptyMultiLang(), file: null },
                  ])
                }
                className="px-4 py-2 rounded-lg border border-[#6B1D4A] text-[#6B1D4A] dark:border-[#FAD154] dark:text-[#FAD154] text-sm font-semibold hover:bg-[#6B1D4A]/5 transition-colors"
              >
                {t("formsV2.commercialization.fields.addDocument")}
              </button>
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.piDeclaration")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerName")}
                value={sectionF.principalInvestigatorDeclaration.name}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionF_declarationsAndSignatures: {
                      ...prev.sectionF_declarationsAndSignatures,
                      principalInvestigatorDeclaration: {
                        ...prev.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration,
                        name: val,
                      },
                    },
                  }))
                }
                required
              />
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerDesignation")}
                value={sectionF.principalInvestigatorDeclaration.designation}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionF_declarationsAndSignatures: {
                      ...prev.sectionF_declarationsAndSignatures,
                      principalInvestigatorDeclaration: {
                        ...prev.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration,
                        designation: val,
                      },
                    },
                  }))
                }
                required
              />
              <DateField
                label={t("formsV2.commercialization.fields.dateSigned")}
                value={sectionF.principalInvestigatorDeclaration.dateSigned || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionF_declarationsAndSignatures: {
                      ...prev.sectionF_declarationsAndSignatures,
                      principalInvestigatorDeclaration: {
                        ...prev.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration,
                        dateSigned: val,
                      },
                    },
                  }))
                }
              />
            </div>
            <CheckboxField
              label={t("formsV2.commercialization.fields.piSignedConfirm")}
              checked={sectionF.principalInvestigatorDeclaration.isSigned}
              onChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  sectionF_declarationsAndSignatures: {
                    ...prev.sectionF_declarationsAndSignatures,
                    principalInvestigatorDeclaration: {
                      ...prev.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration,
                      isSigned: checked,
                    },
                  },
                }))
              }
              required
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.commercialization.sections.headApproval")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerName")}
                value={sectionF.headOfInstitutionApproval.name}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionF_declarationsAndSignatures: {
                      ...prev.sectionF_declarationsAndSignatures,
                      headOfInstitutionApproval: {
                        ...prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval,
                        name: val,
                      },
                    },
                  }))
                }
                required
              />
              <MultiLangField
                label={t("formsV2.commercialization.fields.officerDesignation")}
                value={sectionF.headOfInstitutionApproval.designation}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionF_declarationsAndSignatures: {
                      ...prev.sectionF_declarationsAndSignatures,
                      headOfInstitutionApproval: {
                        ...prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval,
                        designation: val,
                      },
                    },
                  }))
                }
                required
              />
              <DateField
                label={t("formsV2.commercialization.fields.dateSigned")}
                value={sectionF.headOfInstitutionApproval.dateSigned || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    sectionF_declarationsAndSignatures: {
                      ...prev.sectionF_declarationsAndSignatures,
                      headOfInstitutionApproval: {
                        ...prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval,
                        dateSigned: val,
                      },
                    },
                  }))
                }
              />
            </div>
            <CheckboxField
              label={t("formsV2.commercialization.fields.headSignedConfirm")}
              checked={sectionF.headOfInstitutionApproval.isSignedAndSealed}
              onChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  sectionF_declarationsAndSignatures: {
                    ...prev.sectionF_declarationsAndSignatures,
                    headOfInstitutionApproval: {
                      ...prev.sectionF_declarationsAndSignatures.headOfInstitutionApproval,
                      isSignedAndSealed: checked,
                    },
                  },
                }))
              }
              required
            />
          </FormSectionCard>
        </>
      ),
    },
  ];

  return (
    <StepWizardShell
      title={t("formsV2.commercialization.pageTitle")}
      subtitle={t("formsV2.commercialization.pageSubtitle")}
      steps={steps}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      serverError={serverError}
      submittedApplicationId={submittedAppId}
      onResetForm={handleReset}
    />
  );
};

export default CommercializationApplicationV2Page;

