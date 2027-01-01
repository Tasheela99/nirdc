import BASE_URL from "../config/ApiConfig";
import instance from "../config/AxiosInstance";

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
    email?: string;
    phone?: string;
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

// ---------- Research Commercialization V2 Types (Annexure II - Cat 01 & 02) ----------

export type RcaV2InstitutionNature =
  | "GOVERNMENT_INSTITUTION"
  | "UNIVERSITY_HIGHER_EDUCATION_INSTITUTION"
  | "RESEARCH_INSTITUTE"
  | "PRIVATE_COMPANY"
  | "STARTUP_BUSINESS"
  | "OTHER";

export type RcaV2ProjectCategory = "PROJECT_CATEGORY_01" | "PROJECT_CATEGORY_02";

export type RcaV2PrototypeOrPilotStatus =
  | "PROTOTYPE_DEVELOPED"
  | "PILOT_PROJECT_SUCCESSFULLY_COMPLETED"
  | "BOTH_REQUIREMENTS_FULFILLED";

export type RcaV2SystematicRDStatus =
  | "DEVELOPED_FOLLOWING_SYSTEMATIC_RD_METHODOLOGY"
  | "NOT_DEVELOPED_FOLLOWING_SYSTEMATIC_RD_METHODOLOGY";

export type RcaV2BusinessRegistrationType =
  | "PRIVATE_LIMITED_COMPANY"
  | "PUBLIC_LIMITED_COMPANY"
  | "SOLE_PROPRIETORSHIP"
  | "PARTNERSHIP_FIRM";

export interface RcaV2DocumentFieldState {
  isProvided: boolean;
  fileUrl?: string;
  additionalFileUrls?: string[];
}

export interface RcaV2ApplicableDocumentFieldState {
  isApplicable?: boolean;
  isProvided: boolean;
  fileUrl?: string;
  additionalFileUrls?: string[];
}

