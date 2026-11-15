import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ApplicationV2Api, {
  RndApplicationV2Payload,
  RndInstitutionType,
  RndProjectCategory,
} from "../../../../../api/ApplicationV2Api";
import {
  CheckboxField,
  DateField,
  emptyMultiLang,
  FormSectionCard,
  hasMultiLangContent,
  isValidEmail,
  MultiFileUploadField,
  MultiLangField,
  NumberField,
  PlainTextField,
  SelectField,
  SingleFileUploadField,
  StepWizardShell,
  WizardStepConfig,
} from "../../../../../components/forms/V2FormComponents";

const TECHNICAL_SINGLE_DOC_KEYS = [
  "innovationDescription",
  "methodology",
  "qualifications",
  "commercializationPlan",
  "expenditurePlan",
  "milestonePlan",
  "technicalSpecs",
  "legalDocuments",
  "validationReports",
  "researchData",
  "patentsIP",
  "qualityStandards",
] as const;

const FINANCIAL_DOC_KEYS = [
  "marketingPlan",
  "profitAndLoss",
  "cashFlow",
  "balanceSheet",
  "questionnaire",
  "businessRegistrationCert",
  "organizationalStructure",
  "taxDocs",
  "cribReport",
  "auditedFinancials",
  "etfReports",
  "epfReports",
  "utilityBills",
  "leaseAgreement",
  "deedAndSurveyPlan",
] as const;

const createInitialPayload = (): RndApplicationV2Payload => ({
  projectDetails: {
    projectName: emptyMultiLang(),
    innovationDescription: emptyMultiLang(),
    institutionName: emptyMultiLang(),
    institutionAddress: emptyMultiLang(),
    institutionType: "",
    otherInstitutionType: emptyMultiLang(),
    projectCategory: "",
    businessRegistrationNumber: "",
    taxIdentificationNumber: "",
    implementationLocation: emptyMultiLang(),
  },
  personnel: {
    principalInvestigator: {
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      phone: "",
      email: "",
    },
    coordinatingOfficer: {
      name: emptyMultiLang(),
      designation: emptyMultiLang(),
      phone: "",
      email: "",
    },
  },
  documents: {
    technical: {
      innovationDescription: { isProvided: false },
      methodology: { isProvided: false },
      qualifications: { isProvided: false },
      commercializationPlan: { isProvided: false },
      expenditurePlan: { isProvided: false },
      milestonePlan: { isProvided: false },
      technicalSpecs: { isProvided: false },
      prototypesMedia: { isProvided: false, fileUrls: [] },
      legalDocuments: { isProvided: false },
      validationReports: { isProvided: false },
      researchData: { isProvided: false },
      patentsIP: { isProvided: false },
      qualityStandards: { isProvided: false },
    },
    financialAndMarketing: {
      marketingPlan: { isProvided: false },
      profitAndLoss: { isProvided: false },
      cashFlow: { isProvided: false },
      balanceSheet: { isProvided: false },
      questionnaire: { isProvided: false },
      businessRegistrationCert: { isProvided: false },
      organizationalStructure: { isProvided: false },
      taxDocs: { isProvided: false },
      cribReport: { isProvided: false },
      auditedFinancials: { isProvided: false },
      etfReports: { isProvided: false },
      epfReports: { isProvided: false },
      utilityBills: { isProvided: false },
      leaseAgreement: { isProvided: false },
      deedAndSurveyPlan: { isProvided: false },
    },
  },
  financialSummary: {
    totalEstimatedCost: "",
    requestedFundNIRDC: "",
    fundsFromOtherSources: 0,
    applicantContribution: 0,
  },
  declarations: {
    agreedToTerms: false,
    piSignerName: "",
    piSignatureDate: "",
    headOfInstituteSignerName: "",
    headOfInstituteSignatureDate: "",
  },
});

const createInitialFileRecord = (keys: readonly string[]): Record<string, File | null> =>
  Object.fromEntries(keys.map((k) => [k, null]));

