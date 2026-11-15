import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ApplicationV2Api, {
  CurrencyCode,
  EnterpriseType,
  IntellectualPropertyStatusV2,
  InvestorFounderProfile,
  InvestorMatchingV2Payload,
  ProposedInvestmentStructureOption,
  TargetGeographicMarketOption,
  TargetInvestorProfileOption,
  TargetSectorIndustry,
  TechReadinessLevelV2,
} from "../../../../../api/ApplicationV2Api";
import {
  CheckboxField,
  DateField,
  emptyMultiLang,
  FormSectionCard,
  hasMultiLangContent,
  MultiLangField,
  MultiSelectCheckboxGroup,
  NumberField,
  PlainTextField,
  SelectField,
  SingleFileUploadField,
  StepWizardShell,
  WizardStepConfig,
} from "../../../../../components/forms/V2FormComponents";

const ATTACHMENT_KEYS = [
  "pitchDeck",
  "comprehensiveBusinessPlan",
  "financialProjections3To5Years",
  "ipEvidencePatentFiling",
  "loisOffTakeAgreements",
  "companyRegistrationBoardResolution",
] as const;

const createInitialPayload = (): InvestorMatchingV2Payload => ({
  applicantProfile: {
    enterpriseName: emptyMultiLang(),
    enterpriseType: "",
    incorporationDate: "",
    businessRegistrationNumber: "",
    keyContactPersonNameAndDesignation: emptyMultiLang(),
    officialAddress: emptyMultiLang(),
    emailAndPhone: "",
    keyFoundersTechLeadsProfile: [
      {
        name: emptyMultiLang(),
        designation: emptyMultiLang(),
        qualifications: emptyMultiLang(),
      },
    ],
  },
  technologyOverview: {
    rdTechnologyName: emptyMultiLang(),
    targetSectorIndustry: "",
    otherSectorIndustry: emptyMultiLang(),
    currentTechReadinessLevel: "",
    intellectualPropertyStatus: "",
    ipRegistrationDetails: emptyMultiLang(),
  },
  investmentProposal: {
    targetInvestorProfile: [],
    capitalRequirement: {
      requestedCapitalAmount: "",
      requestedCapitalCurrency: "LKR",
      valuationEquityOfferingPercentage: "",
      valuationEquityOfferingAmount: "",
      valuationEquityOfferingCurrency: "LKR",
    },
    proposedInvestmentStructure: [],
    fundUtilization: {
      scalingManufacturingMachineryPercent: "",
      localRegionalRegulatoryCompliancePercent: "",
      internationalPatentProtectionIpPercent: "",
      marketEntryDistributionExportLogisticsPercent: "",
      workingCapitalTeamExpansionPercent: "",
    },
  },
  marketOpportunity: {
    coreValuePrepositionAndCompetitiveAdvantage: emptyMultiLang(),
    marketPotentialAndProjections: {
      targetGeographicMarket: [],
      tamSamMarketSizeUSD: "",
      expectedRevenueYear1: "",
      expectedRevenueYear1Currency: "LKR",
      expectedRevenueYear3: "",
      expectedRevenueYear3Currency: "LKR",
      expectedExportRevenueAnnualUSD: "",
      expectedImportSubstitutionValue: "",
      expectedImportSubstitutionValueCurrency: "LKR",
    },
    currentTractionAndCommercialValidation: emptyMultiLang(),
  },
  attachments: {
    pitchDeck: { isProvided: false },
    comprehensiveBusinessPlan: { isProvided: false },
    financialProjections3To5Years: { isProvided: false },
    ipEvidencePatentFiling: { isProvided: false },
    loisOffTakeAgreements: { isProvided: false },
    companyRegistrationBoardResolution: { isProvided: false },
  },
  declaration: {
    agreedToTerms: false,
    authorizedSignatoryName: emptyMultiLang(),
    authorizedSignatoryDesignation: emptyMultiLang(),
    signatureDate: "",
  },
});