export interface ResearchCommercializationV2Payload {
  projectInformation: {
    projectName: MultiLangText;
    briefIntroduction: MultiLangText;
    applyingInstitutionName: MultiLangText;
    institutionAddress: MultiLangText;
    institutionNature: RcaV2InstitutionNature | "";
    otherInstitutionNature?: MultiLangText;
    projectCategory: RcaV2ProjectCategory | "";
    businessRegistrationNumber?: string;
    taxIdentificationNumber?: string;
    isExistingBusinessEntity: boolean;
    principalInvestigator: {
      name: MultiLangText;
      designation: MultiLangText;
      telephoneNumber?: string;
      email?: string;
    };
    applicationCoordinatingOfficer: {
      isSameAsPrincipalInvestigator: boolean;
      name: MultiLangText;
      designation: MultiLangText;
      telephoneNumber?: string;
      email?: string;
    };
    projectImplementingLocation: MultiLangText;
  };
  minimumEligibility: {
    prototypeOrPilotProjectStatus: RcaV2PrototypeOrPilotStatus | "";
    systematicRDMethodologyStatus: RcaV2SystematicRDStatus | "";
  };
  technicalEvaluationDocuments: {
    detailedRDInnovationDescription: RcaV2DocumentFieldState;
    detailedRDMethodology: RcaV2DocumentFieldState;
    principalInvestigatorAndProjectTeamQualifications: RcaV2DocumentFieldState;
    detailedCommercializationPlan: RcaV2DocumentFieldState;
    detailedExpenditurePlan: {
      totalEstimatedProjectCostPlan: RcaV2DocumentFieldState;
      nirdcFundingExpenditurePlan: RcaV2DocumentFieldState;
      otherSourcesExpenditurePlan: RcaV2DocumentFieldState;
    };
    detailedMilestoneBasedFundDisbursementPlan: RcaV2DocumentFieldState;
    technicalSpecificationsDrawingsDesignsAndProcessNotes: RcaV2DocumentFieldState;
    prototypeEquipmentOrProductionProcessPhotosAndVideos: RcaV2DocumentFieldState;
    supportingTechnicalCollaborationOrLegalDocuments: RcaV2ApplicableDocumentFieldState;
    laboratoryOrFieldValidationReports: RcaV2DocumentFieldState;
    researchResultsDataPublicationsAndConferencePapers: RcaV2DocumentFieldState;
    patentAndIntellectualPropertyDocuments: RcaV2DocumentFieldState;
    qualityStandardsCertificates: RcaV2DocumentFieldState;
  };
  financialProvisions: {
    totalEstimatedProjectCost: number | string;
    expectedFundingFromNIRDC: number | string;
    expectedFundingFromOtherSources?: number | string;
    applicantOwnContribution?: number | string;
  };
  financialMarketingDocuments: {
    detailedMarketingPlanWithMarketAnalysis: RcaV2DocumentFieldState;
    nirdcFinancialAndMarketingSupportingDocuments: {
      budgetedProfitAndLossAccountFiveYears: RcaV2DocumentFieldState;
      projectedCashFlowStatementFiveYears: RcaV2DocumentFieldState;
      balanceSheetsFiveYears: RcaV2DocumentFieldState;
      financialAndMarketingFeasibilityQuestionnaire: RcaV2DocumentFieldState;
    };
    certifiedBusinessRegistrationDocuments: {
      businessRegistrationType: RcaV2BusinessRegistrationType | "";
      companyRegistration: {
        certificateOfIncorporation: RcaV2DocumentFieldState;
        form01: RcaV2DocumentFieldState;
        form15: RcaV2DocumentFieldState;
        form18: RcaV2DocumentFieldState;
        form19: RcaV2DocumentFieldState;
        form20: RcaV2DocumentFieldState;
      };
      businessNameRegistrationCertificate: RcaV2DocumentFieldState;
      partnershipBusinessRegistrationCertificate: RcaV2DocumentFieldState;
    };
    certifiedStaffOrganizationalStructure: RcaV2DocumentFieldState;
    certifiedTaxRegistrationDocuments: {
      tinCertificate: RcaV2DocumentFieldState;
      vatRegistrationCertificate: RcaV2DocumentFieldState;
    };
    certifiedCRIBReport: RcaV2DocumentFieldState;
    certifiedAuditedFinancialStatementsPastThreeYears: RcaV2DocumentFieldState;
    etfReports: RcaV2DocumentFieldState;
    epfReports: RcaV2DocumentFieldState;
    utilityBills: RcaV2DocumentFieldState;
    leaseAgreement: RcaV2DocumentFieldState;
    deedAndSurveyPlan: RcaV2DocumentFieldState;
  };
}

export interface ResearchCommercializationV2UploadFiles {
  primaryFiles: Record<string, File | null>;
  additionalFiles: Record<string, File[]>;
}

// ---------- Problem Solving V2 Types ----------

export type ProblemSolvingOrganizationType =
  | "UNIVERSITY_HIGHER_EDUCATION"
  | "GOVERNMENT_RESEARCH_INSTITUTION"
  | "PRIVATE_SECTOR_COMPANY"
  | "PARTNERSHIP_PPP"
  | "INDIVIDUAL_INNOVATOR_STARTUP";

export type ProblemSolvingSectorIndustry =
  | "MEDICAL_DEVICES_HEALTHCARE_PHARMA"
  | "AGRI_BIOTECH_FOOD_TECH"
  | "INDUSTRIAL_MATERIALS_CHEMICAL_EXTRACTION"
  | "CLEAN_ENERGY_ENVIRONMENTAL_TECH"
  | "ELECTRONICS_ADVANCED_PRODUCTS"
  | "OTHER";

export type ProblemSolvingTrl =
  | "TRL_4_PROTOTYPE_VALIDATED_IN_LAB"
  | "TRL_5_SYSTEM_PROTOTYPE_VALIDATED_IN_RELEVANT_ENV"
  | "TRL_6_PROTOTYPE_DEMONSTRATED_IN_OPERATIONAL_ENV"
  | "TRL_7_FULL_SCALE_PRE_COMMERCIAL_PILOT"
  | "TRL_8_9_READY_FOR_COMMERCIAL_ENTRY_SCALE_UP";

