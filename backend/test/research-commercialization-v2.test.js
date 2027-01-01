const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const os = require('node:os');
const express = require('express');
const bodyParser = require('body-parser');
const fileUpload = require('express-fileupload');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

// Ensure a JWT secret exists for isolated test runs
process.env.SECRET_KEY = process.env.SECRET_KEY || 'test-rca-v2-secret-key';

// Stub AWS S3 upload before requiring the controller/route so tests run offline without touching S3
const FileUploadAwsUtil = require('../utils/FileUploadAwsUtil');
const uploadedCalls = [];
FileUploadAwsUtil.handleFileUploads = async (files, folder, userId, prefix) => {
  const list = Array.isArray(files) ? files : [files];
  return list.map((f, idx) => {
    const url = `https://test-bucket.s3.amazonaws.com/${folder}/${userId}/${prefix}-${idx}-${f.name}`;
    uploadedCalls.push({ folder, userId, prefix, name: f.name, url });
    return url;
  });
};

const ResearchCommercializationApplicationV2 = require('../schemas/ResearchCommercializationApplicationV2Schema');
const ResearchCommercializationApplicationV2Route = require('../routes/ResearchCommercializationApplicationV2Route');

const ALL_38_DOCUMENT_FIELDS = [
  'technicalEvaluationDocuments.detailedRDInnovationDescription',
  'technicalEvaluationDocuments.detailedRDMethodology',
  'technicalEvaluationDocuments.principalInvestigatorAndProjectTeamQualifications',
  'technicalEvaluationDocuments.detailedCommercializationPlan',
  'technicalEvaluationDocuments.detailedExpenditurePlan.totalEstimatedProjectCostPlan',
  'technicalEvaluationDocuments.detailedExpenditurePlan.nirdcFundingExpenditurePlan',
  'technicalEvaluationDocuments.detailedExpenditurePlan.otherSourcesExpenditurePlan',
  'technicalEvaluationDocuments.detailedMilestoneBasedFundDisbursementPlan',
  'technicalEvaluationDocuments.technicalSpecificationsDrawingsDesignsAndProcessNotes',
  'technicalEvaluationDocuments.prototypeEquipmentOrProductionProcessPhotosAndVideos',
  'technicalEvaluationDocuments.supportingTechnicalCollaborationOrLegalDocuments',
  'technicalEvaluationDocuments.laboratoryOrFieldValidationReports',
  'technicalEvaluationDocuments.researchResultsDataPublicationsAndConferencePapers',
  'technicalEvaluationDocuments.patentAndIntellectualPropertyDocuments',
  'technicalEvaluationDocuments.qualityStandardsCertificates',
  'financialMarketingDocuments.detailedMarketingPlanWithMarketAnalysis',
  'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.budgetedProfitAndLossAccountFiveYears',
  'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.projectedCashFlowStatementFiveYears',
  'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.balanceSheetsFiveYears',
  'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.financialAndMarketingFeasibilityQuestionnaire',
  'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.certificateOfIncorporation',
  'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form01',
  'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form15',
  'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form18',
  'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form19',
  'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form20',
  'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.businessNameRegistrationCertificate',
  'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.partnershipBusinessRegistrationCertificate',
  'financialMarketingDocuments.certifiedStaffOrganizationalStructure',
  'financialMarketingDocuments.certifiedTaxRegistrationDocuments.tinCertificate',
  'financialMarketingDocuments.certifiedTaxRegistrationDocuments.vatRegistrationCertificate',
  'financialMarketingDocuments.certifiedCRIBReport',
  'financialMarketingDocuments.certifiedAuditedFinancialStatementsPastThreeYears',
  'financialMarketingDocuments.etfReports',
  'financialMarketingDocuments.epfReports',
  'financialMarketingDocuments.utilityBills',
  'financialMarketingDocuments.leaseAgreement',
  'financialMarketingDocuments.deedAndSurveyPlan',
];

const enOnly = (en) => ({ en, si: '', ta: '' });
const siOnly = (si) => ({ en: '', si, ta: '' });
const taOnly = (ta) => ({ en: '', si: '', ta });
const docState = (isProvided = false) => ({ isProvided });

const getPath = (obj, dotPath) =>
  dotPath.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);