const createInitialFiles = (): Record<string, File | null> => ({
  pitchDeck: null,
  comprehensiveBusinessPlan: null,
  financialProjections3To5Years: null,
  ipEvidencePatentFiling: null,
  loisOffTakeAgreements: null,
  companyRegistrationBoardResolution: null,
});

const InvestorMatchingV2Page: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<InvestorMatchingV2Payload>(createInitialPayload);
  const [attachmentFiles, setAttachmentFiles] = useState<Record<string, File | null>>(
    createInitialFiles
  );
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const {
    applicantProfile,
    technologyOverview,
    investmentProposal,
    marketOpportunity,
    attachments,
    declaration,
  } = formData;

  const currencyOptions = [
    { value: "LKR", label: t("formsV2.common.currencyLKR") },
    { value: "USD", label: t("formsV2.common.currencyUSD") },
  ];

  const updateFounder = (
    index: number,
    updater: (prev: InvestorFounderProfile) => InvestorFounderProfile
  ) => {
    setFormData((prev) => ({
      ...prev,
      applicantProfile: {
        ...prev.applicantProfile,
        keyFoundersTechLeadsProfile: prev.applicantProfile.keyFoundersTechLeadsProfile.map(
          (f, idx) => (idx === index ? updater(f) : f)
        ),
      },
    }));
  };

  const handleReset = () => {
    setFormData(createInitialPayload());
    setAttachmentFiles(createInitialFiles());
    setSignatureFile(null);
    setServerError(null);
    setSubmittedAppId(null);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const response = await ApplicationV2Api.submitInvestorMatchingApplication(formData, {
        attachmentFiles,
        authorizedSignatorySignatureFile: signatureFile,
      });
      setSubmittedAppId(response.data?.applicationId || "INVM-SUBMITTED");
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

  const fundUseTotal = [
    investmentProposal.fundUtilization.scalingManufacturingMachineryPercent,
    investmentProposal.fundUtilization.localRegionalRegulatoryCompliancePercent,
    investmentProposal.fundUtilization.internationalPatentProtectionIpPercent,
    investmentProposal.fundUtilization.marketEntryDistributionExportLogisticsPercent,
    investmentProposal.fundUtilization.workingCapitalTeamExpansionPercent,
  ].reduce<number>((acc, v) => acc + (Number(v) || 0), 0);

  const steps: WizardStepConfig[] = [
    {
      id: "step-applicant-profile",
      title: t("formsV2.investorMatching.steps.step1.title"),
      description: t("formsV2.investorMatching.steps.step1.description"),
      validate: () => {
        const errors: string[] = [];
        if (!hasMultiLangContent(applicantProfile.enterpriseName)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.enterpriseName"),
            })
          );
        }
        if (!applicantProfile.enterpriseType) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.enterpriseType"),
            })
          );
        }
        if (!hasMultiLangContent(applicantProfile.keyContactPersonNameAndDesignation)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.keyContactPersonNameAndDesignation"),
            })
          );
        }
        if (!hasMultiLangContent(applicantProfile.officialAddress)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.officialAddress"),
            })
          );
        }
        if (!applicantProfile.emailAndPhone?.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.emailAndPhone"),
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.investorMatching.sections.enterpriseInfo")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.investorMatching.fields.enterpriseName")}
                value={applicantProfile.enterpriseName}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    applicantProfile: { ...prev.applicantProfile, enterpriseName: val },
                  }))
                }
                required
              />
              <SelectField
                label={t("formsV2.investorMatching.fields.enterpriseType")}
                value={applicantProfile.enterpriseType}
                placeholder={t("formsV2.common.selectOption")}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    applicantProfile: {
                      ...prev.applicantProfile,
                      enterpriseType: val as EnterpriseType | "",
                    },
                  }))
                }
                options={(
                  [
                    "PRIVATE_LIMITED_COMPANY",
                    "UNIVERSITY_RESEARCH_SPIN_OFF",
                    "EARLY_STAGE_STARTUP_LONE_INNOVATOR",
                    "JOINT_VENTURE_ESTABLISHED_ENTERPRISE",
                  ] as const
                ).map((code) => ({
                  value: code,
                  label: t(`formsV2.investorMatching.enums.enterpriseType.${code}`),
                }))}
                required
              />
              <DateField
                label={t("formsV2.investorMatching.fields.incorporationDate")}
                value={applicantProfile.incorporationDate || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    applicantProfile: { ...prev.applicantProfile, incorporationDate: val },
                  }))
                }
              />
              <PlainTextField
                label={t("formsV2.investorMatching.fields.businessRegistrationNumber")}
                value={applicantProfile.businessRegistrationNumber || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    applicantProfile: {
                      ...prev.applicantProfile,
                      businessRegistrationNumber: val,
                    },
                  }))
                }
              />
            </div>

            <MultiLangField
              label={t("formsV2.investorMatching.fields.keyContactPersonNameAndDesignation")}
              value={applicantProfile.keyContactPersonNameAndDesignation}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  applicantProfile: {
                    ...prev.applicantProfile,
                    keyContactPersonNameAndDesignation: val,
                  },
                }))
              }
              required
            />
            <MultiLangField
              label={t("formsV2.investorMatching.fields.officialAddress")}
              value={applicantProfile.officialAddress}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  applicantProfile: { ...prev.applicantProfile, officialAddress: val },
                }))
              }
              multiline
              rows={2}
              required
            />
            <PlainTextField
              label={t("formsV2.investorMatching.fields.emailAndPhone")}
              value={applicantProfile.emailAndPhone || ""}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  applicantProfile: { ...prev.applicantProfile, emailAndPhone: val },
                }))
              }
              required
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.investorMatching.sections.foundersProfile")}>
            <div className="space-y-4">
              {applicantProfile.keyFoundersTechLeadsProfile.map((founder, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D050A] p-4 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-2">
                    <span className="text-sm font-bold text-[#6B1D4A] dark:text-[#FAD154]">
                      #{idx + 1}
                    </span>
                    {applicantProfile.keyFoundersTechLeadsProfile.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            applicantProfile: {
                              ...prev.applicantProfile,
                              keyFoundersTechLeadsProfile:
                                prev.applicantProfile.keyFoundersTechLeadsProfile.filter(
                                  (_, i) => i !== idx
                                ),
                            },
                          }))
                        }
                        className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                      >
                        {t("formsV2.investorMatching.fields.removeFounder")}
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <MultiLangField
                      label={t("formsV2.investorMatching.fields.founderName")}
                      value={founder.name}
                      onChange={(val) => updateFounder(idx, (cur) => ({ ...cur, name: val }))}
                    />
                    <MultiLangField
                      label={t("formsV2.investorMatching.fields.founderDesignation")}
                      value={founder.designation}
                      onChange={(val) =>
                        updateFounder(idx, (cur) => ({ ...cur, designation: val }))
                      }
                    />
                  </div>
                  <MultiLangField
                    label={t("formsV2.investorMatching.fields.founderQualifications")}
                    value={founder.qualifications}
                    onChange={(val) =>
                      updateFounder(idx, (cur) => ({ ...cur, qualifications: val }))
                    }
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    applicantProfile: {
                      ...prev.applicantProfile,
                      keyFoundersTechLeadsProfile: [
                        ...prev.applicantProfile.keyFoundersTechLeadsProfile,
                        {
                          name: emptyMultiLang(),
                          designation: emptyMultiLang(),
                          qualifications: emptyMultiLang(),
                        },
                      ],
                    },
                  }))
                }
                className="px-4 py-2 rounded-lg border border-[#6B1D4A] text-[#6B1D4A] dark:border-[#FAD154] dark:text-[#FAD154] text-sm font-semibold hover:bg-[#6B1D4A]/5 transition-colors"
              >
                {t("formsV2.investorMatching.fields.addFounder")}
              </button>
            </div>
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-technology-overview",
      title: t("formsV2.investorMatching.steps.step2.title"),
      description: t("formsV2.investorMatching.steps.step2.description"),
      validate: () => {
        const errors: string[] = [];
        if (!hasMultiLangContent(technologyOverview.rdTechnologyName)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.rdTechnologyName"),
            })
          );
        }
        if (!technologyOverview.targetSectorIndustry) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.targetSectorIndustry"),
            })
          );
        }
        if (
          technologyOverview.targetSectorIndustry === "OTHER" &&
          !hasMultiLangContent(technologyOverview.otherSectorIndustry)
        ) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.otherSectorIndustry"),
            })
          );
        }
        if (!technologyOverview.currentTechReadinessLevel) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.currentTechReadinessLevel"),
            })
          );
        }
        if (!technologyOverview.intellectualPropertyStatus) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.intellectualPropertyStatus"),
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.investorMatching.sections.technologyDetails")}>
            <MultiLangField
              label={t("formsV2.investorMatching.fields.rdTechnologyName")}
              value={technologyOverview.rdTechnologyName}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  technologyOverview: { ...prev.technologyOverview, rdTechnologyName: val },
                }))
              }
              required
            />
            <SelectField
              label={t("formsV2.investorMatching.fields.targetSectorIndustry")}
              value={technologyOverview.targetSectorIndustry}
              placeholder={t("formsV2.common.selectOption")}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  technologyOverview: {
                    ...prev.technologyOverview,
                    targetSectorIndustry: val as TargetSectorIndustry | "",
                  },
                }))
              }
              options={(
                [
                  "MEDICAL_DEVICES_HEALTH_BIO_TECH",
                  "AGRI_BIO_FOOD_TECH_PLANT_EXTRACTS",
                  "CLEAN_ENERGY_ENVIRONMENT_SUSTAINABILITY",
                  "ADVANCED_MATERIALS_CHEMICAL_TECH",
                  "ELECTRONICS_ICT_INDUSTRIAL_AUTOMATION",
                  "OTHER",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.investorMatching.enums.targetSectorIndustry.${code}`),
              }))}
              required
            />
            {technologyOverview.targetSectorIndustry === "OTHER" && (
              <MultiLangField
                label={t("formsV2.investorMatching.fields.otherSectorIndustry")}
                value={technologyOverview.otherSectorIndustry || emptyMultiLang()}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    technologyOverview: { ...prev.technologyOverview, otherSectorIndustry: val },
                  }))
                }
                required
              />
            )}
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.investorMatching.sections.ipAndTrl")}>
            <SelectField
              label={t("formsV2.investorMatching.fields.currentTechReadinessLevel")}
              value={technologyOverview.currentTechReadinessLevel}
              placeholder={t("formsV2.common.selectOption")}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  technologyOverview: {
                    ...prev.technologyOverview,
                    currentTechReadinessLevel: val as TechReadinessLevelV2 | "",
                  },
                }))
              }
              options={(
                [
                  "TRL_5_SYSTEM_PROTOTYPE_VALIDATED",
                  "TRL_6_PROTOTYPE_DEMONSTRATED_IN_RELEVANT_ENVIRONMENT",
                  "TRL_7_PRE_COMMERCIAL_PILOT_FULL_SCALE_PROTOTYPE",
                  "TRL_8_9_COMMERCIAL_LAUNCH_READY_FOR_MARKET_ENTRY",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.investorMatching.enums.currentTechReadinessLevel.${code}`),
              }))}
              required
            />
            <SelectField
              label={t("formsV2.investorMatching.fields.intellectualPropertyStatus")}
              value={technologyOverview.intellectualPropertyStatus}
              placeholder={t("formsV2.common.selectOption")}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  technologyOverview: {
                    ...prev.technologyOverview,
                    intellectualPropertyStatus: val as IntellectualPropertyStatusV2 | "",
                  },
                }))
              }
              options={(
                [
                  "PATENT_GRANTED",
                  "PATENT_PENDING_FILED",
                  "TRADE_SECRET",
                  "TECH_TRANSFER_LICENSING_AGREEMENT_IN_PLACE",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.investorMatching.enums.intellectualPropertyStatus.${code}`),
              }))}
              required
            />
            <MultiLangField
              label={t("formsV2.investorMatching.fields.ipRegistrationDetails")}
              value={technologyOverview.ipRegistrationDetails || emptyMultiLang()}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  technologyOverview: { ...prev.technologyOverview, ipRegistrationDetails: val },
                }))
              }
              multiline
              rows={3}
            />
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-investment-proposal",
      title: t("formsV2.investorMatching.steps.step3.title"),
      description: t("formsV2.investorMatching.steps.step3.description"),
      validate: () => {
        const errors: string[] = [];
        if (investmentProposal.targetInvestorProfile.length === 0) {
          errors.push(
            t("formsV2.common.validationSelectAtLeastOne", {
              field: t("formsV2.investorMatching.fields.targetInvestorProfile"),
            })
          );
        }
        if (
          investmentProposal.capitalRequirement.requestedCapitalAmount === "" ||
          Number(investmentProposal.capitalRequirement.requestedCapitalAmount) <= 0
        ) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.requestedCapitalAmount"),
            })
          );
        }
        if (investmentProposal.proposedInvestmentStructure.length === 0) {
          errors.push(
            t("formsV2.common.validationSelectAtLeastOne", {
              field: t("formsV2.investorMatching.fields.proposedInvestmentStructure"),
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.investorMatching.sections.investorTargeting")}>
            <MultiSelectCheckboxGroup
              label={t("formsV2.investorMatching.fields.targetInvestorProfile")}
              selectedValues={investmentProposal.targetInvestorProfile}
              onChange={(next) =>
                setFormData((prev) => ({
                  ...prev,
                  investmentProposal: {
                    ...prev.investmentProposal,
                    targetInvestorProfile: next as TargetInvestorProfileOption[],
                  },
                }))
              }
              options={(
                [
                  "LOCAL_STRATEGIC_INSTITUTIONAL_INVESTOR",
                  "FOREIGN_FDI_INTERNATIONAL_VENTURE_CAPITAL",
                  "ANGEL_INVESTOR_HNWI_NETWORK",
                  "JOINT_VENTURE_CONTRACT_MANUFACTURING_PARTNER",
                  "TECH_TRANSFER_INTERNATIONAL_LICENSING_PARTNER",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.investorMatching.enums.targetInvestorProfile.${code}`),
              }))}
              required
            />

            <MultiSelectCheckboxGroup
              label={t("formsV2.investorMatching.fields.proposedInvestmentStructure")}
              selectedValues={investmentProposal.proposedInvestmentStructure}
              onChange={(next) =>
                setFormData((prev) => ({
                  ...prev,
                  investmentProposal: {
                    ...prev.investmentProposal,
                    proposedInvestmentStructure: next as ProposedInvestmentStructureOption[],
                  },
                }))
              }
              options={(
                [
                  "DIRECT_EQUITY_PURCHASE_STAKE_SALE",
                  "CONVERTIBLE_NOTE_SAFE",
                  "JOINT_VENTURE_BOT",
                  "ROYALTY_LICENSING_FEE_AGREEMENT",
                  "CO_DEVELOPMENT_DISTRIBUTION_PARTNERSHIP",
                ] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.investorMatching.enums.proposedInvestmentStructure.${code}`),
              }))}
              required
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.investorMatching.sections.capitalRequirement")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <NumberField
                label={t("formsV2.investorMatching.fields.requestedCapitalAmount")}
                value={investmentProposal.capitalRequirement.requestedCapitalAmount ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    investmentProposal: {
                      ...prev.investmentProposal,
                      capitalRequirement: {
                        ...prev.investmentProposal.capitalRequirement,
                        requestedCapitalAmount: val,
                      },
                    },
                  }))
                }
                required
              />
              <SelectField
                label={t("formsV2.investorMatching.fields.requestedCapitalCurrency")}
                value={investmentProposal.capitalRequirement.requestedCapitalCurrency}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    investmentProposal: {
                      ...prev.investmentProposal,
                      capitalRequirement: {
                        ...prev.investmentProposal.capitalRequirement,
                        requestedCapitalCurrency: val as CurrencyCode,
                      },
                    },
                  }))
                }
                options={currencyOptions}
              />
              <NumberField
                label={t("formsV2.investorMatching.fields.valuationEquityOfferingPercentage")}
                max={100}
                value={investmentProposal.capitalRequirement.valuationEquityOfferingPercentage ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    investmentProposal: {
                      ...prev.investmentProposal,
                      capitalRequirement: {
                        ...prev.investmentProposal.capitalRequirement,
                        valuationEquityOfferingPercentage: val,
                      },
                    },
                  }))
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <NumberField
                  label={t("formsV2.investorMatching.fields.valuationEquityOfferingAmount")}
                  value={investmentProposal.capitalRequirement.valuationEquityOfferingAmount ?? ""}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      investmentProposal: {
                        ...prev.investmentProposal,
                        capitalRequirement: {
                          ...prev.investmentProposal.capitalRequirement,
                          valuationEquityOfferingAmount: val,
                        },
                      },
                    }))
                  }
                />
                <SelectField
                  label={t("formsV2.investorMatching.fields.valuationEquityOfferingCurrency")}
                  value={investmentProposal.capitalRequirement.valuationEquityOfferingCurrency}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      investmentProposal: {
                        ...prev.investmentProposal,
                        capitalRequirement: {
                          ...prev.investmentProposal.capitalRequirement,
                          valuationEquityOfferingCurrency: val as CurrencyCode,
                        },
                      },
                    }))
                  }
                  options={currencyOptions}
                />
              </div>
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.investorMatching.sections.fundUtilization")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(
                [
                  "scalingManufacturingMachineryPercent",
                  "localRegionalRegulatoryCompliancePercent",
                  "internationalPatentProtectionIpPercent",
                  "marketEntryDistributionExportLogisticsPercent",
                  "workingCapitalTeamExpansionPercent",
                ] as const
              ).map((key) => (
                <NumberField
                  key={key}
                  label={t(`formsV2.investorMatching.fields.${key}`)}
                  max={100}
                  value={investmentProposal.fundUtilization[key] ?? ""}
                  onChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      investmentProposal: {
                        ...prev.investmentProposal,
                        fundUtilization: {
                          ...prev.investmentProposal.fundUtilization,
                          [key]: val,
                        },
                      },
                    }))
                  }
                />
              ))}
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 pt-2">
              {t("formsV2.investorMatching.fields.fundUtilizationTotal")}: {fundUseTotal}%
            </p>
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-market-opportunity",
      title: t("formsV2.investorMatching.steps.step4.title"),
      description: t("formsV2.investorMatching.steps.step4.description"),
      validate: () => {
        const errors: string[] = [];
        if (!hasMultiLangContent(marketOpportunity.coreValuePrepositionAndCompetitiveAdvantage)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t(
                "formsV2.investorMatching.fields.coreValuePrepositionAndCompetitiveAdvantage"
              ),
            })
          );
        }
        if (marketOpportunity.marketPotentialAndProjections.targetGeographicMarket.length === 0) {
          errors.push(
            t("formsV2.common.validationSelectAtLeastOne", {
              field: t("formsV2.investorMatching.fields.targetGeographicMarket"),
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.investorMatching.sections.valueProposition")}>
            <MultiLangField
              label={t(
                "formsV2.investorMatching.fields.coreValuePrepositionAndCompetitiveAdvantage"
              )}
              value={marketOpportunity.coreValuePrepositionAndCompetitiveAdvantage}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  marketOpportunity: {
                    ...prev.marketOpportunity,
                    coreValuePrepositionAndCompetitiveAdvantage: val,
                  },
                }))
              }
              multiline
              rows={4}
              required
            />
            <MultiLangField
              label={t("formsV2.investorMatching.fields.currentTractionAndCommercialValidation")}
              value={marketOpportunity.currentTractionAndCommercialValidation || emptyMultiLang()}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  marketOpportunity: {
                    ...prev.marketOpportunity,
                    currentTractionAndCommercialValidation: val,
                  },
                }))
              }
              multiline
              rows={3}
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.investorMatching.sections.marketProjections")}>
            <MultiSelectCheckboxGroup
              label={t("formsV2.investorMatching.fields.targetGeographicMarket")}
              selectedValues={
                marketOpportunity.marketPotentialAndProjections.targetGeographicMarket
              }
              onChange={(next) =>
                setFormData((prev) => ({
                  ...prev,
                  marketOpportunity: {
                    ...prev.marketOpportunity,
                    marketPotentialAndProjections: {
                      ...prev.marketOpportunity.marketPotentialAndProjections,
                      targetGeographicMarket: next as TargetGeographicMarketOption[],
                    },
                  },
                }))
              }
              options={(
                ["LOCAL_SRI_LANKA", "REGIONAL_SOUTH_ASIA", "GLOBAL"] as const
              ).map((code) => ({
                value: code,
                label: t(`formsV2.investorMatching.enums.targetGeographicMarket.${code}`),
              }))}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <NumberField
                label={t("formsV2.investorMatching.fields.tamSamMarketSizeUSD")}
                value={marketOpportunity.marketPotentialAndProjections.tamSamMarketSizeUSD ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketOpportunity: {
                      ...prev.marketOpportunity,
                      marketPotentialAndProjections: {
                        ...prev.marketOpportunity.marketPotentialAndProjections,
                        tamSamMarketSizeUSD: val,
                      },
                    },
                  }))
                }
              />
              <NumberField
                label={t("formsV2.investorMatching.fields.expectedExportRevenueAnnualUSD")}
                value={
                  marketOpportunity.marketPotentialAndProjections.expectedExportRevenueAnnualUSD ??
                  ""
                }
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketOpportunity: {
                      ...prev.marketOpportunity,
                      marketPotentialAndProjections: {
                        ...prev.marketOpportunity.marketPotentialAndProjections,
                        expectedExportRevenueAnnualUSD: val,
                      },
                    },
                  }))
                }
              />

              <NumberField
                label={t("formsV2.investorMatching.fields.expectedRevenueYear1")}
                value={marketOpportunity.marketPotentialAndProjections.expectedRevenueYear1 ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketOpportunity: {
                      ...prev.marketOpportunity,
                      marketPotentialAndProjections: {
                        ...prev.marketOpportunity.marketPotentialAndProjections,
                        expectedRevenueYear1: val,
                      },
                    },
                  }))
                }
              />
              <SelectField
                label={t("formsV2.investorMatching.fields.expectedRevenueYear1Currency")}
                value={marketOpportunity.marketPotentialAndProjections.expectedRevenueYear1Currency}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketOpportunity: {
                      ...prev.marketOpportunity,
                      marketPotentialAndProjections: {
                        ...prev.marketOpportunity.marketPotentialAndProjections,
                        expectedRevenueYear1Currency: val as CurrencyCode,
                      },
                    },
                  }))
                }
                options={currencyOptions}
              />

              <NumberField
                label={t("formsV2.investorMatching.fields.expectedRevenueYear3")}
                value={marketOpportunity.marketPotentialAndProjections.expectedRevenueYear3 ?? ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketOpportunity: {
                      ...prev.marketOpportunity,
                      marketPotentialAndProjections: {
                        ...prev.marketOpportunity.marketPotentialAndProjections,
                        expectedRevenueYear3: val,
                      },
                    },
                  }))
                }
              />
              <SelectField
                label={t("formsV2.investorMatching.fields.expectedRevenueYear3Currency")}
                value={marketOpportunity.marketPotentialAndProjections.expectedRevenueYear3Currency}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketOpportunity: {
                      ...prev.marketOpportunity,
                      marketPotentialAndProjections: {
                        ...prev.marketOpportunity.marketPotentialAndProjections,
                        expectedRevenueYear3Currency: val as CurrencyCode,
                      },
                    },
                  }))
                }
                options={currencyOptions}
              />

              <NumberField
                label={t("formsV2.investorMatching.fields.expectedImportSubstitutionValue")}
                value={
                  marketOpportunity.marketPotentialAndProjections
                    .expectedImportSubstitutionValue ?? ""
                }
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketOpportunity: {
                      ...prev.marketOpportunity,
                      marketPotentialAndProjections: {
                        ...prev.marketOpportunity.marketPotentialAndProjections,
                        expectedImportSubstitutionValue: val,
                      },
                    },
                  }))
                }
              />
              <SelectField
                label={t(
                  "formsV2.investorMatching.fields.expectedImportSubstitutionValueCurrency"
                )}
                value={
                  marketOpportunity.marketPotentialAndProjections
                    .expectedImportSubstitutionValueCurrency
                }
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketOpportunity: {
                      ...prev.marketOpportunity,
                      marketPotentialAndProjections: {
                        ...prev.marketOpportunity.marketPotentialAndProjections,
                        expectedImportSubstitutionValueCurrency: val as CurrencyCode,
                      },
                    },
                  }))
                }
                options={currencyOptions}
              />
            </div>
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-attachments-declaration",
      title: t("formsV2.investorMatching.steps.step5.title"),
      description: t("formsV2.investorMatching.steps.step5.description"),
      validate: () => {
        const errors: string[] = [];
        if (!hasMultiLangContent(declaration.authorizedSignatoryName)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.authorizedSignatoryName"),
            })
          );
        }
        if (!hasMultiLangContent(declaration.authorizedSignatoryDesignation)) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.investorMatching.fields.authorizedSignatoryDesignation"),
            })
          );
        }
        if (!declaration.agreedToTerms) {
          errors.push(t("formsV2.common.validationAgreeTerms"));
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.investorMatching.sections.attachmentsSection")}>
            <div className="space-y-4">
              {ATTACHMENT_KEYS.map((key) => (
                <div key={key} className="space-y-2">
                  <SingleFileUploadField
                    label={t(`formsV2.investorMatching.fields.${key}`)}
                    file={attachmentFiles[key]}
                    onChange={(file) => {
                      setAttachmentFiles((prev) => ({ ...prev, [key]: file }));
                      setFormData((prev) => ({
                        ...prev,
                        attachments: {
                          ...prev.attachments,
                          [key]: {
                            ...prev.attachments[key],
                            isProvided: Boolean(file),
                          },
                        },
                      }));
                    }}
                  />
                  <CheckboxField
                    label={`${t(`formsV2.investorMatching.fields.${key}`)} — ${t("formsV2.common.providedCheckbox")}`}
                    checked={attachments[key].isProvided}
                    onChange={(checked) =>
                      setFormData((prev) => ({
                        ...prev,
                        attachments: {
                          ...prev.attachments,
                          [key]: {
                            ...prev.attachments[key],
                            isProvided: checked,
                          },
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.investorMatching.sections.declarationSection")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <MultiLangField
                label={t("formsV2.investorMatching.fields.authorizedSignatoryName")}
                value={declaration.authorizedSignatoryName}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    declaration: { ...prev.declaration, authorizedSignatoryName: val },
                  }))
                }
                required
              />
              <MultiLangField
                label={t("formsV2.investorMatching.fields.authorizedSignatoryDesignation")}
                value={declaration.authorizedSignatoryDesignation}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    declaration: { ...prev.declaration, authorizedSignatoryDesignation: val },
                  }))
                }
                required
              />
              <DateField
                label={t("formsV2.investorMatching.fields.signatureDate")}
                value={declaration.signatureDate || ""}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    declaration: { ...prev.declaration, signatureDate: val },
                  }))
                }
              />
            </div>

            <SingleFileUploadField
              label={t("formsV2.investorMatching.fields.authorizedSignatorySignatureUrl")}
              file={signatureFile}
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={setSignatureFile}
            />

            <CheckboxField
              label={t("formsV2.investorMatching.fields.agreedToTerms")}
              checked={declaration.agreedToTerms}
              onChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  declaration: { ...prev.declaration, agreedToTerms: checked },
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
      title={t("formsV2.investorMatching.pageTitle")}
      subtitle={t("formsV2.investorMatching.pageSubtitle")}
      steps={steps}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      serverError={serverError}
      submittedApplicationId={submittedAppId}
      onResetForm={handleReset}
    />
  );
};

export default InvestorMatchingV2Page;
