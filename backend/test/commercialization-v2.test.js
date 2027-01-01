const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const {
  installS3Stub,
  startV2TestServer,
  createTestUserToken,
  enOnly,
  siOnly,
  taOnly,
} = require('./helpers/v2TestHarness');

const uploadedCalls = installS3Stub();
const CommercializationApplication = require('../schemas/CommercializationApplicationSchema');
const CommercializationApplicationV2Route = require('../routes/CommercializationApplicationV2Route');

/** Builds the exact English-only payload sent by ApplicationV2Api.submitCommercializationApplication. */
function buildEnglishCommercializationPayload() {
  return {
    sectionA1_projectDetails: {
      projectName: enOnly('Automated Cinnamon Quills Grading & Processing Line'),
      briefDescriptionOfInnovation: enOnly(
        'Vision-guided automated grading machine improving export cinnamon quality consistency.'
      ),
      applyingInstitutionName: enOnly('Ceylon Spice Tech (Pvt) Ltd'),
      institutionAddress: enOnly('No. 42, Galle Road, Matara, Sri Lanka'),
      institutionNature: {
        isGovernmentInstitution: false,
        isUniversityOrHigherEd: false,
        isResearchInstitution: false,
        isPrivateCompany: true,
        isStartup: false,
        isOther: false,
        otherDescription: enOnly(''),
      },
      businessRegistrationNumber: 'PV-00234567',
      taxIdentificationNumber: 'TIN-123456789',
      principalInvestigator: {
        name: enOnly('Eng. Ruwan Jayasinghe'),
        designation: enOnly('Chief Technology Officer'),
        telephoneNumber: '+94771112233',
        emailAddress: 'ruwan@ceylonspicetech.lk',
      },
      applicationCoordinatingOfficer: {
        name: enOnly('Sanduni Fernando'),
        designation: enOnly('Project Manager'),
        telephoneNumber: '+94712223344',
        emailAddress: 'sanduni@ceylonspicetech.lk',
      },
      projectImplementationLocation: enOnly('Matara Industrial Zone, Southern Province'),
    },
    sectionB_trlAndMinimumQualifications: {
      rndMethodologyFollowed: true,
      prototypeCreatedAndTested: true,
      pilotProjectSuccessfullyCompleted: true,
      projectIsTrl6OrHigher: true,
    },
    sectionC_documentsChecklist: {
      technicalAndScientificMerit: {
        detailedProjectProposal: true,
        proofOfConceptData: true,
        freedomToOperate: true,
        cvsAndSkillsOfTeam: true,
        technicalSpecsAndDiagrams: true,
        researchResultsAndCertificates: true,
      },
      commercializationAndMarketPotential: {
        businessAndCommercializationPlan: true,
        marketAnalysis: true,
        scalingRoadmap: true,
      },
      bankConfirmationAndFinancialDoc: {
        bankConfirmation: true,
        financialStatementsAndETF_EPF: true,
        budgetBreakdown: true,
        threeQuotationsForCapEx: true,
        fiveYearFinancialProjections: true,
        coFundingEvidence: true,
      },
      legalAndRegulatoryCompliance: {
        institutionalRegistrationDocs: true,
        certifiedOrganizationalStructureAndTIN: true,
        regulatoryPathwayAndApproval: true,
        declarationsOfComplianceAndRights: true,
        utilityBillsLeaseDeedSurvey: true,
      },
    },
    sectionD_financialProvisionsSummary: {
      totalEstimatedProjectCost: 250000000,
      expectedFinancialProvisionFromNIRDC: 150000000,
      provisionsFromOtherSources: 50000000,
      applicantInstitutionContribution: 50000000,
    },
    sectionE_milestoneDisbursementPlan: [
      {
        trancheNumber: enOnly('Tranche 1'),
        expectedFundPercentage: 40,
        maximumAmount: 60000000,
        milestonesAndExpectedKPIs: enOnly('Procurement and installation of optical grading unit.'),
      },
      {
        trancheNumber: enOnly('Tranche 2'),
        expectedFundPercentage: 60,
        maximumAmount: 90000000,
        milestonesAndExpectedKPIs: enOnly('Full commercial commissioning and export batch certification.'),
      },
    ],
    sectionF_declarationsAndSignatures: {
      principalInvestigatorDeclaration: {
        name: enOnly('Eng. Ruwan Jayasinghe'),
        designation: enOnly('Chief Technology Officer'),
        isSigned: true,
        dateSigned: '2026-12-20',
      },
      headOfInstitutionApproval: {
        name: enOnly('Mr. Ajith Bandara'),
        designation: enOnly('Managing Director'),
        isSignedAndSealed: true,
        dateSigned: '2026-12-20',
      },
    },
  };
}

