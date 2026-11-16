import instance from "../config/AxiosInstance";
import BASE_URL from "../config/ApiConfig";

const V2_BASE_URL = `${(BASE_URL || "").replace(/\/api\/v1\/?$/, "")}/api/v2`;

export interface MultiLangText {
  en?: string;
  si?: string;
  ta?: string;
}

export interface DocumentFieldState {
  isProvided: boolean;
  fileUrl?: string | null;
}

export interface MultiDocumentFieldState {
  isProvided: boolean;
  fileUrls?: string[];
}

export interface ApplicationV2CreateResponse {
  status: boolean;
  message: string;
  data: {
    _id: string;
    applicationId: string;
    applicationStatus: string;
    [key: string]: unknown;
  };
}

// ---------- Commercialization Application Types ----------

export interface CommercializationMilestoneTranche {
  trancheNumber: MultiLangText;
  expectedFundPercentage?: number | string;
  maximumAmount?: number | string;
  milestonesAndExpectedKPIs: MultiLangText;
}

export interface CommercializationApplicationPayload {
  sectionA1_projectDetails: {
    projectName: MultiLangText;
    briefDescriptionOfInnovation: MultiLangText;
    applyingInstitutionName: MultiLangText;
    institutionAddress: MultiLangText;
    institutionNature: {
      isGovernmentInstitution: boolean;
      isUniversityOrHigherEd: boolean;
      isResearchInstitution: boolean;
      isPrivateCompany: boolean;
      isStartup: boolean;
      isOther: boolean;
      otherDescription?: MultiLangText;
    };
    businessRegistrationNumber?: string;
    taxIdentificationNumber?: string;
    principalInvestigator: {
      name: MultiLangText;
      designation: MultiLangText;
      telephoneNumber?: string;
      emailAddress?: string;
    };
    applicationCoordinatingOfficer: {
      name: MultiLangText;
      designation: MultiLangText;
      telephoneNumber?: string;
      emailAddress?: string;
    };
    projectImplementationLocation: MultiLangText;
  };
  sectionB_trlAndMinimumQualifications: {
    rndMethodologyFollowed: boolean;
    prototypeCreatedAndTested: boolean;
    pilotProjectSuccessfullyCompleted: boolean;
    projectIsTrl6OrHigher: boolean;
  };
  sectionC_documentsChecklist: {
    technicalAndScientificMerit: {
      detailedProjectProposal: boolean;
      proofOfConceptData: boolean;
      freedomToOperate: boolean;
      cvsAndSkillsOfTeam: boolean;
      technicalSpecsAndDiagrams: boolean;
      researchResultsAndCertificates: boolean;
    };
    commercializationAndMarketPotential: {
      businessAndCommercializationPlan: boolean;
      marketAnalysis: boolean;
      scalingRoadmap: boolean;
    };
    bankConfirmationAndFinancialDoc: {
      bankConfirmation: boolean;
      financialStatementsAndETF_EPF: boolean;
      budgetBreakdown: boolean;
      threeQuotationsForCapEx: boolean;
      fiveYearFinancialProjections: boolean;
      coFundingEvidence: boolean;
    };
    legalAndRegulatoryCompliance: {
      institutionalRegistrationDocs: boolean;
      certifiedOrganizationalStructureAndTIN: boolean;
      regulatoryPathwayAndApproval: boolean;
      declarationsOfComplianceAndRights: boolean;
      utilityBillsLeaseDeedSurvey: boolean;
    };
  };
  sectionD_financialProvisionsSummary: {
    totalEstimatedProjectCost?: number | string;
    expectedFinancialProvisionFromNIRDC?: number | string;
    provisionsFromOtherSources?: number | string;
    applicantInstitutionContribution?: number | string;
  };
  sectionE_milestoneDisbursementPlan: CommercializationMilestoneTranche[];
  sectionF_declarationsAndSignatures: {
    principalInvestigatorDeclaration: {
      name: MultiLangText;
      designation: MultiLangText;
      isSigned: boolean;
      dateSigned?: string;
    };
    headOfInstitutionApproval: {
      name: MultiLangText;
      designation: MultiLangText;
      isSignedAndSealed: boolean;
      dateSigned?: string;
    };
  };
}

