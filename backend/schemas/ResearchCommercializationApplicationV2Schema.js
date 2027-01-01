const mongoose = require('mongoose');

const RcaV2MultiLangStringSchema = new mongoose.Schema({
  en: { type: String, required: false },
  si: { type: String, required: false },
  ta: { type: String, required: false }
}, { _id: false });

const RcaV2DocumentFieldSchema = new mongoose.Schema({
  isProvided: { type: Boolean, default: false },
  fileUrl: { type: String },
  additionalFileUrls: [{ type: String }]
}, { _id: false });

const RcaV2ApplicableDocumentFieldSchema = new mongoose.Schema({
  isApplicable: { type: Boolean },
  isProvided: { type: Boolean, default: false },
  fileUrl: { type: String },
  additionalFileUrls: [{ type: String }]
}, { _id: false });

const ResearchCommercializationApplicationV2Schema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Users',
    required: true
  },
  applicationId: {
    type: String,
    required: true,
    unique: true
  },
  isOpenedByAdmin: {
    type: Boolean,
    default: false
  },
  projectInformation: {
    projectName: RcaV2MultiLangStringSchema,
    briefIntroduction: RcaV2MultiLangStringSchema,
    applyingInstitutionName: RcaV2MultiLangStringSchema,
    institutionAddress: RcaV2MultiLangStringSchema,
    institutionNature: {
      type: String,
      enum: [
        'GOVERNMENT_INSTITUTION',
        'UNIVERSITY_HIGHER_EDUCATION_INSTITUTION',
        'RESEARCH_INSTITUTE',
        'PRIVATE_COMPANY',
        'STARTUP_BUSINESS',
        'OTHER'
      ]
    },
    otherInstitutionNature: RcaV2MultiLangStringSchema,
    projectCategory: {
      type: String,
      enum: [
        'PROJECT_CATEGORY_01',
        'PROJECT_CATEGORY_02'
      ]
    },
    businessRegistrationNumber: { type: String },
    taxIdentificationNumber: { type: String },
    isExistingBusinessEntity: { type: Boolean },
    principalInvestigator: {
      name: RcaV2MultiLangStringSchema,
      designation: RcaV2MultiLangStringSchema,
      telephoneNumber: { type: String },
      email: { type: String }
    },
    applicationCoordinatingOfficer: {
      isSameAsPrincipalInvestigator: { type: Boolean },
      name: RcaV2MultiLangStringSchema,
      designation: RcaV2MultiLangStringSchema,
      telephoneNumber: { type: String },
      email: { type: String }
    },
    projectImplementingLocation: RcaV2MultiLangStringSchema
  },
  minimumEligibility: {
    prototypeOrPilotProjectStatus: {
      type: String,
      enum: [
        'PROTOTYPE_DEVELOPED',
        'PILOT_PROJECT_SUCCESSFULLY_COMPLETED',
        'BOTH_REQUIREMENTS_FULFILLED'
      ]
    },
    systematicRDMethodologyStatus: {
      type: String,
      enum: [
        'DEVELOPED_FOLLOWING_SYSTEMATIC_RD_METHODOLOGY',
        'NOT_DEVELOPED_FOLLOWING_SYSTEMATIC_RD_METHODOLOGY'
      ]
    }
  },
  technicalEvaluationDocuments: {
    detailedRDInnovationDescription: RcaV2DocumentFieldSchema,
    detailedRDMethodology: RcaV2DocumentFieldSchema,
    principalInvestigatorAndProjectTeamQualifications: RcaV2DocumentFieldSchema,
    detailedCommercializationPlan: RcaV2DocumentFieldSchema,
    detailedExpenditurePlan: {
      totalEstimatedProjectCostPlan: RcaV2DocumentFieldSchema,
      nirdcFundingExpenditurePlan: RcaV2DocumentFieldSchema,
      otherSourcesExpenditurePlan: RcaV2DocumentFieldSchema
    },
    detailedMilestoneBasedFundDisbursementPlan: RcaV2DocumentFieldSchema,
    technicalSpecificationsDrawingsDesignsAndProcessNotes: RcaV2DocumentFieldSchema,
    prototypeEquipmentOrProductionProcessPhotosAndVideos: RcaV2DocumentFieldSchema,
    supportingTechnicalCollaborationOrLegalDocuments: RcaV2ApplicableDocumentFieldSchema,
    laboratoryOrFieldValidationReports: RcaV2DocumentFieldSchema,
    researchResultsDataPublicationsAndConferencePapers: RcaV2DocumentFieldSchema,
    patentAndIntellectualPropertyDocuments: RcaV2DocumentFieldSchema,
    qualityStandardsCertificates: RcaV2DocumentFieldSchema
  },
  financialProvisions: {
    totalEstimatedProjectCost: { type: Number, min: 0 },
    expectedFundingFromNIRDC: { type: Number, min: 0 },
    expectedFundingFromOtherSources: { type: Number, min: 0 },
    applicantOwnContribution: { type: Number, min: 0 }
  },
  financialMarketingDocuments: {
    detailedMarketingPlanWithMarketAnalysis: RcaV2DocumentFieldSchema,
    nirdcFinancialAndMarketingSupportingDocuments: {
      budgetedProfitAndLossAccountFiveYears: RcaV2DocumentFieldSchema,
      projectedCashFlowStatementFiveYears: RcaV2DocumentFieldSchema,
      balanceSheetsFiveYears: RcaV2DocumentFieldSchema,
      financialAndMarketingFeasibilityQuestionnaire: RcaV2DocumentFieldSchema
    },
    certifiedBusinessRegistrationDocuments: {
      businessRegistrationType: {
        type: String,
        enum: [
          'PRIVATE_LIMITED_COMPANY',
          'PUBLIC_LIMITED_COMPANY',
          'SOLE_PROPRIETORSHIP',
          'PARTNERSHIP_FIRM'
        ]
      },
      companyRegistration: {
        certificateOfIncorporation: RcaV2DocumentFieldSchema,
        form01: RcaV2DocumentFieldSchema,
        form15: RcaV2DocumentFieldSchema,
        form18: RcaV2DocumentFieldSchema,
        form19: RcaV2DocumentFieldSchema,
        form20: RcaV2DocumentFieldSchema
      },
      businessNameRegistrationCertificate: RcaV2DocumentFieldSchema,
      partnershipBusinessRegistrationCertificate: RcaV2DocumentFieldSchema
    },
    certifiedStaffOrganizationalStructure: RcaV2DocumentFieldSchema,
    certifiedTaxRegistrationDocuments: {
      tinCertificate: RcaV2DocumentFieldSchema,
      vatRegistrationCertificate: RcaV2DocumentFieldSchema
    },
    certifiedCRIBReport: RcaV2DocumentFieldSchema,
    certifiedAuditedFinancialStatementsPastThreeYears: RcaV2DocumentFieldSchema,
    etfReports: RcaV2DocumentFieldSchema,
    epfReports: RcaV2DocumentFieldSchema,
    utilityBills: RcaV2DocumentFieldSchema,
    leaseAgreement: RcaV2DocumentFieldSchema,
    deedAndSurveyPlan: RcaV2DocumentFieldSchema
  },
  applicationStatus: {
    type: String,
    enum: [
      'DRAFT',
      'PENDING',
      'SUBMITTED',
      'UNDER_REVIEW',
      'APPROVED',
      'REJECTED'
    ],
    default: 'PENDING'
  }
}, {
  timestamps: true,
  collection: 'research_commercialization_applications_v2'
});

module.exports = mongoose.model(
  'ResearchCommercializationApplicationV2',
  ResearchCommercializationApplicationV2Schema
);