export type ProblemSolvingIpStatus =
  | "PATENT_GRANTED"
  | "PATENT_PENDING_FILED"
  | "PROPRIETARY_KNOW_HOW"
  | "NONE";

export type ProblemSolvingRegulatoryAuthority =
  | "NMRA"
  | "AYURVEDA"
  | "CEA"
  | "SLSI"
  | "MOH"
  | "CUSTOMS_IMPORT_EXPORT"
  | "IDB"
  | "BOI"
  | "UDA"
  | "OTHER";

export type ProblemSolvingNatureOfChallenge =
  | "PRODUCT_REGISTRATION_CLINICAL_TRIAL"
  | "LACK_OF_TESTING_STANDARDS_ISO"
  | "IMPORT_CLEARANCE_REAGENTS"
  | "FACTORY_PILOT_OPERATIONAL_LICENSES"
  | "INTER_AGENCY_POLICY_INCONSISTENCIES"
  | "OTHER";

export type ProblemSolvingIntervention =
  | "INTER_AGENCY_MEETING"
  | "FORMAL_FAST_TRACK_REQUEST"
  | "POLICY_REGULATORY_ALIGNMENT"
  | "TESTING_CERTIFICATION_ACCESS"
  | "OTHER";

export interface ProblemSolvingCommunicationHistoryItem {
  dateOfSubmission: string;
  referenceNumber: string;
  authorityOrDivision: string;
  currentStatusOrResponse: string;
}

export interface ProblemSolvingV2Payload {
  applicantDetails: {
    organizationName: MultiLangText;
    organizationType: ProblemSolvingOrganizationType | "";
    contactPersonName: MultiLangText;
    designationOrDepartment: MultiLangText;
    officialAddress: MultiLangText;
    email?: string;
    phone?: string;
    businessRegistrationNumber?: string;
  };
  projectOverview: {
    projectName: MultiLangText;
    targetSectorIndustry: ProblemSolvingSectorIndustry | "";
    otherSectorIndustryDetails?: MultiLangText;
    currentTrl: ProblemSolvingTrl | "";
    ipStatus: ProblemSolvingIpStatus | "";
  };
  bottleneckDetails: {
    regulatoryAuthorities: ProblemSolvingRegulatoryAuthority[];
    otherAuthorityDetails?: MultiLangText;
    natureOfChallenges: ProblemSolvingNatureOfChallenge[];
    otherChallengeDetails?: MultiLangText;
    detailedDescription: MultiLangText;
    communicationHistory: ProblemSolvingCommunicationHistoryItem[];
  };
  socioEconomicImpact: {
    expectedCommercializationDate?: string;
    expectedImportSubstitutionValue?: number | string;
    expectedImportSubstitutionCurrency: CurrencyCode;
    exportPotentialAndTargetMarkets: MultiLangText;
    nationalStrategicImportance: MultiLangText;
    directImpactOfDelay: MultiLangText;
  };
  requestedIntervention: {
    interventions: ProblemSolvingIntervention[];
    otherInterventionDetails?: MultiLangText;
  };
  checklist: {
    businessRegistrationOrId: DocumentFieldState;
    applicationsOrFilesSubmitted: DocumentFieldState;
    productTechExecutiveSummary: DocumentFieldState;
    financialBudgetSummary: DocumentFieldState;
    testReportsCertificatesProvisionalLetters: DocumentFieldState;
  };
  declaration: {
    agreedToTerms: boolean;
    authorizedSignatoryName: MultiLangText;
    authorizedSignatoryDesignation: MultiLangText;
    signatureDate?: string;
  };
}

// ---------- Sanitization & Helper Functions ----------