export interface CommercializationRequiredDocItem {
  documentType: MultiLangText;
  file: File | null;
}

// ---------- Investor Matching V2 Types ----------

export type EnterpriseType =
  | "PRIVATE_LIMITED_COMPANY"
  | "UNIVERSITY_RESEARCH_SPIN_OFF"
  | "EARLY_STAGE_STARTUP_LONE_INNOVATOR"
  | "JOINT_VENTURE_ESTABLISHED_ENTERPRISE";

export type TargetSectorIndustry =
  | "MEDICAL_DEVICES_HEALTH_BIO_TECH"
  | "AGRI_BIO_FOOD_TECH_PLANT_EXTRACTS"
  | "CLEAN_ENERGY_ENVIRONMENT_SUSTAINABILITY"
  | "ADVANCED_MATERIALS_CHEMICAL_TECH"
  | "ELECTRONICS_ICT_INDUSTRIAL_AUTOMATION"
  | "OTHER";

export type TechReadinessLevelV2 =
  | "TRL_5_SYSTEM_PROTOTYPE_VALIDATED"
  | "TRL_6_PROTOTYPE_DEMONSTRATED_IN_RELEVANT_ENVIRONMENT"
  | "TRL_7_PRE_COMMERCIAL_PILOT_FULL_SCALE_PROTOTYPE"
  | "TRL_8_9_COMMERCIAL_LAUNCH_READY_FOR_MARKET_ENTRY";

export type IntellectualPropertyStatusV2 =
  | "PATENT_GRANTED"
  | "PATENT_PENDING_FILED"
  | "TRADE_SECRET"
  | "TECH_TRANSFER_LICENSING_AGREEMENT_IN_PLACE";

export type TargetInvestorProfileOption =
  | "LOCAL_STRATEGIC_INSTITUTIONAL_INVESTOR"
  | "FOREIGN_FDI_INTERNATIONAL_VENTURE_CAPITAL"
  | "ANGEL_INVESTOR_HNWI_NETWORK"
  | "JOINT_VENTURE_CONTRACT_MANUFACTURING_PARTNER"
  | "TECH_TRANSFER_INTERNATIONAL_LICENSING_PARTNER";

export type ProposedInvestmentStructureOption =
  | "DIRECT_EQUITY_PURCHASE_STAKE_SALE"
  | "CONVERTIBLE_NOTE_SAFE"
  | "JOINT_VENTURE_BOT"
  | "ROYALTY_LICENSING_FEE_AGREEMENT"
  | "CO_DEVELOPMENT_DISTRIBUTION_PARTNERSHIP";

export type TargetGeographicMarketOption =
  | "LOCAL_SRI_LANKA"
  | "REGIONAL_SOUTH_ASIA"
  | "GLOBAL";

export type CurrencyCode = "LKR" | "USD";

export interface InvestorFounderProfile {
  name: MultiLangText;
  designation: MultiLangText;
  qualifications: MultiLangText;
}