describe('Commercialization Application V2 (Up to 500M) — English, Sinhala & Tamil Form Save Flow', () => {
  let harness;
  let storedDocs = [];
  let originalSave;
  let originalFindOne;
  const { userId, token } = createTestUserToken('ruwan@ceylonspicetech.lk');

  before(async () => {
    originalSave = CommercializationApplication.prototype.save;
    originalFindOne = CommercializationApplication.findOne;

    CommercializationApplication.prototype.save = async function mockedSave() {
      const validationError = this.validateSync();
      if (validationError) {
        throw validationError;
      }
      const existingIdx = storedDocs.findIndex((d) => String(d._id) === String(this._id));
      if (existingIdx >= 0) {
        storedDocs[existingIdx] = this;
      } else {
        storedDocs.push(this);
      }
      return this;
    };

    CommercializationApplication.findOne = function mockedFindOne(query = {}) {
      const execute = () => {
        const matches = storedDocs.filter((doc) => {
          if (query.userId && String(doc.userId) !== String(query.userId)) return false;
          if (query.applicationStatus && doc.applicationStatus !== query.applicationStatus) return false;
          return true;
        });
        return matches.length > 0 ? matches[matches.length - 1] : null;
      };
      const queryObj = {
        sort() {
          return this;
        },
        select() {
          return this;
        },
        then(resolve, reject) {
          return Promise.resolve(execute()).then(resolve, reject);
        },
      };
      return queryObj;
    };

    harness = await startV2TestServer(
      '/api/v2/commercialization-applications',
      CommercializationApplicationV2Route
    );
  });

  after(async () => {
    CommercializationApplication.prototype.save = originalSave;
    CommercializationApplication.findOne = originalFindOne;
    if (harness) await harness.close();
  });

  beforeEach(() => {
    storedDocs = [];
    uploadedCalls.length = 0;
  });

  it('blocks submission with HTTP 403 GUIDELINES_NOT_READ before guidelines are confirmed', async () => {
    const form = new FormData();
    form.append('data', JSON.stringify(buildEnglishCommercializationPayload()));

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 403);
    assert.equal(body.label, 'GUIDELINES_NOT_READ');
    assert.equal(storedDocs.length, 0);
  });

  it('confirms guidelines and saves a full English-only Commercialization V2 application with files', async () => {
    // 1. Confirm guidelines read (creates DRAFT)
    const patchRes = await fetch(`${harness.baseUrl}/guidelines-status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isReadGuidelines: true }),
    });
    const patchBody = await patchRes.json();
    assert.equal(patchRes.status, 200);
    assert.equal(patchBody.data.isReadGuidelines, true);

    // Verify GET guidelines-status reports true
    const getRes = await fetch(`${harness.baseUrl}/guidelines-status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const getBody = await getRes.json();
    assert.equal(getRes.status, 200);
    assert.equal(getBody.data.isReadGuidelines, true);

    // 2. Submit full English application + requiredDocuments
    const payload = buildEnglishCommercializationPayload();
    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    form.append(
      'requiredDocumentTypes',
      JSON.stringify([enOnly('Detailed Project Proposal'), enOnly('Bank Confirmation Letter')])
    );
    form.append(
      'requiredDocuments',
      new Blob(['%PDF-1.4 proposal'], { type: 'application/pdf' }),
      'proposal.pdf'
    );
    form.append(
      'requiredDocuments',
      new Blob(['%PDF-1.4 bank'], { type: 'application/pdf' }),
      'bank-letter.pdf'
    );

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.match(body.data.applicationId, /^COMM-/);
    assert.equal(body.data.applicationStatus, 'PENDING');
    assert.equal(storedDocs.length, 1);

    const saved = storedDocs[0].toObject();
    assert.equal(String(saved.userId), userId);
    assert.equal(saved.isReadGuidelines, true);
    assert.equal(
      saved.sectionA1_projectDetails.projectName.en,
      'Automated Cinnamon Quills Grading & Processing Line'
    );
    assert.equal(saved.sectionA1_projectDetails.projectName.si, '');
    assert.equal(saved.sectionA1_projectDetails.projectName.ta, '');
    assert.equal(saved.sectionD_financialProvisionsSummary.totalEstimatedProjectCost, 250000000);
    assert.equal(saved.sectionE_milestoneDisbursementPlan.length, 2);
    assert.equal(saved.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.isSigned, true);
    assert.equal(saved.requiredDocuments.length, 2);
    assert.equal(saved.requiredDocuments[0].documentType.en, 'Detailed Project Proposal');
    assert.match(saved.requiredDocuments[0].fileUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);
    assert.equal(uploadedCalls.length, 2);
  });

  it('confirms guidelines and saves a full Sinhala-only Commercialization V2 application with files', async () => {
    const patchRes = await fetch(`${harness.baseUrl}/guidelines-status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isReadGuidelines: true }),
    });
    assert.equal(patchRes.status, 200);

    const payload = buildEnglishCommercializationPayload();
    payload.sectionA1_projectDetails.projectName = siOnly('ස්වයංක්‍රීය කුරුඳු ශ්‍රේණිගත කිරීමේ සහ සැකසුම් යන්ත්‍රය');
    payload.sectionA1_projectDetails.briefDescriptionOfInnovation = siOnly(
      'අපනයන කුරුඳු ගුණාත්මකභාවය ඉහළ නංවන ස්වයංක්‍රීය ශ්‍රේණිගත කිරීමේ තාක්ෂණයකි.'
    );
    payload.sectionA1_projectDetails.applyingInstitutionName = siOnly('සිලෝන් ස්පයිස් ටෙක් (පුද්ගලික) සමාගම');
    payload.sectionA1_projectDetails.institutionAddress = siOnly('අංක 42, ගාලු පාර, මාතර, ශ්‍රී ලංකාව');
    payload.sectionA1_projectDetails.principalInvestigator.name = siOnly('ඉංජිනේරු රුවන් ජයසිංහ');
    payload.sectionA1_projectDetails.principalInvestigator.designation = siOnly('ප්‍රධාන තාක්ෂණ නිලධාරී');
    payload.sectionA1_projectDetails.applicationCoordinatingOfficer.name = siOnly('සඳුනි ප්‍රනාන්දු');
    payload.sectionA1_projectDetails.applicationCoordinatingOfficer.designation = siOnly('ව්‍යාපෘති කළමනාකරු');
    payload.sectionA1_projectDetails.projectImplementationLocation = siOnly('මාතර කර්මාන්තපුරය, දකුණු පළාත');
    payload.sectionE_milestoneDisbursementPlan = [
      {
        trancheNumber: siOnly('වාරික 1'),
        expectedFundPercentage: 40,
        maximumAmount: 60000000,
        milestonesAndExpectedKPIs: siOnly('දෘශ්‍ය ශ්‍රේණිගත කිරීමේ ඒකකය මිලදී ගැනීම සහ ස්ථාපනය කිරීම.'),
      },
      {
        trancheNumber: siOnly('වාරික 2'),
        expectedFundPercentage: 60,
        maximumAmount: 90000000,
        milestonesAndExpectedKPIs: siOnly('පූර්ණ වාණිජ නිෂ්පාදනය ආරම්භ කිරීම සහ අපනයන සහතික ලබා ගැනීම.'),
      },
    ];
    payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.name = siOnly('ඉංජිනේරු රුවන් ජයසිංහ');
    payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.designation = siOnly('ප්‍රධාන තාක්ෂණ නිලධාරී');
    payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.name = siOnly('අජිත් බණ්ඩාර මහතා');
    payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.designation = siOnly('කළමනාකාර අධ්‍යක්ෂ');

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    form.append('requiredDocumentTypes', JSON.stringify([siOnly('සවිස්තරාත්මක ව්‍යාපෘති යෝජනාව')]));
    form.append(
      'requiredDocuments',
      new Blob(['%PDF-1.4 sinhala-proposal'], { type: 'application/pdf' }),
      'sinhala-proposal.pdf'
    );

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.match(body.data.applicationId, /^COMM-/);

    const saved = storedDocs[0].toObject();
    assert.equal(saved.sectionA1_projectDetails.projectName.si, 'ස්වයංක්‍රීය කුරුඳු ශ්‍රේණිගත කිරීමේ සහ සැකසුම් යන්ත්‍රය');
    assert.equal(saved.sectionA1_projectDetails.projectName.en, '');
    assert.equal(saved.sectionA1_projectDetails.projectName.ta, '');
    assert.equal(saved.sectionE_milestoneDisbursementPlan[0].trancheNumber.si, 'වාරික 1');
    assert.equal(saved.requiredDocuments[0].documentType.si, 'සවිස්තරාත්මක ව්‍යාපෘති යෝජනාව');
    assert.match(saved.requiredDocuments[0].fileUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);
  });

  it('confirms guidelines and saves a full Tamil-only Commercialization V2 application with files', async () => {
    const patchRes = await fetch(`${harness.baseUrl}/guidelines-status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isReadGuidelines: true }),
    });
    assert.equal(patchRes.status, 200);

    const payload = buildEnglishCommercializationPayload();
    payload.sectionA1_projectDetails.projectName = taOnly('தானியங்கி கறுவாப்பட்டை தரப்படுத்தல் மற்றும் செயலாக்க இயந்திரம்');
    payload.sectionA1_projectDetails.briefDescriptionOfInnovation = taOnly(
      'ஏற்றுமதி கறுவாப்பட்டையின் தரத்தை உயர்த்தும் தானியங்கி ஒளியியல் தரப்படுத்தல் தொழில்நுட்பம்.'
    );
    payload.sectionA1_projectDetails.applyingInstitutionName = taOnly('சிலோன் ஸ்பைஸ் டெக் (தனியார்) கம்பனி');
    payload.sectionA1_projectDetails.institutionAddress = taOnly('இல. 42, காலி வீதி, மாத்தறை, இலங்கை');
    payload.sectionA1_projectDetails.principalInvestigator.name = taOnly('பொறியியலாளர் ருவன் ஜயசிங்க');
    payload.sectionA1_projectDetails.principalInvestigator.designation = taOnly('பிரதான தொழில்நுட்ப அதிகாரி');
    payload.sectionA1_projectDetails.applicationCoordinatingOfficer.name = taOnly('சந்துனி பெர்னாண்டோ');
    payload.sectionA1_projectDetails.applicationCoordinatingOfficer.designation = taOnly('கருத்திட்ட முகாமையாளர்');
    payload.sectionA1_projectDetails.projectImplementationLocation = taOnly('மாத்தறை கைத்தொழில் வலயம், தென் மாகாணம்');
    payload.sectionE_milestoneDisbursementPlan = [
      {
        trancheNumber: taOnly('தவணை 1'),
        expectedFundPercentage: 40,
        maximumAmount: 60000000,
        milestonesAndExpectedKPIs: taOnly('ஒளியியல் தரப்படுத்தல் அலகைக் கொள்வனவு செய்து நிறுவுதல்.'),
      },
      {
        trancheNumber: taOnly('தவணை 2'),
        expectedFundPercentage: 60,
        maximumAmount: 90000000,
        milestonesAndExpectedKPIs: taOnly('முழு வணிக உற்பத்தியை ஆரம்பித்தல் மற்றும் ஏற்றுமதி சான்றிதழ் பெறுதல்.'),
      },
    ];
    payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.name = taOnly('பொறியியலாளர் ருவன் ஜயசிங்க');
    payload.sectionF_declarationsAndSignatures.principalInvestigatorDeclaration.designation = taOnly('பிரதான தொழில்நுட்ப அதிகாரி');
    payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.name = taOnly('திரு. அஜித் பண்டார');
    payload.sectionF_declarationsAndSignatures.headOfInstitutionApproval.designation = taOnly('முகாமைத்துவப் பணிப்பாளர்');

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    form.append('requiredDocumentTypes', JSON.stringify([taOnly('விரிவான கருத்திட்ட முன்மொழிவு')]));
    form.append(
      'requiredDocuments',
      new Blob(['%PDF-1.4 tamil-proposal'], { type: 'application/pdf' }),
      'tamil-proposal.pdf'
    );

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.match(body.data.applicationId, /^COMM-/);

    const saved = storedDocs[0].toObject();
    assert.equal(saved.sectionA1_projectDetails.projectName.ta, 'தானியங்கி கறுவாப்பட்டை தரப்படுத்தல் மற்றும் செயலாக்க இயந்திரம்');
    assert.equal(saved.sectionA1_projectDetails.projectName.en, '');
    assert.equal(saved.sectionA1_projectDetails.projectName.si, '');
    assert.equal(saved.sectionE_milestoneDisbursementPlan[0].trancheNumber.ta, 'தவணை 1');
    assert.equal(saved.requiredDocuments[0].documentType.ta, 'விரிவான கருத்திட்ட முன்மொழிவு');
    assert.match(saved.requiredDocuments[0].fileUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);
  });

  it('rejects unauthenticated create requests with HTTP 401', async () => {
    const form = new FormData();
    form.append('data', JSON.stringify(buildEnglishCommercializationPayload()));

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      body: form,
    });
    assert.equal(res.status, 401);
  });
});