const toOptionalNumber = (val: number | string | undefined): number | undefined => {
  if (val === undefined || val === null || val === "") return undefined;
  const parsed = Number(val);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const stripUnsafeClientText = (text: string): string =>
  text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<\s*(script|style|iframe|object|embed|svg)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\/?[a-zA-Z!][^>]*>/g, "")
    .replace(/\b(?:javascript|vbscript)\s*:/gi, "")
    .trim();

const toOptionalString = (val: string | undefined): string | undefined => {
  if (val === undefined || val === null) return undefined;
  const trimmed = stripUnsafeClientText(val);
  return trimmed.length > 0 ? trimmed : undefined;
};

const sanitizeMultiLang = (val?: MultiLangText): MultiLangText => ({
  en: val?.en ? stripUnsafeClientText(val.en) : "",
  si: val?.si ? stripUnsafeClientText(val.si) : "",
  ta: val?.ta ? stripUnsafeClientText(val.ta) : "",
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
    files?: {
      attachmentFiles?: Record<string, File | null>;
      uploadedFiles?: File[];
      authorizedSignatorySignatureFile?: File | null;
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
        email: toOptionalString(payload.applicantProfile.email),
        phone: toOptionalString(payload.applicantProfile.phone),
        emailAndPhone: toOptionalString(
          payload.applicantProfile.emailAndPhone ||
            (payload.applicantProfile.email && payload.applicantProfile.phone
              ? `${payload.applicantProfile.email} / ${payload.applicantProfile.phone}`
              : payload.applicantProfile.email || payload.applicantProfile.phone)
        ),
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

    if (files?.attachmentFiles) {
      Object.entries(files.attachmentFiles).forEach(([key, file]) => {
        if (file) {
          formData.append(`attachments.${key}`, file);
        }
      });
    }

    if (files?.uploadedFiles && files.uploadedFiles.length > 0) {
      files.uploadedFiles.forEach((file) => {
        formData.append("requiredDocuments", file);
      });
      formData.append(
        "requiredDocumentTypes",
        JSON.stringify(
          files.uploadedFiles.map((file) => ({
            en: file.name,
            si: file.name,
            ta: file.name,
          }))
        )
      );
    }

    if (files?.authorizedSignatorySignatureFile) {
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

  submitProblemSolvingApplication: async (
    payload: ProblemSolvingV2Payload,
    files?: {
      uploadedFiles?: File[];
    }
  ): Promise<ApplicationV2CreateResponse> => {
    const cleanedPayload = {
      applicantDetails: {
        organizationName: sanitizeMultiLang(payload.applicantDetails.organizationName),
        ...(payload.applicantDetails.organizationType
          ? { organizationType: payload.applicantDetails.organizationType }
          : {}),
        contactPersonName: sanitizeMultiLang(payload.applicantDetails.contactPersonName),
        designationOrDepartment: sanitizeMultiLang(
          payload.applicantDetails.designationOrDepartment
        ),
        officialAddress: sanitizeMultiLang(payload.applicantDetails.officialAddress),
        email: toOptionalString(payload.applicantDetails.email),
        phone: toOptionalString(payload.applicantDetails.phone),
        businessRegistrationNumber: toOptionalString(
          payload.applicantDetails.businessRegistrationNumber
        ),
      },
      projectOverview: {
        projectName: sanitizeMultiLang(payload.projectOverview.projectName),
        ...(payload.projectOverview.targetSectorIndustry
          ? { targetSectorIndustry: payload.projectOverview.targetSectorIndustry }
          : {}),
        otherSectorIndustryDetails: sanitizeMultiLang(
          payload.projectOverview.otherSectorIndustryDetails
        ),
        ...(payload.projectOverview.currentTrl
          ? { currentTrl: payload.projectOverview.currentTrl }
          : {}),
        ...(payload.projectOverview.ipStatus
          ? { ipStatus: payload.projectOverview.ipStatus }
          : {}),
      },
      bottleneckDetails: {
        regulatoryAuthorities: payload.bottleneckDetails.regulatoryAuthorities,
        otherAuthorityDetails: sanitizeMultiLang(payload.bottleneckDetails.otherAuthorityDetails),
        natureOfChallenges: payload.bottleneckDetails.natureOfChallenges,
        otherChallengeDetails: sanitizeMultiLang(payload.bottleneckDetails.otherChallengeDetails),
        detailedDescription: sanitizeMultiLang(payload.bottleneckDetails.detailedDescription),
        communicationHistory: payload.bottleneckDetails.communicationHistory.map((item) => ({
          dateOfSubmission: toOptionalString(item.dateOfSubmission),
          referenceNumber: toOptionalString(item.referenceNumber),
          authorityOrDivision: toOptionalString(item.authorityOrDivision),
          currentStatusOrResponse: toOptionalString(item.currentStatusOrResponse),
        })),
      },
      socioEconomicImpact: {
        ...(toOptionalString(payload.socioEconomicImpact.expectedCommercializationDate)
          ? {
              expectedCommercializationDate: toOptionalString(
                payload.socioEconomicImpact.expectedCommercializationDate
              ),
            }
          : {}),
        expectedImportSubstitutionValue: toOptionalNumber(
          payload.socioEconomicImpact.expectedImportSubstitutionValue
        ),
        expectedImportSubstitutionCurrency:
          payload.socioEconomicImpact.expectedImportSubstitutionCurrency,
        exportPotentialAndTargetMarkets: sanitizeMultiLang(
          payload.socioEconomicImpact.exportPotentialAndTargetMarkets
        ),
        nationalStrategicImportance: sanitizeMultiLang(
          payload.socioEconomicImpact.nationalStrategicImportance
        ),
        directImpactOfDelay: sanitizeMultiLang(
          payload.socioEconomicImpact.directImpactOfDelay
        ),
      },
      requestedIntervention: {
        interventions: payload.requestedIntervention.interventions,
        otherInterventionDetails: sanitizeMultiLang(
          payload.requestedIntervention.otherInterventionDetails
        ),
      },
      checklist: payload.checklist,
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

    if (files?.uploadedFiles && files.uploadedFiles.length > 0) {
      files.uploadedFiles.forEach((file) => {
        formData.append("requiredDocuments", file);
      });
      formData.append(
        "requiredDocumentTypes",
        JSON.stringify(
          files.uploadedFiles.map((file) => ({
            en: file.name,
            si: file.name,
            ta: file.name,
          }))
        )
      );
    }

    return callV2<ApplicationV2CreateResponse>(
      "POST",
      "/problem-solving-applications/create",
      formData
    );
  },

  getMyProblemSolvingApplications: async () =>
    callV2<{ status: boolean; data: unknown[] }>(
      "GET",
      "/problem-solving-applications/get-by-user/user"
    ),

  // ---------- Admin Management APIs (V2 Manage Manage New Proposals) ----------

  getAllCommercializationApplications: async (status?: string) =>
    callV2<{ status: boolean; data: any[] }>(
      "GET",
      `/commercialization-applications/admin/get-all${status ? `?status=${encodeURIComponent(status)}` : ""}`
    ),

  getCommercializationApplicationById: async (id: string) =>
    callV2<{ status: boolean; data: any }>("GET", `/commercialization-applications/get-by-id/${id}`),

  updateCommercializationStatus: async (id: string, status: string) =>
    callV2<{ status: boolean; message?: string; data: any }>(
      "PUT",
      `/commercialization-applications/update-status/${id}`,
      { status }
    ),

  deleteCommercializationApplication: async (id: string) =>
    callV2<{ status: boolean; message?: string }>(
      "DELETE",
      `/commercialization-applications/admin/delete/${id}`
    ),

  getAllRndApplications: async (status?: string) =>
    callV2<{ status: boolean; data: any[] }>(
      "GET",
      `/rnd-applications/admin/get-all${status ? `?status=${encodeURIComponent(status)}` : ""}`
    ),

  getRndApplicationById: async (id: string) =>
    callV2<{ status: boolean; data: any }>("GET", `/rnd-applications/get-by-id/${id}`),

  updateRndStatus: async (id: string, status: string) =>
    callV2<{ status: boolean; message?: string; data: any }>(
      "PUT",
      `/rnd-applications/update-status/${id}`,
      { status }
    ),

  deleteRndApplication: async (id: string) =>
    callV2<{ status: boolean; message?: string }>(
      "DELETE",
      `/rnd-applications/admin/delete/${id}`
    ),

  getAllInvestorMatchingApplications: async (status?: string) =>
    callV2<{ status: boolean; data: any[] }>(
      "GET",
      `/investor-matching-applications/admin/get-all${status ? `?status=${encodeURIComponent(status)}` : ""}`
    ),

  getInvestorMatchingApplicationById: async (id: string) =>
    callV2<{ status: boolean; data: any }>("GET", `/investor-matching-applications/get-by-id/${id}`),

  updateInvestorMatchingStatus: async (id: string, status: string) =>
    callV2<{ status: boolean; message?: string; data: any }>(
      "PUT",
      `/investor-matching-applications/update-status/${id}`,
      { status }
    ),

  deleteInvestorMatchingApplication: async (id: string) =>
    callV2<{ status: boolean; message?: string }>(
      "DELETE",
      `/investor-matching-applications/admin/delete/${id}`
    ),

  getAllProblemSolvingApplications: async (status?: string) =>
    callV2<{ status: boolean; data: any[] }>(
      "GET",
      `/problem-solving-applications/admin/get-all${status ? `?status=${encodeURIComponent(status)}` : ""}`
    ),

  getProblemSolvingApplicationById: async (id: string) =>
    callV2<{ status: boolean; data: any }>("GET", `/problem-solving-applications/get-by-id/${id}`),

  updateProblemSolvingStatus: async (id: string, status: string) =>
    callV2<{ status: boolean; message?: string; data: any }>(
      "PUT",
      `/problem-solving-applications/update-status/${id}`,
      { status }
    ),

  deleteProblemSolvingApplication: async (id: string) =>
    callV2<{ status: boolean; message?: string }>(
      "DELETE",
      `/problem-solving-applications/admin/delete/${id}`
    ),

  // ---------- Research Commercialization V2 APIs (Annexure II) ----------

  submitResearchCommercializationApplication: async (
    payload: ResearchCommercializationV2Payload,
    files: ResearchCommercializationV2UploadFiles
  ): Promise<ApplicationV2CreateResponse> => {
    const piInfo = payload.projectInformation;
    const piEmail = toOptionalString(piInfo.principalInvestigator.email);
    const coordEmail = toOptionalString(piInfo.applicationCoordinatingOfficer.email);
    const regDocs = payload.financialMarketingDocuments.certifiedBusinessRegistrationDocuments;

    const cleanedPayload = {
      projectInformation: {
        projectName: sanitizeMultiLang(piInfo.projectName),
        briefIntroduction: sanitizeMultiLang(piInfo.briefIntroduction),
        applyingInstitutionName: sanitizeMultiLang(piInfo.applyingInstitutionName),
        institutionAddress: sanitizeMultiLang(piInfo.institutionAddress),
        ...(piInfo.institutionNature ? { institutionNature: piInfo.institutionNature } : {}),
        otherInstitutionNature: sanitizeMultiLang(piInfo.otherInstitutionNature),
        ...(piInfo.projectCategory ? { projectCategory: piInfo.projectCategory } : {}),
        businessRegistrationNumber: toOptionalString(piInfo.businessRegistrationNumber),
        taxIdentificationNumber: toOptionalString(piInfo.taxIdentificationNumber),
        isExistingBusinessEntity: Boolean(piInfo.isExistingBusinessEntity),
        principalInvestigator: {
          name: sanitizeMultiLang(piInfo.principalInvestigator.name),
          designation: sanitizeMultiLang(piInfo.principalInvestigator.designation),
          telephoneNumber: toOptionalString(piInfo.principalInvestigator.telephoneNumber),
          ...(piEmail ? { email: piEmail } : {}),
        },
        applicationCoordinatingOfficer: {
          isSameAsPrincipalInvestigator: Boolean(
            piInfo.applicationCoordinatingOfficer.isSameAsPrincipalInvestigator
          ),
          name: sanitizeMultiLang(piInfo.applicationCoordinatingOfficer.name),
          designation: sanitizeMultiLang(piInfo.applicationCoordinatingOfficer.designation),
          telephoneNumber: toOptionalString(piInfo.applicationCoordinatingOfficer.telephoneNumber),
          ...(coordEmail ? { email: coordEmail } : {}),
        },
        projectImplementingLocation: sanitizeMultiLang(piInfo.projectImplementingLocation),
      },
      minimumEligibility: {
        ...(payload.minimumEligibility.prototypeOrPilotProjectStatus
          ? {
              prototypeOrPilotProjectStatus:
                payload.minimumEligibility.prototypeOrPilotProjectStatus,
            }
          : {}),
        ...(payload.minimumEligibility.systematicRDMethodologyStatus
          ? {
              systematicRDMethodologyStatus:
                payload.minimumEligibility.systematicRDMethodologyStatus,
            }
          : {}),
      },
      technicalEvaluationDocuments: payload.technicalEvaluationDocuments,
      financialProvisions: {
        totalEstimatedProjectCost:
          toOptionalNumber(payload.financialProvisions.totalEstimatedProjectCost) ?? 0,
        expectedFundingFromNIRDC:
          toOptionalNumber(payload.financialProvisions.expectedFundingFromNIRDC) ?? 0,
        expectedFundingFromOtherSources:
          toOptionalNumber(payload.financialProvisions.expectedFundingFromOtherSources) ?? 0,
        applicantOwnContribution:
          toOptionalNumber(payload.financialProvisions.applicantOwnContribution) ?? 0,
      },
      financialMarketingDocuments: {
        ...payload.financialMarketingDocuments,
        certifiedBusinessRegistrationDocuments: {
          ...regDocs,
          ...(regDocs.businessRegistrationType
            ? { businessRegistrationType: regDocs.businessRegistrationType }
            : { businessRegistrationType: undefined }),
        },
      },
    };

    const formData = new FormData();
    formData.append("data", JSON.stringify(cleanedPayload));

    Object.entries(files.primaryFiles).forEach(([fieldPath, file]) => {
      if (file) {
        formData.append(fieldPath, file);
      }
    });

    Object.entries(files.additionalFiles).forEach(([fieldPath, fileList]) => {
      if (Array.isArray(fileList) && fileList.length > 0) {
        fileList.forEach((file) => {
          if (file) {
            formData.append(`${fieldPath}.additionalFileUrls`, file);
          }
        });
      }
    });

    return callV2<ApplicationV2CreateResponse>(
      "POST",
      "/research-commercialization-applications/create",
      formData
    );
  },

  getMyResearchCommercializationApplications: async () =>
    callV2<{ status: boolean; data: unknown[] }>(
      "GET",
      "/research-commercialization-applications/get-by-user/user"
    ),

  getAllResearchCommercializationApplications: async (status?: string) =>
    callV2<{ status: boolean; data: any[] }>(
      "GET",
      `/research-commercialization-applications/admin/get-all${status ? `?status=${encodeURIComponent(status)}` : ""}`
    ),

  getResearchCommercializationApplicationById: async (id: string) =>
    callV2<{ status: boolean; data: any }>(
      "GET",
      `/research-commercialization-applications/get-by-id/${id}`
    ),

  updateResearchCommercializationStatus: async (id: string, status: string) =>
    callV2<{ status: boolean; message?: string; data: any }>(
      "PUT",
      `/research-commercialization-applications/update-status/${id}`,
      { status }
    ),

  deleteResearchCommercializationApplication: async (id: string) =>
    callV2<{ status: boolean; message?: string }>(
      "DELETE",
      `/research-commercialization-applications/admin/delete/${id}`
    ),
};

export default ApplicationV2Api;

