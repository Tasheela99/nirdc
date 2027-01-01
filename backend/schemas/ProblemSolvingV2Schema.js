const mongoose = require('mongoose');

const MultiLangStringSchema = new mongoose.Schema({
  en: { type: String, required: false },
  si: { type: String, required: false },
  ta: { type: String, required: false }
}, { _id: false });

const DocumentFieldSchema = new mongoose.Schema({
  isProvided: { type: Boolean, default: false },
  fileUrl: { type: String }
}, { _id: false });

const CommunicationHistoryItemSchema = new mongoose.Schema({
  dateOfSubmission: { type: String },
  referenceNumber: { type: String },
  authorityOrDivision: { type: String },
  currentStatusOrResponse: { type: String }
}, { _id: false });

const ProblemSolvingV2Schema = new mongoose.Schema({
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
  applicantDetails: {
    organizationName: MultiLangStringSchema,
    organizationType: {
      type: String,
      enum: [
        'UNIVERSITY_HIGHER_EDUCATION',
        'GOVERNMENT_RESEARCH_INSTITUTION',
        'PRIVATE_SECTOR_COMPANY',
        'PARTNERSHIP_PPP',
        'INDIVIDUAL_INNOVATOR_STARTUP'
      ]
    },
    contactPersonName: MultiLangStringSchema,
    designationOrDepartment: MultiLangStringSchema,
    officialAddress: MultiLangStringSchema,
    email: { type: String },
    phone: { type: String },
    businessRegistrationNumber: { type: String }
  },
  projectOverview: {
    projectName: MultiLangStringSchema,
    targetSectorIndustry: {
      type: String,
      enum: [
        'MEDICAL_DEVICES_HEALTHCARE_PHARMA',
        'AGRI_BIOTECH_FOOD_TECH',
        'INDUSTRIAL_MATERIALS_CHEMICAL_EXTRACTION',
        'CLEAN_ENERGY_ENVIRONMENTAL_TECH',
        'ELECTRONICS_ADVANCED_PRODUCTS',
        'OTHER'
      ]
    },
    otherSectorIndustryDetails: MultiLangStringSchema,
    currentTrl: {
      type: String,
      enum: [
        'TRL_4_PROTOTYPE_VALIDATED_IN_LAB',
        'TRL_5_SYSTEM_PROTOTYPE_VALIDATED_IN_RELEVANT_ENV',
        'TRL_6_PROTOTYPE_DEMONSTRATED_IN_OPERATIONAL_ENV',
        'TRL_7_FULL_SCALE_PRE_COMMERCIAL_PILOT',
        'TRL_8_9_READY_FOR_COMMERCIAL_ENTRY_SCALE_UP'
      ]
    },
    ipStatus: {
      type: String,
      enum: [
        'PATENT_GRANTED',
        'PATENT_PENDING_FILED',
        'PROPRIETARY_KNOW_HOW',
        'NONE'
      ]
    }
  },
  bottleneckDetails: {
    regulatoryAuthorities: [{
      type: String,
      enum: [
        'NMRA',
        'AYURVEDA',
        'CEA',
        'SLSI',
        'MOH',
        'CUSTOMS_IMPORT_EXPORT',
        'IDB',
        'BOI',
        'UDA',
        'OTHER'
      ]
    }],
    otherAuthorityDetails: MultiLangStringSchema,
    natureOfChallenges: [{
      type: String,
      enum: [
        'PRODUCT_REGISTRATION_CLINICAL_TRIAL',
        'LACK_OF_TESTING_STANDARDS_ISO',
        'IMPORT_CLEARANCE_REAGENTS',
        'FACTORY_PILOT_OPERATIONAL_LICENSES',
        'INTER_AGENCY_POLICY_INCONSISTENCIES',
        'OTHER'
      ]
    }],
    otherChallengeDetails: MultiLangStringSchema,
    detailedDescription: MultiLangStringSchema,
    communicationHistory: [CommunicationHistoryItemSchema]
  },
  socioEconomicImpact: {
    expectedCommercializationDate: { type: Date },
    expectedImportSubstitutionValue: { type: Number },
    expectedImportSubstitutionCurrency: { type: String, enum: ['LKR', 'USD'], default: 'LKR' },
    exportPotentialAndTargetMarkets: MultiLangStringSchema,
    nationalStrategicImportance: MultiLangStringSchema,
    directImpactOfDelay: MultiLangStringSchema
  },
  requestedIntervention: {
    interventions: [{
      type: String,
      enum: [
        'INTER_AGENCY_MEETING',
        'FORMAL_FAST_TRACK_REQUEST',
        'POLICY_REGULATORY_ALIGNMENT',
        'TESTING_CERTIFICATION_ACCESS',
        'OTHER'
      ]
    }],
    otherInterventionDetails: MultiLangStringSchema
  },
  checklist: {
    businessRegistrationOrId: DocumentFieldSchema,
    applicationsOrFilesSubmitted: DocumentFieldSchema,
    productTechExecutiveSummary: DocumentFieldSchema,
    financialBudgetSummary: DocumentFieldSchema,
    testReportsCertificatesProvisionalLetters: DocumentFieldSchema
  },
  requiredDocuments: [{
    documentType: MultiLangStringSchema,
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
  }],
  declaration: {
    agreedToTerms: { type: Boolean, required: true, default: false },
    authorizedSignatoryName: MultiLangStringSchema,
    authorizedSignatoryDesignation: MultiLangStringSchema,
    signatureDate: { type: Date }
  },
  applicationStatus: {
    type: String,
    enum: ['DRAFT', 'PENDING', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  }
}, { timestamps: true, collection: 'problem_solving_applications_v2' });

module.exports = mongoose.model('ProblemSolvingV2', ProblemSolvingV2Schema);
