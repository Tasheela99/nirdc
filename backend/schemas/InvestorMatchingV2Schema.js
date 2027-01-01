const mongoose = require('mongoose');

const InvMatchV2MultiLangStringSchema = new mongoose.Schema({
  en: { type: String, required: false },
  si: { type: String, required: false },
  ta: { type: String, required: false }
}, { _id: false });

const InvMatchV2MultiLangArraySchema = new mongoose.Schema({
  en: [{ type: String }],
  si: [{ type: String }],
  ta: [{ type: String }]
}, { _id: false });

const InvMatchV2DocumentFieldSchema = new mongoose.Schema({
  isProvided: { type: Boolean, default: false },
  fileUrl: { type: String }
}, { _id: false });

const InvestorMatchingV2Schema = new mongoose.Schema({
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
  applicantProfile: {
    enterpriseName: InvMatchV2MultiLangStringSchema,
    enterpriseType: {
      type: String,
      enum: [
        'PRIVATE_LIMITED_COMPANY',
        'UNIVERSITY_RESEARCH_SPIN_OFF',
        'EARLY_STAGE_STARTUP_LONE_INNOVATOR',
        'JOINT_VENTURE_ESTABLISHED_ENTERPRISE'
      ]
    },
    incorporationDate: { type: Date },
    businessRegistrationNumber: { type: String },
    keyContactPersonNameAndDesignation: InvMatchV2MultiLangStringSchema,
    officialAddress: InvMatchV2MultiLangStringSchema,
    email: { type: String },
    phone: { type: String },
    emailAndPhone: { type: String },
    keyFoundersTechLeadsProfile: [{
      name: InvMatchV2MultiLangStringSchema,
      designation: InvMatchV2MultiLangStringSchema,
      qualifications: InvMatchV2MultiLangStringSchema
    }]
  },
  technologyOverview: {
    rdTechnologyName: InvMatchV2MultiLangStringSchema,
    targetSectorIndustry: {
      type: String,
      enum: [
        'MEDICAL_DEVICES_HEALTH_BIO_TECH',
        'AGRI_BIO_FOOD_TECH_PLANT_EXTRACTS',
        'CLEAN_ENERGY_ENVIRONMENT_SUSTAINABILITY',
        'ADVANCED_MATERIALS_CHEMICAL_TECH',
        'ELECTRONICS_ICT_INDUSTRIAL_AUTOMATION',
        'OTHER'
      ]
    },
    otherSectorIndustry: InvMatchV2MultiLangStringSchema,
    currentTechReadinessLevel: {
      type: String,
      enum: [
        'TRL_5_SYSTEM_PROTOTYPE_VALIDATED',
        'TRL_6_PROTOTYPE_DEMONSTRATED_IN_RELEVANT_ENVIRONMENT',
        'TRL_7_PRE_COMMERCIAL_PILOT_FULL_SCALE_PROTOTYPE',
        'TRL_8_9_COMMERCIAL_LAUNCH_READY_FOR_MARKET_ENTRY'
      ]
    },
    intellectualPropertyStatus: {
      type: String,
      enum: [
        'PATENT_GRANTED',
        'PATENT_PENDING_FILED',
        'TRADE_SECRET',
        'TECH_TRANSFER_LICENSING_AGREEMENT_IN_PLACE'
      ]
    },
    ipRegistrationDetails: InvMatchV2MultiLangStringSchema
  },
  investmentProposal: {
    targetInvestorProfile: [{
      type: String,
      enum: [
        'LOCAL_STRATEGIC_INSTITUTIONAL_INVESTOR',
        'FOREIGN_FDI_INTERNATIONAL_VENTURE_CAPITAL',
        'ANGEL_INVESTOR_HNWI_NETWORK',
        'JOINT_VENTURE_CONTRACT_MANUFACTURING_PARTNER',
        'TECH_TRANSFER_INTERNATIONAL_LICENSING_PARTNER'
      ]
    }],
    capitalRequirement: {
      requestedCapitalAmount: { type: Number },
      requestedCapitalCurrency: { type: String, enum: ['LKR', 'USD'], default: 'LKR' },
      valuationEquityOfferingPercentage: { type: Number },
      valuationEquityOfferingAmount: { type: Number },
      valuationEquityOfferingCurrency: { type: String, enum: ['LKR', 'USD'], default: 'LKR' }
    },
    proposedInvestmentStructure: [{
      type: String,
      enum: [
        'DIRECT_EQUITY_PURCHASE_STAKE_SALE',
        'CONVERTIBLE_NOTE_SAFE',
        'JOINT_VENTURE_BOT',
        'ROYALTY_LICENSING_FEE_AGREEMENT',
        'CO_DEVELOPMENT_DISTRIBUTION_PARTNERSHIP'
      ]
    }],
    fundUtilization: {
      scalingManufacturingMachineryPercent: { type: Number },
      localRegionalRegulatoryCompliancePercent: { type: Number },
      internationalPatentProtectionIpPercent: { type: Number },
      marketEntryDistributionExportLogisticsPercent: { type: Number },
      workingCapitalTeamExpansionPercent: { type: Number }
    }
  },
  marketOpportunity: {
    coreValuePrepositionAndCompetitiveAdvantage: InvMatchV2MultiLangStringSchema,
    marketPotentialAndProjections: {
      targetGeographicMarket: [{
        type: String,
        enum: ['LOCAL_SRI_LANKA', 'REGIONAL_SOUTH_ASIA', 'GLOBAL']
      }],
      tamSamMarketSizeUSD: { type: Number },
      expectedRevenueYear1: { type: Number },
      expectedRevenueYear1Currency: { type: String, enum: ['LKR', 'USD'], default: 'LKR' },
      expectedRevenueYear3: { type: Number },
      expectedRevenueYear3Currency: { type: String, enum: ['LKR', 'USD'], default: 'LKR' },
      expectedExportRevenueAnnualUSD: { type: Number },
      expectedImportSubstitutionValue: { type: Number },
      expectedImportSubstitutionValueCurrency: { type: String, enum: ['LKR', 'USD'], default: 'LKR' }
    },
    currentTractionAndCommercialValidation: InvMatchV2MultiLangStringSchema
  },
  attachments: {
    pitchDeck: InvMatchV2DocumentFieldSchema,
    comprehensiveBusinessPlan: InvMatchV2DocumentFieldSchema,
    financialProjections3To5Years: InvMatchV2DocumentFieldSchema,
    ipEvidencePatentFiling: InvMatchV2DocumentFieldSchema,
    loisOffTakeAgreements: InvMatchV2DocumentFieldSchema,
    companyRegistrationBoardResolution: InvMatchV2DocumentFieldSchema
  },
  requiredDocuments: [{
    documentType: InvMatchV2MultiLangStringSchema,
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
  }],
  declaration: {
    agreedToTerms: { type: Boolean, required: true, default: false },
    authorizedSignatorySignatureUrl: { type: String, required: false, default: null },
    authorizedSignatoryName: InvMatchV2MultiLangStringSchema,
    authorizedSignatoryDesignation: InvMatchV2MultiLangStringSchema,
    signatureDate: { type: Date }
  },
  applicationStatus: {
    type: String,
    enum: ['DRAFT', 'PENDING', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  }
}, { timestamps: true, collection: 'investor_matching_applications_v2' });

module.exports = mongoose.model('InvestorMatchingV2', InvestorMatchingV2Schema);