export interface InvestorMatchingV2Payload {
  applicantProfile: {
    enterpriseName: MultiLangText;
    enterpriseType: EnterpriseType | "";
    incorporationDate?: string;
    businessRegistrationNumber?: string;
    keyContactPersonNameAndDesignation: MultiLangText;
    officialAddress: MultiLangText;
    emailAndPhone?: string;
    keyFoundersTechLeadsProfile: InvestorFounderProfile[];
  };
  technologyOverview: {
    rdTechnologyName: MultiLangText;
    targetSectorIndustry: TargetSectorIndustry | "";
    otherSectorIndustry?: MultiLangText;
    currentTechReadinessLevel: TechReadinessLevelV2 | "";
    intellectualPropertyStatus: IntellectualPropertyStatusV2 | "";
    ipRegistrationDetails?: MultiLangText;
  };
  investmentProposal: {
    targetInvestorProfile: TargetInvestorProfileOption[];
    capitalRequirement: {
      requestedCapitalAmount?: number | string;
      requestedCapitalCurrency: CurrencyCode;
      valuationEquityOfferingPercentage?: number | string;
      valuationEquityOfferingAmount?: number | string;
      valuationEquityOfferingCurrency: CurrencyCode;
    };
    proposedInvestmentStructure: ProposedInvestmentStructureOption[];
    fundUtilization: {
      scalingManufacturingMachineryPercent?: number | string;
      localRegionalRegulatoryCompliancePercent?: number | string;
      internationalPatentProtectionIpPercent?: number | string;
      marketEntryDistributionExportLogisticsPercent?: number | string;
      workingCapitalTeamExpansionPercent?: number | string;
    };
  };
  marketOpportunity: {
    coreValuePrepositionAndCompetitiveAdvantage: MultiLangText;
    marketPotentialAndProjections: {
      targetGeographicMarket: TargetGeographicMarketOption[];
      tamSamMarketSizeUSD?: number | string;
      expectedRevenueYear1?: number | string;
      expectedRevenueYear1Currency: CurrencyCode;
      expectedRevenueYear3?: number | string;
      expectedRevenueYear3Currency: CurrencyCode;
      expectedExportRevenueAnnualUSD?: number | string;
      expectedImportSubstitutionValue?: number | string;
      expectedImportSubstitutionValueCurrency: CurrencyCode;
    };
    currentTractionAndCommercialValidation?: MultiLangText;
  };
  attachments: {
    pitchDeck: DocumentFieldState;
    comprehensiveBusinessPlan: DocumentFieldState;
    financialProjections3To5Years: DocumentFieldState;
    ipEvidencePatentFiling: DocumentFieldState;
    loisOffTakeAgreements: DocumentFieldState;
    companyRegistrationBoardResolution: DocumentFieldState;
  };
  declaration: {
    agreedToTerms: boolean;
    authorizedSignatoryName: MultiLangText;
    authorizedSignatoryDesignation: MultiLangText;
    signatureDate?: string;
  };
}

// ---------- R&D Application V2 Types ----------

export type RndInstitutionType =
  | "GOVERNMENT"
  | "UNIVERSITY"
  | "RESEARCH_INSTITUTE"
  | "PRIVATE_COMPANY"
  | "STARTUP"
  | "OTHER";

export type RndProjectCategory = "CATEGORY_01" | "CATEGORY_02";

export interface RndApplicationV2Payload {
  projectDetails: {
    projectName: MultiLangText;
    innovationDescription: MultiLangText;
    institutionName: MultiLangText;
    institutionAddress: MultiLangText;
    institutionType: RndInstitutionType | "";
    otherInstitutionType?: MultiLangText;
    projectCategory: RndProjectCategory | "";
    businessRegistrationNumber?: string;
    taxIdentificationNumber?: string;
    implementationLocation: MultiLangText;
  };
  personnel: {
    principalInvestigator: {
      name: MultiLangText;
      designation: MultiLangText;
      phone?: string;
      email?: string;
    };
    coordinatingOfficer: {
      name: MultiLangText;
      designation: MultiLangText;
      phone?: string;
      email?: string;
    };
  };
  documents: {
    technical: {
      innovationDescription: DocumentFieldState;
      methodology: DocumentFieldState;
      qualifications: DocumentFieldState;
      commercializationPlan: DocumentFieldState;
      expenditurePlan: DocumentFieldState;
      milestonePlan: DocumentFieldState;
      technicalSpecs: DocumentFieldState;
      prototypesMedia: MultiDocumentFieldState;
      legalDocuments: DocumentFieldState;
      validationReports: DocumentFieldState;
      researchData: DocumentFieldState;
      patentsIP: DocumentFieldState;
      qualityStandards: DocumentFieldState;
    };
    financialAndMarketing: {
      marketingPlan: DocumentFieldState;
      profitAndLoss: DocumentFieldState;
      cashFlow: DocumentFieldState;
      balanceSheet: DocumentFieldState;
      questionnaire: DocumentFieldState;
      businessRegistrationCert: DocumentFieldState;
      organizationalStructure: DocumentFieldState;
      taxDocs: DocumentFieldState;
      cribReport: DocumentFieldState;
      auditedFinancials: DocumentFieldState;
      etfReports: DocumentFieldState;
      epfReports: DocumentFieldState;
      utilityBills: DocumentFieldState;
      leaseAgreement: DocumentFieldState;
      deedAndSurveyPlan: DocumentFieldState;
    };
  };
  financialSummary: {
    totalEstimatedCost: number | string;
    requestedFundNIRDC: number | string;
    fundsFromOtherSources?: number | string;
    applicantContribution?: number | string;
  };
  declarations: {
    agreedToTerms: boolean;
    piSignerName?: string;
    piSignatureDate?: string;
    headOfInstituteSignerName?: string;
    headOfInstituteSignatureDate?: string;
  };
}