/** Builds the exact English-only payload sent by ApplicationV2Api.submitResearchCommercializationApplication. */
function buildEnglishPayload({
  projectCategory = 'PROJECT_CATEGORY_01',
  isExistingBusinessEntity = false,
  businessRegistrationType = undefined,
} = {}) {
  return {
    projectInformation: {
      projectName: enOnly('Solar-Powered Precision Drip Irrigation Controller'),
      briefIntroduction: enOnly(
        'An IoT-enabled solar drip irrigation controller reducing dry-zone water consumption by 40%.'
      ),
      applyingInstitutionName: enOnly('University of Peradeniya Innovation Hub'),
      institutionAddress: enOnly('Peradeniya, Kandy 20400, Sri Lanka'),
      institutionNature: 'UNIVERSITY_HIGHER_EDUCATION_INSTITUTION',
      otherInstitutionNature: enOnly(''),
      projectCategory,
      businessRegistrationNumber: isExistingBusinessEntity ? 'PV-102938' : undefined,
      taxIdentificationNumber: isExistingBusinessEntity ? 'TIN-99887766' : undefined,
      isExistingBusinessEntity,
      principalInvestigator: {
        name: enOnly('Dr. Nimal Perera'),
        designation: enOnly('Senior Lecturer in Agricultural Engineering'),
        telephoneNumber: '+94771234567',
        email: 'nimal.perera@example.lk',
      },
      applicationCoordinatingOfficer: {
        isSameAsPrincipalInvestigator: !isExistingBusinessEntity,
        name: enOnly(isExistingBusinessEntity ? 'Kamal Silva' : ''),
        designation: enOnly(isExistingBusinessEntity ? 'Commercialization Coordinator' : ''),
        telephoneNumber: isExistingBusinessEntity ? '+94719876543' : undefined,
        ...(isExistingBusinessEntity ? { email: 'kamal.silva@example.lk' } : {}),
      },
      projectImplementingLocation: enOnly('Anuradhapura District, North Central Province'),
    },
    minimumEligibility: {
      prototypeOrPilotProjectStatus: 'BOTH_REQUIREMENTS_FULFILLED',
      systematicRDMethodologyStatus: 'DEVELOPED_FOLLOWING_SYSTEMATIC_RD_METHODOLOGY',
    },
    technicalEvaluationDocuments: {
      detailedRDInnovationDescription: docState(true),
      detailedRDMethodology: docState(true),
      principalInvestigatorAndProjectTeamQualifications: docState(true),
      detailedCommercializationPlan: docState(true),
      detailedExpenditurePlan: {
        totalEstimatedProjectCostPlan: docState(true),
        nirdcFundingExpenditurePlan: docState(true),
        otherSourcesExpenditurePlan: docState(true),
      },
      detailedMilestoneBasedFundDisbursementPlan: docState(true),
      technicalSpecificationsDrawingsDesignsAndProcessNotes: docState(true),
      prototypeEquipmentOrProductionProcessPhotosAndVideos: docState(true),
      supportingTechnicalCollaborationOrLegalDocuments: {
        isApplicable: true,
        isProvided: true,
      },
      laboratoryOrFieldValidationReports: docState(true),
      researchResultsDataPublicationsAndConferencePapers: docState(false),
      patentAndIntellectualPropertyDocuments: docState(false),
      qualityStandardsCertificates: docState(false),
    },
    financialProvisions: {
      totalEstimatedProjectCost: projectCategory === 'PROJECT_CATEGORY_01' ? 10000000 : 50000000,
      expectedFundingFromNIRDC: projectCategory === 'PROJECT_CATEGORY_01' ? 8500000 : 45000000,
      expectedFundingFromOtherSources: 500000,
      applicantOwnContribution: projectCategory === 'PROJECT_CATEGORY_01' ? 1000000 : 4500000,
    },
    financialMarketingDocuments: {
      detailedMarketingPlanWithMarketAnalysis: docState(true),
      nirdcFinancialAndMarketingSupportingDocuments: {
        budgetedProfitAndLossAccountFiveYears: docState(true),
        projectedCashFlowStatementFiveYears: docState(true),
        balanceSheetsFiveYears: docState(true),
        financialAndMarketingFeasibilityQuestionnaire: docState(true),
      },
      certifiedBusinessRegistrationDocuments: {
        businessRegistrationType,
        companyRegistration: {
          certificateOfIncorporation: docState(isExistingBusinessEntity),
          form01: docState(isExistingBusinessEntity),
          form15: docState(isExistingBusinessEntity),
          form18: docState(isExistingBusinessEntity),
          form19: docState(isExistingBusinessEntity),
          form20: docState(isExistingBusinessEntity),
        },
        businessNameRegistrationCertificate: docState(false),
        partnershipBusinessRegistrationCertificate: docState(false),
      },
      certifiedStaffOrganizationalStructure: docState(isExistingBusinessEntity),
      certifiedTaxRegistrationDocuments: {
        tinCertificate: docState(isExistingBusinessEntity),
        vatRegistrationCertificate: docState(isExistingBusinessEntity),
      },
      certifiedCRIBReport: docState(isExistingBusinessEntity),
      certifiedAuditedFinancialStatementsPastThreeYears: docState(isExistingBusinessEntity),
      etfReports: docState(false),
      epfReports: docState(false),
      utilityBills: docState(false),
      leaseAgreement: docState(false),
      deedAndSurveyPlan: docState(false),
    },
  };
}

