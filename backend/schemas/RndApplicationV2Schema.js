const mongoose = require('mongoose');
const validator = require('validator');

const RndAppV2MultiLangStringSchema = new mongoose.Schema({
  en: { type: String, required: false, default: '' },
  si: { type: String, required: false, default: '' },
  ta: { type: String, required: false, default: '' }
}, { _id: false });

const RndAppV2DocumentFieldSchema = new mongoose.Schema({
  isProvided: { type: Boolean, default: false },
  fileUrl: { type: String, default: null }
}, { _id: false });

const RndAppV2MultiDocumentFieldSchema = new mongoose.Schema({
  isProvided: { type: Boolean, default: false },
  fileUrls: [{ type: String }]
}, { _id: false });

const RndApplicationV2Schema = new mongoose.Schema({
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
  projectDetails: {
    projectName: RndAppV2MultiLangStringSchema,
    innovationDescription: RndAppV2MultiLangStringSchema,
    institutionName: RndAppV2MultiLangStringSchema,
    institutionAddress: RndAppV2MultiLangStringSchema,
    institutionType: {
      type: String,
      enum: [
        'GOVERNMENT', 
        'UNIVERSITY', 
        'RESEARCH_INSTITUTE', 
        'PRIVATE_COMPANY', 
        'STARTUP', 
        'OTHER'
      ]
    },
    otherInstitutionType: RndAppV2MultiLangStringSchema, 
    projectCategory: {
      type: String,
      enum: ['CATEGORY_01', 'CATEGORY_02'],
      required: true
    },
    businessRegistrationNumber: { type: String, default: '' },
    taxIdentificationNumber: { type: String, default: '' },
    implementationLocation: RndAppV2MultiLangStringSchema
  },
  personnel: {
    principalInvestigator: {
      name: RndAppV2MultiLangStringSchema,
      designation: RndAppV2MultiLangStringSchema,
      phone: { type: String, default: '' },
      email: {
        type: String,
        validate: {
          validator: (v) => !v || validator.isEmail(String(v)),
          message: 'Please provide a valid email address'
        }
      }
    },
    coordinatingOfficer: {
      name: RndAppV2MultiLangStringSchema,
      designation: RndAppV2MultiLangStringSchema,
      phone: { type: String, default: '' },
      email: {
        type: String,
        validate: {
          validator: (v) => !v || validator.isEmail(String(v)),
          message: 'Please provide a valid email address'
        }
      }
    }
  },
  documents: {
    technical: {
      innovationDescription: RndAppV2DocumentFieldSchema,
      methodology: RndAppV2DocumentFieldSchema,
      qualifications: RndAppV2DocumentFieldSchema,
      commercializationPlan: RndAppV2DocumentFieldSchema,
      expenditurePlan: RndAppV2DocumentFieldSchema,
      milestonePlan: RndAppV2DocumentFieldSchema,
      technicalSpecs: RndAppV2DocumentFieldSchema,
      prototypesMedia: RndAppV2MultiDocumentFieldSchema,
      legalDocuments: RndAppV2DocumentFieldSchema,
      validationReports: RndAppV2DocumentFieldSchema,
      researchData: RndAppV2DocumentFieldSchema,
      patentsIP: RndAppV2DocumentFieldSchema,
      qualityStandards: RndAppV2DocumentFieldSchema
    },
    financialAndMarketing: {
      marketingPlan: RndAppV2DocumentFieldSchema,
      profitAndLoss: RndAppV2DocumentFieldSchema,
      cashFlow: RndAppV2DocumentFieldSchema,
      balanceSheet: RndAppV2DocumentFieldSchema,
      questionnaire: RndAppV2DocumentFieldSchema,
      businessRegistrationCert: RndAppV2DocumentFieldSchema,
      organizationalStructure: RndAppV2DocumentFieldSchema,
      taxDocs: RndAppV2DocumentFieldSchema,
      cribReport: RndAppV2DocumentFieldSchema,
      auditedFinancials: RndAppV2DocumentFieldSchema,
      etfReports: RndAppV2DocumentFieldSchema,
      epfReports: RndAppV2DocumentFieldSchema,
      utilityBills: RndAppV2DocumentFieldSchema,
      leaseAgreement: RndAppV2DocumentFieldSchema,
      deedAndSurveyPlan: RndAppV2DocumentFieldSchema
    }
  },
  financialSummary: {
    totalEstimatedCost: { type: Number, required: true },
    requestedFundNIRDC: { type: Number, required: true },
    fundsFromOtherSources: { type: Number, default: 0 },
    applicantContribution: { type: Number, default: 0 }
  },
  declarations: {
    agreedToTerms: { type: Boolean, required: true, default: false },
    piSignerName: { type: String, default: '' },
    piSignatureUrl: { type: String, default: null },
    piSignatureDate: { type: Date, default: null },
    headOfInstituteSignerName: { type: String, default: '' },
    headOfInstituteSignatureUrl: { type: String, default: null },
    headOfInstituteSignatureDate: { type: Date, default: null }
  },
  applicationStatus: {
    type: String,
    enum: ['DRAFT', 'PENDING', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  }
}, { timestamps: true, collection: 'rnd_applications_v2' });

module.exports = mongoose.model('RndApplicationV2', RndApplicationV2Schema);