// ---------- Sanitization & Helper Functions ----------

const toOptionalNumber = (val: number | string | undefined): number | undefined => {
  if (val === undefined || val === null || val === "") return undefined;
  const parsed = Number(val);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const toOptionalString = (val: string | undefined): string | undefined => {
  if (val === undefined || val === null) return undefined;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const sanitizeMultiLang = (val?: MultiLangText): MultiLangText => ({
  en: val?.en?.trim() || "",
  si: val?.si?.trim() || "",
  ta: val?.ta?.trim() || "",
});

const callV2 = async <T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  endpoint: string,
  data?: unknown
): Promise<T> => {
  const response = await instance.request<T>({
    baseURL: V2_BASE_URL,
    method,
    url: endpoint,
    data,
    timeout: data instanceof FormData ? 600000 : undefined,
  });
  return response.data;
};

const ApplicationV2Api = {
  getCommercializationGuidelinesStatus: async () =>
    callV2<{ status: boolean; data: { isReadGuidelines: boolean } }>(
      "GET",
      "/commercialization-applications/guidelines-status"
    ),

  updateCommercializationGuidelinesStatus: async (isReadGuidelines: boolean) =>
    callV2<{ status: boolean; message?: string; data: { isReadGuidelines: boolean } }>(
      "PATCH",
      "/commercialization-applications/guidelines-status",
      { isReadGuidelines }
    ),

  submitCommercializationApplication: async (
    payload: CommercializationApplicationPayload,
    requiredDocs: CommercializationRequiredDocItem[]
  ): Promise<ApplicationV2CreateResponse> => {
    const cleanedPayload = {
      sectionA1_projectDetails: {
        projectName: sanitizeMultiLang(payload.sectionA1_projectDetails.projectName),
        briefDescriptionOfInnovation: sanitizeMultiLang(
          payload.sectionA1_projectDetails.briefDescriptionOfInnovation
        ),
        applyingInstitutionName: sanitizeMultiLang(
          payload.sectionA1_projectDetails.applyingInstitutionName
        ),
        institutionAddress: sanitizeMultiLang(
          payload.sectionA1_projectDetails.institutionAddress
        ),
        institutionNature: {
          ...payload.sectionA1_projectDetails.institutionNature,
          otherDescription: sanitizeMultiLang(
            payload.sectionA1_projectDetails.institutionNature.otherDescription
          ),
        },
        businessRegistrationNumber: toOptionalString(
          payload.sectionA1_projectDetails.businessRegistrationNumber
        ),
        taxIdentificationNumber: toOptionalString(
          payload.sectionA1_projectDetails.taxIdentificationNumber
        ),
        principalInvestigator: {
          name: sanitizeMultiLang(payload.sectionA1_projectDetails.principalInvestigator.name),
          designation: sanitizeMultiLang(
            payload.sectionA1_projectDetails.principalInvestigator.designation
          ),
          telephoneNumber: toOptionalString(
            payload.sectionA1_projectDetails.principalInvestigator.telephoneNumber
          ),
          emailAddress: toOptionalString(
            payload.sectionA1_projectDetails.principalInvestigator.emailAddress
          ),
        },
        applicationCoordinatingOfficer: {
          name: sanitizeMultiLang(
            payload.sectionA1_projectDetails.applicationCoordinatingOfficer.name
          ),
          designation: sanitizeMultiLang(
            payload.sectionA1_projectDetails.applicationCoordinatingOfficer.designation
          ),
          telephoneNumber: toOptionalString(
            payload.sectionA1_projectDetails.applicationCoordinatingOfficer.telephoneNumber
          ),
          emailAddress: toOptionalString(
            payload.sectionA1_projectDetails.applicationCoordinatingOfficer.emailAddress
          ),
        },
        projectImplementationLocation: sanitizeMultiLang(
          payload.sectionA1_projectDetails.projectImplementationLocation
        ),
      },
      sectionB_trlAndMinimumQualifications: payload.sectionB_trlAndMinimumQualifications,
      sectionC_documentsChecklist: payload.sectionC_documentsChecklist,
      sectionD_financialProvisionsSummary: {
        totalEstimatedProjectCost: toOptionalNumber(
          payload.sectionD_financialProvisionsSummary.totalEstimatedProjectCost
        ),
        expectedFinancialProvisionFromNIRDC: toOptionalNumber(
          payload.sectionD_financialProvisionsSummary.expectedFinancialProvisionFromNIRDC
        ),
        provisionsFromOtherSources: toOptionalNumber(
          payload.sectionD_financialProvisionsSummary.provisionsFromOtherSources
        ),
        applicantInstitutionContribution: toOptionalNumber(
          payload.sectionD_financialProvisionsSummary.applicantInstitutionContribution
        ),
      },
      sectionE_milestoneDisbursementPlan: payload.sectionE_milestoneDisbursementPlan.map(
        (tranche) => ({
          trancheNumber: sanitizeMultiLang(tranche.trancheNumber),
          expectedFundPercentage: toOptionalNumber(tranche.expectedFundPercentage),
          maximumAmount: toOptionalNumber(tranche.maximumAmount),
          milestonesAndExpectedKPIs: sanitizeMultiLang(tranche.milestonesAndExpectedKPIs),
        })
      ),
      sectionF_declarationsAndSignatures: {
        principalInvestigatorDeclaration: {
          name: sanitizeMultiLang(
            payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.name
          ),
          designation: sanitizeMultiLang(
            payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.designation
          ),
          isSigned:
            payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.isSigned,
          ...(toOptionalString(
            payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.dateSigned
          )
            ? {
                dateSigned: toOptionalString(
                  payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration
                    .dateSigned
                ),
              }
            : {}),
        },
        headOfInstitutionApproval: {
          name: sanitizeMultiLang(
            payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.name
          ),
          designation: sanitizeMultiLang(
            payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.designation
          ),
          isSignedAndSealed:
            payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.isSignedAndSealed,
          ...(toOptionalString(
            payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.dateSigned
          )
            ? {
                dateSigned: toOptionalString(
                  payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.dateSigned
                ),
              }
            : {}),
        },
      },
    };

    const formData = new FormData();
    formData.append("data", JSON.stringify(cleanedPayload));

    const validDocs = requiredDocs.filter((doc) => doc.file !== null);
    if (validDocs.length > 0) {
      formData.append(
        "requiredDocumentTypes",
        JSON.stringify(validDocs.map((doc) => sanitizeMultiLang(doc.documentType)))
      );
      validDocs.forEach((doc) => {
        if (doc.file) {
          formData.append("requiredDocuments", doc.file);
        }
      });
    }

    return callV2<ApplicationV2CreateResponse>(
      "POST",
      "/commercialization-applications/create",
      formData
    );
  },

  submitInvestorMatchingApplication: async (
    payload: InvestorMatchingV2Payload,
    files: {
      attachmentFiles: Record<string, File | null>;
      authorizedSignatorySignatureFile: File | null;
    }
  ): Promise<ApplicationV2CreateResponse> => {
    const cleanedPayload = {
      applicantProfile: {
        enterpriseName: sanitizeMultiLang(payload.applicantProfile.enterpriseName),
        ...(payload.applicantProfile.enterpriseType
          ? { enterpriseType: payload.applicantProfile.enterpriseType }
          : {}),
        ...(toOptionalString(payload.applicantProfile.incorporationDate)
          ? { incorporationDate: toOptionalString(payload.applicantProfile.incorporationDate) }
          : {}),
        businessRegistrationNumber: toOptionalString(
          payload.applicantProfile.businessRegistrationNumber
        ),
        keyContactPersonNameAndDesignation: sanitizeMultiLang(
          payload.applicantProfile.keyContactPersonNameAndDesignation
        ),
        officialAddress: sanitizeMultiLang(payload.applicantProfile.officialAddress),
        emailAndPhone: toOptionalString(payload.applicantProfile.emailAndPhone),
        keyFoundersTechLeadsProfile: payload.applicantProfile.keyFoundersTechLeadsProfile.map(
          (founder) => ({
            name: sanitizeMultiLang(founder.name),
            designation: sanitizeMultiLang(founder.designation),
            qualifications: sanitizeMultiLang(founder.qualifications),
          })
        ),
      },
      technologyOverview: {
        rdTechnologyName: sanitizeMultiLang(payload.technologyOverview.rdTechnologyName),
        ...(payload.technologyOverview.targetSectorIndustry
          ? { targetSectorIndustry: payload.technologyOverview.targetSectorIndustry }
          : {}),
        otherSectorIndustry: sanitizeMultiLang(payload.technologyOverview.otherSectorIndustry),
        ...(payload.technologyOverview.currentTechReadinessLevel
          ? { currentTechReadinessLevel: payload.technologyOverview.currentTechReadinessLevel }
          : {}),
        ...(payload.technologyOverview.intellectualPropertyStatus
          ? { intellectualPropertyStatus: payload.technologyOverview.intellectualPropertyStatus }
          : {}),
        ipRegistrationDetails: sanitizeMultiLang(payload.technologyOverview.ipRegistrationDetails),
      },
      investmentProposal: {
        targetInvestorProfile: payload.investmentProposal.targetInvestorProfile,
        capitalRequirement: {
          requestedCapitalAmount: toOptionalNumber(
            payload.investmentProposal.capitalRequirement.requestedCapitalAmount
          ),
          requestedCapitalCurrency:
            payload.investmentProposal.capitalRequirement.requestedCapitalCurrency,
          valuationEquityOfferingPercentage: toOptionalNumber(
            payload.investmentProposal.capitalRequirement.valuationEquityOfferingPercentage
          ),
          valuationEquityOfferingAmount: toOptionalNumber(
            payload.investmentProposal.capitalRequirement.valuationEquityOfferingAmount
          ),
          valuationEquityOfferingCurrency:
            payload.investmentProposal.capitalRequirement.valuationEquityOfferingCurrency,
        },
        proposedInvestmentStructure: payload.investmentProposal.proposedInvestmentStructure,
        fundUtilization: {
          scalingManufacturingMachineryPercent: toOptionalNumber(
            payload.investmentProposal.fundUtilization.scalingManufacturingMachineryPercent
          ),
          localRegionalRegulatoryCompliancePercent: toOptionalNumber(
            payload.investmentProposal.fundUtilization.localRegionalRegulatoryCompliancePercent
          ),
          internationalPatentProtectionIpPercent: toOptionalNumber(
            payload.investmentProposal.fundUtilization.internationalPatentProtectionIpPercent
          ),
          marketEntryDistributionExportLogisticsPercent: toOptionalNumber(
            payload.investmentProposal.fundUtilization
              .marketEntryDistributionExportLogisticsPercent
          ),
          workingCapitalTeamExpansionPercent: toOptionalNumber(
            payload.investmentProposal.fundUtilization.workingCapitalTeamExpansionPercent
          ),
        },
      },
      marketOpportunity: {
        coreValuePrepositionAndCompetitiveAdvantage: sanitizeMultiLang(
          payload.marketOpportunity.coreValuePrepositionAndCompetitiveAdvantage
        ),
        marketPotentialAndProjections: {
          targetGeographicMarket:
            payload.marketOpportunity.marketPotentialAndProjections.targetGeographicMarket,
          tamSamMarketSizeUSD: toOptionalNumber(
            payload.marketOpportunity.marketPotentialAndProjections.tamSamMarketSizeUSD
          ),
          expectedRevenueYear1: toOptionalNumber(
            payload.marketOpportunity.marketPotentialAndProjections.expectedRevenueYear1
          ),
          expectedRevenueYear1Currency:
            payload.marketOpportunity.marketPotentialAndProjections.expectedRevenueYear1Currency,
          expectedRevenueYear3: toOptionalNumber(
            payload.marketOpportunity.marketPotentialAndProjections.expectedRevenueYear3
          ),
          expectedRevenueYear3Currency:
            payload.marketOpportunity.marketPotentialAndProjections.expectedRevenueYear3Currency,
          expectedExportRevenueAnnualUSD: toOptionalNumber(
            payload.marketOpportunity.marketPotentialAndProjections.expectedExportRevenueAnnualUSD
          ),
          expectedImportSubstitutionValue: toOptionalNumber(
            payload.marketOpportunity.marketPotentialAndProjections.expectedImportSubstitutionValue
          ),
          expectedImportSubstitutionValueCurrency:
            payload.marketOpportunity.marketPotentialAndProjections
              .expectedImportSubstitutionValueCurrency,
        },
        currentTractionAndCommercialValidation: sanitizeMultiLang(
          payload.marketOpportunity.currentTractionAndCommercialValidation
        ),
      },
      attachments: payload.attachments,
      declaration: {
        agreedToTerms: payload.declaration.agreedToTerms,
        authorizedSignatoryName: sanitizeMultiLang(payload.declaration.authorizedSignatoryName),
        authorizedSignatoryDesignation: sanitizeMultiLang(
          payload.declaration.authorizedSignatoryDesignation
        ),
        ...(toOptionalString(payload.declaration.signatureDate)
          ? { signatureDate: toOptionalString(payload.declaration.signatureDate) }
          : {}),
      },
    };

    const formData = new FormData();
    formData.append("data", JSON.stringify(cleanedPayload));

    Object.entries(files.attachmentFiles).forEach(([key, file]) => {
      if (file) {
        formData.append(`attachments.${key}`, file);
      }
    });

    if (files.authorizedSignatorySignatureFile) {
      formData.append(
        "declaration.authorizedSignatorySignatureUrl",
        files.authorizedSignatorySignatureFile
      );
    }

    return callV2<ApplicationV2CreateResponse>(
      "POST",
      "/investor-matching-applications/create",
      formData
    );
  },

  submitRndApplication: async (
    payload: RndApplicationV2Payload,
    files: {
      technicalFiles: Record<string, File | null>;
      prototypesMediaFiles: File[];
      financialFiles: Record<string, File | null>;
      piSignatureFile: File | null;
      headOfInstituteSignatureFile: File | null;
    }
  ): Promise<ApplicationV2CreateResponse> => {
    const piEmail = toOptionalString(payload.personnel.principalInvestigator.email);
    const coordEmail = toOptionalString(payload.personnel.coordinatingOfficer.email);

    const cleanedPayload = {
      projectDetails: {
        projectName: sanitizeMultiLang(payload.projectDetails.projectName),
        innovationDescription: sanitizeMultiLang(payload.projectDetails.innovationDescription),
        institutionName: sanitizeMultiLang(payload.projectDetails.institutionName),
        institutionAddress: sanitizeMultiLang(payload.projectDetails.institutionAddress),
        ...(payload.projectDetails.institutionType
          ? { institutionType: payload.projectDetails.institutionType }
          : {}),
        otherInstitutionType: sanitizeMultiLang(payload.projectDetails.otherInstitutionType),
        projectCategory: payload.projectDetails.projectCategory,
        businessRegistrationNumber: payload.projectDetails.businessRegistrationNumber?.trim() || "",
        taxIdentificationNumber: payload.projectDetails.taxIdentificationNumber?.trim() || "",
        implementationLocation: sanitizeMultiLang(payload.projectDetails.implementationLocation),
      },
      personnel: {
        principalInvestigator: {
          name: sanitizeMultiLang(payload.personnel.principalInvestigator.name),
          designation: sanitizeMultiLang(payload.personnel.principalInvestigator.designation),
          phone: payload.personnel.principalInvestigator.phone?.trim() || "",
          ...(piEmail ? { email: piEmail } : {}),
        },
        coordinatingOfficer: {
          name: sanitizeMultiLang(payload.personnel.coordinatingOfficer.name),
          designation: sanitizeMultiLang(payload.personnel.coordinatingOfficer.designation),
          phone: payload.personnel.coordinatingOfficer.phone?.trim() || "",
          ...(coordEmail ? { email: coordEmail } : {}),
        },
      },
      documents: payload.documents,
      financialSummary: {
        totalEstimatedCost: toOptionalNumber(payload.financialSummary.totalEstimatedCost) ?? 0,
        requestedFundNIRDC: toOptionalNumber(payload.financialSummary.requestedFundNIRDC) ?? 0,
        fundsFromOtherSources: toOptionalNumber(payload.financialSummary.fundsFromOtherSources) ?? 0,
        applicantContribution: toOptionalNumber(payload.financialSummary.applicantContribution) ?? 0,
      },
      declarations: {
        agreedToTerms: payload.declarations.agreedToTerms,
        piSignerName: payload.declarations.piSignerName?.trim() || "",
        ...(toOptionalString(payload.declarations.piSignatureDate)
          ? { piSignatureDate: toOptionalString(payload.declarations.piSignatureDate) }
          : {}),
        headOfInstituteSignerName: payload.declarations.headOfInstituteSignerName?.trim() || "",
        ...(toOptionalString(payload.declarations.headOfInstituteSignatureDate)
          ? {
              headOfInstituteSignatureDate: toOptionalString(
                payload.declarations.headOfInstituteSignatureDate
              ),
            }
          : {}),
      },
    };

    const formData = new FormData();
    formData.append("data", JSON.stringify(cleanedPayload));

    Object.entries(files.technicalFiles).forEach(([key, file]) => {
      if (file) {
        formData.append(`documents.technical.${key}`, file);
      }
    });

    files.prototypesMediaFiles.forEach((file) => {
      formData.append("documents.technical.prototypesMedia", file);
    });

    Object.entries(files.financialFiles).forEach(([key, file]) => {
      if (file) {
        formData.append(`documents.financialAndMarketing.${key}`, file);
      }
    });

    if (files.piSignatureFile) {
      formData.append("declarations.piSignatureUrl", files.piSignatureFile);
    }

    if (files.headOfInstituteSignatureFile) {
      formData.append(
        "declarations.headOfInstituteSignatureUrl",
        files.headOfInstituteSignatureFile
      );
    }

    return callV2<ApplicationV2CreateResponse>("POST", "/rnd-applications/create", formData);
  },

  getMyCommercializationApplications: async () =>
    callV2<{ status: boolean; data: unknown[] }>(
      "GET",
      "/commercialization-applications/get-by-user/user"
    ),

  getMyInvestorMatchingApplications: async () =>
    callV2<{ status: boolean; data: unknown[] }>(
      "GET",
      "/investor-matching-applications/get-by-user/user"
    ),

  getMyRndApplications: async () =>
    callV2<{ status: boolean; data: unknown[] }>("GET", "/rnd-applications/get-by-user/user"),
};

export default ApplicationV2Api;