describe('Research Commercialization Application V2 — English, Sinhala & Tamil Form Save Flow', () => {
  let server;
  let baseUrl;
  let savedDocs = [];
  let originalSave;
  const testUserId = new mongoose.Types.ObjectId().toString();
  const userToken = jwt.sign(
    { id: testUserId, role: 'USER', email: 'nimal.perera@example.lk' },
    process.env.SECRET_KEY,
    { algorithm: 'HS256', expiresIn: '1h' }
  );

  before(async () => {
    // Intercept Mongoose .save() so real Mongoose schema validation runs without requiring live MongoDB
    originalSave = ResearchCommercializationApplicationV2.prototype.save;
    ResearchCommercializationApplicationV2.prototype.save = async function mockedSave() {
      const validationError = this.validateSync();
      if (validationError) {
        throw validationError;
      }
      const plain = this.toObject();
      savedDocs.push(plain);
      return this;
    };

    const app = express();
    app.use(bodyParser.urlencoded({ extended: false, limit: '50mb' }));
    app.use(bodyParser.json({ limit: '50mb' }));
    app.use(
      fileUpload({
        useTempFiles: true,
        tempFileDir: os.tmpdir(),
        limits: { fileSize: 50 * 1024 * 1024 },
      })
    );
    app.use('/api/v2/research-commercialization-applications', ResearchCommercializationApplicationV2Route);

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api/v2/research-commercialization-applications`;
  });

  after(async () => {
    ResearchCommercializationApplicationV2.prototype.save = originalSave;
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  beforeEach(() => {
    savedDocs = [];
    uploadedCalls.length = 0;
  });

  it('saves an English-only Category 01 application with multipart files and passes Mongoose validation', async () => {
    const payload = buildEnglishPayload({
      projectCategory: 'PROJECT_CATEGORY_01',
      isExistingBusinessEntity: false,
    });

    const form = new FormData();
    form.append('data', JSON.stringify(payload));

    const mandatoryStep5Fields = [
      'financialMarketingDocuments.detailedMarketingPlanWithMarketAnalysis',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.budgetedProfitAndLossAccountFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.projectedCashFlowStatementFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.balanceSheetsFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.financialAndMarketingFeasibilityQuestionnaire',
    ];
    const sampleTechFields = [
      'technicalEvaluationDocuments.detailedRDInnovationDescription',
      'technicalEvaluationDocuments.supportingTechnicalCollaborationOrLegalDocuments',
    ];

    for (const field of [...sampleTechFields, ...mandatoryStep5Fields]) {
      form.append(field, new Blob(['%PDF-1.4 test content'], { type: 'application/pdf' }), 'sample.pdf');
    }
    form.append(
      'technicalEvaluationDocuments.detailedRDInnovationDescription.additionalFileUrls',
      new Blob(['appendix-1'], { type: 'application/pdf' }),
      'appendix-1.pdf'
    );

    const res = await fetch(`${baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201 Created, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.equal(savedDocs.length, 1);

    const saved = savedDocs[0];
    assert.match(saved.applicationId, /^RCAV2-/);
    assert.equal(String(saved.userId), testUserId);
    assert.equal(saved.applicationStatus, 'PENDING');
    assert.equal(saved.projectInformation.projectName.en, 'Solar-Powered Precision Drip Irrigation Controller');
    assert.equal(saved.projectInformation.projectName.si, '');
    assert.equal(saved.projectInformation.projectName.ta, '');
    assert.equal(saved.projectInformation.projectCategory, 'PROJECT_CATEGORY_01');
    assert.equal(saved.projectInformation.principalInvestigator.email, 'nimal.perera@example.lk');
    assert.equal(saved.financialProvisions.totalEstimatedProjectCost, 10000000);
    assert.equal(saved.financialProvisions.expectedFundingFromNIRDC, 8500000);

    // Verify primary, additional, and isApplicable fields were preserved
    const techDesc = saved.technicalEvaluationDocuments.detailedRDInnovationDescription;
    assert.equal(techDesc.isProvided, true);
    assert.match(techDesc.fileUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);
    assert.equal(techDesc.additionalFileUrls.length, 1);

    const collabDoc = saved.technicalEvaluationDocuments.supportingTechnicalCollaborationOrLegalDocuments;
    assert.equal(collabDoc.isApplicable, true);
    assert.equal(collabDoc.isProvided, true);
    assert.match(collabDoc.fileUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);

    for (const field of mandatoryStep5Fields) {
      const savedDocField = getPath(saved, field);
      assert.equal(savedDocField.isProvided, true, `Expected isProvided=true for ${field}`);
      assert.match(savedDocField.fileUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);
    }
  });

  it('saves an English-only Category 02 Existing Business (Private Limited) application with all 38 documents', async () => {
    const payload = buildEnglishPayload({
      projectCategory: 'PROJECT_CATEGORY_02',
      isExistingBusinessEntity: true,
      businessRegistrationType: 'PRIVATE_LIMITED_COMPANY',
    });

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    for (const field of ALL_38_DOCUMENT_FIELDS) {
      form.append(field, new Blob(['dummy-doc'], { type: 'application/pdf' }), `${field.split('.').pop()}.pdf`);
    }

    const res = await fetch(`${baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201 Created, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.equal(savedDocs.length, 1);
    assert.equal(uploadedCalls.length, 38);

    const saved = savedDocs[0];
    assert.equal(saved.projectInformation.projectCategory, 'PROJECT_CATEGORY_02');
    assert.equal(saved.projectInformation.isExistingBusinessEntity, true);
    assert.equal(
      saved.financialMarketingDocuments.certifiedBusinessRegistrationDocuments.businessRegistrationType,
      'PRIVATE_LIMITED_COMPANY'
    );
    assert.equal(saved.projectInformation.applicationCoordinatingOfficer.name.en, 'Kamal Silva');

    for (const field of ALL_38_DOCUMENT_FIELDS) {
      const savedField = getPath(saved, field);
      assert.equal(savedField?.isProvided, true, `Expected isProvided=true on ${field}`);
      assert.match(savedField?.fileUrl || '', /^https:\/\/test-bucket\.s3\.amazonaws\.com\//, `Missing fileUrl on ${field}`);
    }
  });

  it('saves a Sinhala-only Category 01 application with multipart files and passes Mongoose validation', async () => {
    const payload = buildEnglishPayload({
      projectCategory: 'PROJECT_CATEGORY_01',
      isExistingBusinessEntity: false,
    });
    payload.projectInformation.projectName = siOnly('සූර්ය බලයෙන් ක්‍රියාත්මක වන බිංදු ජල සම්පාදන පාලකය');
    payload.projectInformation.briefIntroduction = siOnly(
      'වියළි කලාපීය ගොවිතැනේ ජල පරිභෝජනය 40%කින් අඩු කරන ස්මාර්ට් බිංදු ජල සම්පාදන පද්ධතියකි.'
    );
    payload.projectInformation.applyingInstitutionName = siOnly('පේරාදෙණිය විශ්වවිද්‍යාලයීය නවෝත්පාදන මධ්‍යස්ථානය');
    payload.projectInformation.institutionAddress = siOnly('පේරාදෙණිය, මහනුවර 20400, ශ්‍රී ලංකාව');
    payload.projectInformation.principalInvestigator.name = siOnly('ආචාර්ය නිමල් පෙරේරා');
    payload.projectInformation.principalInvestigator.designation = siOnly('ජ්‍යෙෂ්ඨ කථිකාචාර්ය');
    payload.projectInformation.projectImplementingLocation = siOnly('අනුරාධපුර දිස්ත්‍රික්කය, උතුරු මැද පළාත');

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    const mandatoryStep5Fields = [
      'financialMarketingDocuments.detailedMarketingPlanWithMarketAnalysis',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.budgetedProfitAndLossAccountFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.projectedCashFlowStatementFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.balanceSheetsFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.financialAndMarketingFeasibilityQuestionnaire',
    ];
    for (const field of mandatoryStep5Fields) {
      form.append(field, new Blob(['%PDF-1.4 sinhala-doc'], { type: 'application/pdf' }), 'sinhala-doc.pdf');
    }

    const res = await fetch(`${baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201 Created, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.equal(savedDocs.length, 1);

    const saved = savedDocs[0];
    assert.match(saved.applicationId, /^RCAV2-/);
    assert.equal(saved.projectInformation.projectName.si, 'සූර්ය බලයෙන් ක්‍රියාත්මක වන බිංදු ජල සම්පාදන පාලකය');
    assert.equal(saved.projectInformation.projectName.en, '');
    assert.equal(saved.projectInformation.projectName.ta, '');
    assert.equal(saved.projectInformation.principalInvestigator.name.si, 'ආචාර්ය නිමල් පෙරේරා');
    assert.equal(saved.projectInformation.projectImplementingLocation.si, 'අනුරාධපුර දිස්ත්‍රික්කය, උතුරු මැද පළාත');
    assert.equal(uploadedCalls.length, 5);
  });

  it('saves a Tamil-only Category 01 application with multipart files and passes Mongoose validation', async () => {
    const payload = buildEnglishPayload({
      projectCategory: 'PROJECT_CATEGORY_01',
      isExistingBusinessEntity: false,
    });
    payload.projectInformation.projectName = taOnly('சூரிய சக்தியில் இயங்கும் சொட்டு நீர்ப்பாசனக் கட்டுப்படுத்தி');
    payload.projectInformation.briefIntroduction = taOnly(
      'வறண்ட வலய விவசாயத்தில் நீர் நுகர்வை 40% குறைக்கும் திறன் கொண்ட ஸ்மார்ட் சொட்டு நீர்ப்பாசன முறைமை.'
    );
    payload.projectInformation.applyingInstitutionName = taOnly('பேராதனைப் பல்கலைக்கழக புத்தாக்க மையம்');
    payload.projectInformation.institutionAddress = taOnly('பேராதனை, கண்டி 20400, இலங்கை');
    payload.projectInformation.principalInvestigator.name = taOnly('கலாநிதி நிமல் பெரேரா');
    payload.projectInformation.principalInvestigator.designation = taOnly('சிரேஷ்ட விரிவுரையாளர்');
    payload.projectInformation.projectImplementingLocation = taOnly('அனுராதபுரம் மாவட்டம், வடமத்திய மாகாணம்');

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    const mandatoryStep5Fields = [
      'financialMarketingDocuments.detailedMarketingPlanWithMarketAnalysis',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.budgetedProfitAndLossAccountFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.projectedCashFlowStatementFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.balanceSheetsFiveYears',
      'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.financialAndMarketingFeasibilityQuestionnaire',
    ];
    for (const field of mandatoryStep5Fields) {
      form.append(field, new Blob(['%PDF-1.4 tamil-doc'], { type: 'application/pdf' }), 'tamil-doc.pdf');
    }

    const res = await fetch(`${baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201 Created, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.equal(savedDocs.length, 1);

    const saved = savedDocs[0];
    assert.match(saved.applicationId, /^RCAV2-/);
    assert.equal(saved.projectInformation.projectName.ta, 'சூரிய சக்தியில் இயங்கும் சொட்டு நீர்ப்பாசனக் கட்டுப்படுத்தி');
    assert.equal(saved.projectInformation.projectName.en, '');
    assert.equal(saved.projectInformation.projectName.si, '');
    assert.equal(saved.projectInformation.principalInvestigator.name.ta, 'கலாநிதி நிமல் பெரேரா');
    assert.equal(saved.projectInformation.projectImplementingLocation.ta, 'அனுராதபுரம் மாவட்டம், வடமத்திய மாகாணம்');
    assert.equal(uploadedCalls.length, 5);
  });

  it('rejects an invalid enum value with HTTP 400 ValidationError', async () => {
    const payload = buildEnglishPayload();
    payload.projectInformation.projectCategory = 'INVALID_CATEGORY';

    const form = new FormData();
    form.append('data', JSON.stringify(payload));

    const res = await fetch(`${baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.status, false);
    assert.equal(savedDocs.length, 0);
  });

  it('rejects unauthenticated requests with HTTP 401', async () => {
    const form = new FormData();
    form.append('data', JSON.stringify(buildEnglishPayload()));

    const res = await fetch(`${baseUrl}/create`, {
      method: 'POST',
      body: form,
    });
    assert.equal(res.status, 401);
    assert.equal(savedDocs.length, 0);
  });
});