const RndApplicationV2Page: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<RndApplicationV2Payload>(createInitialPayload);
  const [technicalFiles, setTechnicalFiles] = useState<Record<string, File | null>>(() =>
    createInitialFileRecord(TECHNICAL_SINGLE_DOC_KEYS)
  );
  const [prototypesMediaFiles, setPrototypesMediaFiles] = useState<File[]>([]);
  const [financialFiles, setFinancialFiles] = useState<Record<string, File | null>>(() =>
    createInitialFileRecord(FINANCIAL_DOC_KEYS)
  );
  const [piSignatureFile, setPiSignatureFile] = useState<File | null>(null);
  const [headOfInstituteSignatureFile, setHeadOfInstituteSignatureFile] = useState<File | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { projectDetails, personnel, documents, financialSummary, declarations } = formData;

  const handleReset = () => {
    setFormData(createInitialPayload());
    setTechnicalFiles(createInitialFileRecord(TECHNICAL_SINGLE_DOC_KEYS));
    setPrototypesMediaFiles([]);
    setFinancialFiles(createInitialFileRecord(FINANCIAL_DOC_KEYS));
    setPiSignatureFile(null);
    setHeadOfInstituteSignatureFile(null);
    setServerError(null);
    setSubmittedAppId(null);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const response = await ApplicationV2Api.submitRndApplication(formData, {
        technicalFiles,
        prototypesMediaFiles,
        financialFiles,
        piSignatureFile,
        headOfInstituteSignatureFile,
      });
      setSubmittedAppId(response.data?.applicationId || "RNDV2-SUBMITTED");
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
      id: "step-project-personnel",
      title: t("formsV2.rnd.steps.step1.title"),
      description: t("formsV2.rnd.steps.step1.description"),
      validate: () => {
        const errors: string[] = [];
        if (!projectDetails.projectCategory) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.projectCategory"),
            })
          );
        }
        if (!hasMultiLangContent(projectDetails.projectName)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.projectName"),
            })
          );
        }
        if (!hasMultiLangContent(projectDetails.innovationDescription)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.innovationDescription"),
            })
          );
        }
        if (!hasMultiLangContent(projectDetails.institutionName)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.institutionName"),
            })
          );
        }
        if (!hasMultiLangContent(projectDetails.institutionAddress)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.institutionAddress"),
            })
          );
        }
        if (!projectDetails.institutionType) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.institutionType"),
            })
          );
        }
        if (
          projectDetails.institutionType === "OTHER" &&
          !hasMultiLangContent(projectDetails.otherInstitutionType)
        ) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.otherInstitutionType"),
            })
          );
        }
        if (!hasMultiLangContent(personnel.principalInvestigator.name)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.rnd.sections.principalInvestigator")} — ${t("formsV2.rnd.fields.officerName")}`,
            })
          );
        }
        if (!hasMultiLangContent(personnel.principalInvestigator.designation)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.rnd.sections.principalInvestigator")} — ${t("formsV2.rnd.fields.officerDesignation")}`,
            })
          );
        }
        if (!personnel.principalInvestigator.phone?.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: `${t("formsV2.rnd.sections.principalInvestigator")} — ${t("formsV2.rnd.fields.phone")}`,
            })
          );
        }
        if (!isValidEmail(personnel.principalInvestigator.email)) {
          errors.push(
            t("formsV2.common.validationEmail", {
              field: `${t("formsV2.rnd.sections.principalInvestigator")} — ${t("formsV2.rnd.fields.email")}`,
            })
          );
        }
        if (
          personnel.coordinatingOfficer.email?.trim() &&
          !isValidEmail(personnel.coordinatingOfficer.email)
        ) {
          errors.push(
            t("formsV2.common.validationEmail", {
              field: `${t("formsV2.rnd.sections.coordinatingOfficer")} — ${t("formsV2.rnd.fields.email")}`,
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.rnd.sections.projectClassification")}>
            <SelectField
              label={t("formsV2.rnd.fields.projectCategory")}
              value={projectDetails.projectCategory}
              placeholder={t("formsV2.common.selectOption")}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectDetails: {
                    ...prev.projectDetails,
                    projectCategory: val as RndProjectCategory | "",
                  },
                }))
              }
              options={(["CATEGORY_01", "CATEGORY_02"] as const).map((code) => ({
                value: code,
                label: t(`formsV2.rnd.enums.projectCategory.${code}`),
              }))}
              required
            />
            <MultiLangField
              label={t("formsV2.rnd.fields.projectName")}
              value={projectDetails.projectName}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectDetails: { ...prev.projectDetails, projectName: val },
                }))
              }
              required
            />
            <MultiLangField
              label={t("formsV2.rnd.fields.innovationDescription")}
              value={projectDetails.innovationDescription}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectDetails: { ...prev.projectDetails, innovationDescription: val },
                }))
              }
              multiline
              rows={4}
              required
            />
            <MultiLangField
              label={t("formsV2.rnd.fields.implementationLocation")}
              value={projectDetails.implementationLocation}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectDetails: { ...prev.projectDetails, implementationLocation: val },
                }))
              }
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.rnd.sections.institutionInfo")}>
            <MultiLangField
              label={t("formsV2.rnd.fields.institutionName")}
              value={projectDetails.institutionName}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectDetails: { ...prev.projectDetails, institutionName: val },
                }))
              }
              required
            />
            <MultiLangField
              label={t("formsV2.rnd.fields.institutionAddress")}
              value={projectDetails.institutionAddress}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectDetails: { ...prev.projectDetails, institutionAddress: val },
                }))
              }
              multiline
              rows={2}
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SelectField
                label={t("formsV2.rnd.fields.institutionType")}
                value={projectDetails.institutionType}
                placeholder={t("formsV2.common.selectOption")}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    projectDetails: {
                      ...prev.projectDetails,
                      institutionType: val as RndInstitutionType | "",
                    },
                  }))
                }
                options={(
                  [
                    "GOVERNMENT",
                    "UNIVERSITY",
                    "RESEARCH_INSTITUTE",
                    "PRIVATE_COMPANY",
                    "STARTUP",
                    "OTHER",
                  ] as const
                ).map((code) => ({
                  value: code,
                  label: t(`formsV2.rnd.enums.institutionType.${code}`),
                }))}
                required
              />
              {projectDetails.institutionType === "OTHER" && (
                <MultiLangField
                  label={t("formsV2.rnd.fields.otherInstitutionType")}
                  value={projectDetails.otherInstitutionType || emptyMultiLang()}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      projectDetails: { ...prev.projectDetails, otherInstitutionType: val },
                    }))
                  }
                  required
                />
              )}
              <PlainTextField
                label={t("formsV2.rnd.fields.businessRegistrationNumber")}
                value={projectDetails.businessRegistrationNumber || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    projectDetails: { ...prev.projectDetails, businessRegistrationNumber: val },
                  }))
                }
              />
              <PlainTextField
                label={t("formsV2.rnd.fields.taxIdentificationNumber")}
                value={projectDetails.taxIdentificationNumber || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    projectDetails: { ...prev.projectDetails, taxIdentificationNumber: val },
                  }))
                }
              />
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.rnd.sections.principalInvestigator")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.rnd.fields.officerName")}
                value={personnel.principalInvestigator.name}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    personnel: {
                      ...prev.personnel,
                      principalInvestigator: { ...prev.personnel.principalInvestigator, name: val },
                    },
                  }))
                }
                required
              />
              <MultiLangField
                label={t("formsV2.rnd.fields.officerDesignation")}
                value={personnel.principalInvestigator.designation}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    personnel: {
                      ...prev.personnel,
                      principalInvestigator: {
                        ...prev.personnel.principalInvestigator,
                        designation: val,
                      },
                    },
                  }))
                }
                required
              />
              <PlainTextField
                label={t("formsV2.rnd.fields.phone")}
                type="tel"
                value={personnel.principalInvestigator.phone || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    personnel: {
                      ...prev.personnel,
                      principalInvestigator: { ...prev.personnel.principalInvestigator, phone: val },
                    },
                  }))
                }
                required
              />
              <PlainTextField
                label={t("formsV2.rnd.fields.email")}
                type="email"
                value={personnel.principalInvestigator.email || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    personnel: {
                      ...prev.personnel,
                      principalInvestigator: { ...prev.personnel.principalInvestigator, email: val },
                    },
                  }))
                }
                required
              />
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.rnd.sections.coordinatingOfficer")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.rnd.fields.officerName")}
                value={personnel.coordinatingOfficer.name}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    personnel: {
                      ...prev.personnel,
                      coordinatingOfficer: { ...prev.personnel.coordinatingOfficer, name: val },
                    },
                  }))
                }
              />
              <MultiLangField
                label={t("formsV2.rnd.fields.officerDesignation")}
                value={personnel.coordinatingOfficer.designation}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    personnel: {
                      ...prev.personnel,
                      coordinatingOfficer: {
                        ...prev.personnel.coordinatingOfficer,
                        designation: val,
                      },
                    },
                  }))
                }
              />
              <PlainTextField
                label={t("formsV2.rnd.fields.phone")}
                type="tel"
                value={personnel.coordinatingOfficer.phone || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    personnel: {
                      ...prev.personnel,
                      coordinatingOfficer: { ...prev.personnel.coordinatingOfficer, phone: val },
                    },
                  }))
                }
              />
              <PlainTextField
                label={t("formsV2.rnd.fields.email")}
                type="email"
                value={personnel.coordinatingOfficer.email || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    personnel: {
                      ...prev.personnel,
                      coordinatingOfficer: { ...prev.personnel.coordinatingOfficer, email: val },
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
      id: "step-technical-docs",
      title: t("formsV2.rnd.steps.step2.title"),
      description: t("formsV2.rnd.steps.step2.description"),
      validate: () => [],
      content: (
        <>
          <FormSectionCard title={t("formsV2.rnd.sections.technicalDocs")}>
            <div className="grid grid-cols-1 gap-4">
              {TECHNICAL_SINGLE_DOC_KEYS.map((key) => (
                <div key={key} className="space-y-2">
                  <SingleFileUploadField
                    label={t(`formsV2.rnd.technicalDocLabels.${key}`)}
                    file={technicalFiles[key]}
                    onChange={(file) => {
                      setTechnicalFiles((prev) => ({ ...prev, [key]: file }));
                      setFormData((prev) => ({
                        ...prev,
                        documents: {
                          ...prev.documents,
                          technical: {
                            ...prev.documents.technical,
                            [key]: {
                              ...prev.documents.technical[key],
                              isProvided: Boolean(file),
                            },
                          },
                        },
                      }));
                    }}
                  />
                  <CheckboxField
                    label={`${t(`formsV2.rnd.technicalDocLabels.${key}`)} — ${t("formsV2.common.providedCheckbox")}`}
                    checked={documents.technical[key].isProvided}
                    onChange={(checked) =>
                      setFormData((prev) => ({
                        ...prev,
                        documents: {
                          ...prev.documents,
                          technical: {
                            ...prev.documents.technical,
                            [key]: {
                              ...prev.documents.technical[key],
                              isProvided: checked,
                            },
                          },
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.rnd.sections.prototypesMediaSection")}>
            <MultiFileUploadField
              label={t("formsV2.rnd.technicalDocLabels.prototypesMedia")}
              files={prototypesMediaFiles}
              onChange={(nextFiles) => {
                setPrototypesMediaFiles(nextFiles);
                setFormData((prev) => ({
                  ...prev,
                  documents: {
                    ...prev.documents,
                    technical: {
                      ...prev.documents.technical,
                      prototypesMedia: {
                        ...prev.documents.technical.prototypesMedia,
                        isProvided: nextFiles.length > 0,
                      },
                    },
                  },
                }));
              }}
            />
            <CheckboxField
              label={`${t("formsV2.rnd.technicalDocLabels.prototypesMedia")} — ${t("formsV2.common.providedCheckbox")}`}
              checked={documents.technical.prototypesMedia.isProvided}
              onChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  documents: {
                    ...prev.documents,
                    technical: {
                      ...prev.documents.technical,
                      prototypesMedia: {
                        ...prev.documents.technical.prototypesMedia,
                        isProvided: checked,
                      },
                    },
                  },
                }))
              }
            />
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-financial-docs",
      title: t("formsV2.rnd.steps.step3.title"),
      description: t("formsV2.rnd.steps.step3.description"),
      validate: () => [],
      content: (
        <FormSectionCard title={t("formsV2.rnd.sections.financialDocs")}>
          <div className="grid grid-cols-1 gap-4">
            {FINANCIAL_DOC_KEYS.map((key) => (
              <div key={key} className="space-y-2">
                <SingleFileUploadField
                  label={t(`formsV2.rnd.financialDocLabels.${key}`)}
                  file={financialFiles[key]}
                  onChange={(file) => {
                    setFinancialFiles((prev) => ({ ...prev, [key]: file }));
                    setFormData((prev) => ({
                      ...prev,
                      documents: {
                        ...prev.documents,
                        financialAndMarketing: {
                          ...prev.documents.financialAndMarketing,
                          [key]: {
                            ...prev.documents.financialAndMarketing[key],
                            isProvided: Boolean(file),
                          },
                        },
                      },
                    }));
                  }}
                />
                <CheckboxField
                  label={`${t(`formsV2.rnd.financialDocLabels.${key}`)} — ${t("formsV2.common.providedCheckbox")}`}
                  checked={documents.financialAndMarketing[key].isProvided}
                  onChange={(checked) =>
                    setFormData((prev) => ({
                      ...prev,
                      documents: {
                        ...prev.documents,
                        financialAndMarketing: {
                          ...prev.documents.financialAndMarketing,
                          [key]: {
                            ...prev.documents.financialAndMarketing[key],
                            isProvided: checked,
                          },
                        },
                      },
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </FormSectionCard>
      ),
    },
    {
      id: "step-summary-declarations",
      title: t("formsV2.rnd.steps.step4.title"),
      description: t("formsV2.rnd.steps.step4.description"),
      validate: () => {
        const errors: string[] = [];
        if (
          financialSummary.totalEstimatedCost === "" ||
          Number(financialSummary.totalEstimatedCost) <= 0
        ) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.totalEstimatedCost"),
            })
          );
        }
        if (financialSummary.requestedFundNIRDC === "") {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.requestedFundNIRDC"),
            })
          );
        }
        if (!declarations.piSignerName?.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.piSignerName"),
            })
          );
        }
        if (!declarations.headOfInstituteSignerName?.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.rnd.fields.headOfInstituteSignerName"),
            })
          );
        }
        if (!declarations.agreedToTerms) {
          errors.push(t("formsV2.common.validationAgreeTerms"));
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.rnd.sections.financialSummary")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <NumberField
                label={t("formsV2.rnd.fields.totalEstimatedCost")}
                value={financialSummary.totalEstimatedCost}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    financialSummary: { ...prev.financialSummary, totalEstimatedCost: val },
                  }))
                }
                required
              />
              <NumberField
                label={t("formsV2.rnd.fields.requestedFundNIRDC")}
                value={financialSummary.requestedFundNIRDC}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    financialSummary: { ...prev.financialSummary, requestedFundNIRDC: val },
                  }))
                }
                required
              />
              <NumberField
                label={t("formsV2.rnd.fields.fundsFromOtherSources")}
                value={financialSummary.fundsFromOtherSources ?? 0}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    financialSummary: { ...prev.financialSummary, fundsFromOtherSources: val },
                  }))
                }
              />
              <NumberField
                label={t("formsV2.rnd.fields.applicantContribution")}
                value={financialSummary.applicantContribution ?? 0}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    financialSummary: { ...prev.financialSummary, applicantContribution: val },
                  }))
                }
              />
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.rnd.sections.declarations")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <PlainTextField
                label={t("formsV2.rnd.fields.piSignerName")}
                value={declarations.piSignerName || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    declarations: { ...prev.declarations, piSignerName: val },
                  }))
                }
                required
              />
              <DateField
                label={t("formsV2.rnd.fields.piSignatureDate")}
                value={declarations.piSignatureDate || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    declarations: { ...prev.declarations, piSignatureDate: val },
                  }))
                }
              />
            </div>

            <SingleFileUploadField
              label={t("formsV2.rnd.fields.piSignatureFile")}
              file={piSignatureFile}
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={setPiSignatureFile}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <PlainTextField
                label={t("formsV2.rnd.fields.headOfInstituteSignerName")}
                value={declarations.headOfInstituteSignerName || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    declarations: { ...prev.declarations, headOfInstituteSignerName: val },
                  }))
                }
                required
              />
              <DateField
                label={t("formsV2.rnd.fields.headOfInstituteSignatureDate")}
                value={declarations.headOfInstituteSignatureDate || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    declarations: { ...prev.declarations, headOfInstituteSignatureDate: val },
                  }))
                }
              />
            </div>

            <SingleFileUploadField
              label={t("formsV2.rnd.fields.headOfInstituteSignatureFile")}
              file={headOfInstituteSignatureFile}
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={setHeadOfInstituteSignatureFile}
            />

            <CheckboxField
              label={t("formsV2.rnd.fields.agreedToTerms")}
              checked={declarations.agreedToTerms}
              onChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  declarations: { ...prev.declarations, agreedToTerms: checked },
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
      title={t("formsV2.rnd.pageTitle")}
      subtitle={t("formsV2.rnd.pageSubtitle")}
      steps={steps}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      serverError={serverError}
      submittedApplicationId={submittedAppId}
      onResetForm={handleReset}
    />
  );
};

export default RndApplicationV2Page;

