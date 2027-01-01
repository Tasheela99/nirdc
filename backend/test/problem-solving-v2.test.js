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
const ProblemSolvingV2 = require('../schemas/ProblemSolvingV2Schema');
const ProblemSolvingV2Route = require('../routes/ProblemSolvingV2Route');

/** Builds the exact English-only payload sent by ApplicationV2Api.submitProblemSolvingApplication. */
function buildEnglishProblemSolvingPayload() {
  return {
    applicantDetails: {
      organizationName: enOnly('Ceylon MedTech Innovations (Pvt) Ltd'),
      organizationType: 'PRIVATE_SECTOR_COMPANY',
      contactPersonName: enOnly('Dr. Dilini Gunasekara'),
      designationOrDepartment: enOnly('Head of Regulatory Affairs'),
      officialAddress: enOnly('No. 95, Baseline Road, Colombo 09, Sri Lanka'),
      email: 'dilini@ceylonmedtech.lk',
      phone: '+94778889900',
      businessRegistrationNumber: 'PV-00554433',
    },
    projectOverview: {
      projectName: enOnly('Locally Manufactured Portable Pulse Oximeter'),
      targetSectorIndustry: 'MEDICAL_DEVICES_HEALTHCARE_PHARMA',
      otherSectorIndustryDetails: enOnly(''),
      currentTrl: 'TRL_7_FULL_SCALE_PRE_COMMERCIAL_PILOT',
      ipStatus: 'PATENT_GRANTED',
    },
    bottleneckDetails: {
      regulatoryAuthorities: ['NMRA', 'SLSI'],
      otherAuthorityDetails: enOnly(''),
      natureOfChallenges: ['PRODUCT_REGISTRATION_CLINICAL_TRIAL', 'LACK_OF_TESTING_STANDARDS_ISO'],
      otherChallengeDetails: enOnly(''),
      detailedDescription: enOnly(
        'Dossier evaluation for Class IIa medical device registration has been pending for 11 months due to missing local ISO 80601 testing accreditation.'
      ),
      communicationHistory: [
        {
          dateOfSubmission: '2026-02-10',
          referenceNumber: 'NMRA/MD/2026/0412',
          authorityOrDivision: 'NMRA Medical Devices Division',
          currentStatusOrResponse: 'Awaiting accredited electromagnetic compatibility test report',
        },
      ],
    },
    socioEconomicImpact: {
      expectedCommercializationDate: '2027-03-01',
      expectedImportSubstitutionValue: 120000000,
      expectedImportSubstitutionCurrency: 'LKR',
      exportPotentialAndTargetMarkets: enOnly('South Asia and East Africa regional hospital supply chains.'),
      nationalStrategicImportance: enOnly('Reduces hospital reliance on imported ICU monitoring consumables.'),
      directImpactOfDelay: enOnly('Delayed entry causes Rs. 10M monthly import outflow and idle local assembly line.'),
    },
    requestedIntervention: {
      interventions: ['INTER_AGENCY_MEETING', 'TESTING_CERTIFICATION_ACCESS'],
      otherInterventionDetails: enOnly(''),
    },
    checklist: {
      businessRegistrationOrId: { isProvided: true },
      applicationsOrFilesSubmitted: { isProvided: true },
      productTechExecutiveSummary: { isProvided: true },
      financialBudgetSummary: { isProvided: true },
      testReportsCertificatesProvisionalLetters: { isProvided: true },
    },
    declaration: {
      agreedToTerms: true,
      authorizedSignatoryName: enOnly('Dr. Dilini Gunasekara'),
      authorizedSignatoryDesignation: enOnly('Head of Regulatory Affairs'),
      signatureDate: '2026-12-20',
    },
  };
}

describe('Problem Solving Application V2 — English, Sinhala & Tamil Form Save Flow', () => {
  let harness;
  let savedDocs = [];
  let originalSave;
  const { userId, token } = createTestUserToken('dilini@ceylonmedtech.lk');

  before(async () => {
    originalSave = ProblemSolvingV2.prototype.save;
    ProblemSolvingV2.prototype.save = async function mockedSave() {
      const validationError = this.validateSync();
      if (validationError) {
        throw validationError;
      }
      savedDocs.push(this.toObject());
      return this;
    };

    harness = await startV2TestServer(
      '/api/v2/problem-solving-applications',
      ProblemSolvingV2Route
    );
  });

  after(async () => {
    ProblemSolvingV2.prototype.save = originalSave;
    if (harness) await harness.close();
  });

  beforeEach(() => {
    savedDocs = [];
    uploadedCalls.length = 0;
  });

  it('saves a full English-only Problem Solving V2 application with checklist files and requiredDocuments', async () => {
    const payload = buildEnglishProblemSolvingPayload();
    const form = new FormData();
    form.append('data', JSON.stringify(payload));

    const checklistKeys = [
      'checklist.businessRegistrationOrId',
      'checklist.applicationsOrFilesSubmitted',
      'checklist.productTechExecutiveSummary',
      'checklist.financialBudgetSummary',
      'checklist.testReportsCertificatesProvisionalLetters',
    ];
    for (const key of checklistKeys) {
      form.append(key, new Blob(['%PDF-1.4 checklist'], { type: 'application/pdf' }), `${key.split('.')[1]}.pdf`);
    }
    form.append(
      'requiredDocumentTypes',
      JSON.stringify([enOnly('nmra-acknowledgement.pdf')])
    );
    form.append(
      'requiredDocuments',
      new Blob(['%PDF-1.4 nmra'], { type: 'application/pdf' }),
      'nmra-acknowledgement.pdf'
    );

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.equal(savedDocs.length, 1);
    assert.equal(uploadedCalls.length, 6);

    const saved = savedDocs[0];
    assert.match(saved.applicationId, /^PSOL-/);
    assert.equal(String(saved.userId), userId);
    assert.equal(saved.applicationStatus, 'PENDING');
    assert.equal(saved.applicantDetails.organizationName.en, 'Ceylon MedTech Innovations (Pvt) Ltd');
    assert.equal(saved.applicantDetails.organizationName.si, '');
    assert.equal(saved.applicantDetails.organizationName.ta, '');
    assert.equal(saved.projectOverview.currentTrl, 'TRL_7_FULL_SCALE_PRE_COMMERCIAL_PILOT');
    assert.deepEqual(saved.bottleneckDetails.regulatoryAuthorities, ['NMRA', 'SLSI']);
    assert.equal(saved.bottleneckDetails.communicationHistory.length, 1);
    assert.equal(saved.socioEconomicImpact.expectedImportSubstitutionValue, 120000000);
    assert.equal(saved.declaration.agreedToTerms, true);
    assert.match(saved.checklist.businessRegistrationOrId.fileUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);
    assert.equal(saved.requiredDocuments.length, 1);
    assert.equal(saved.requiredDocuments[0].documentType.en, 'nmra-acknowledgement.pdf');
  });

  it('saves a full Sinhala-only Problem Solving V2 application with checklist files and requiredDocuments', async () => {
    const payload = buildEnglishProblemSolvingPayload();
    payload.applicantDetails.organizationName = siOnly('සිලෝන් මෙඩ්ටෙක් ඉනොවේෂන්ස් (පුද්ගලික) සමාගම');
    payload.applicantDetails.contactPersonName = siOnly('ආචාර්ය දිලිනි ගුණසේකර');
    payload.applicantDetails.designationOrDepartment = siOnly('නියාමන කටයුතු ප්‍රධානී');
    payload.applicantDetails.officialAddress = siOnly('අංක 95, බේස්ලයින් පාර, කොළඹ 09, ශ්‍රී ලංකාව');
    payload.projectOverview.projectName = siOnly('දේශීයව නිෂ්පාදිත අතේ ගෙන යා හැකි පල්ස් ඔක්සිමීටරය');
    payload.bottleneckDetails.detailedDescription = siOnly(
      'දේශීය ISO 80601 පරීක්ෂණ ප්‍රතීතනය නොමැති වීම හේතුවෙන් වෛද්‍ය උපකරණ ලියාපදිංචිය මාස 11ක් ප්‍රමාද වී ඇත.'
    );
    payload.socioEconomicImpact.exportPotentialAndTargetMarkets = siOnly('දකුණු ආසියානු සහ නැගෙනහිර අප්‍රිකානු රෝහල් සැපයුම් ජාල.');
    payload.socioEconomicImpact.nationalStrategicImportance = siOnly('ආනයනික දැඩි සත්කාර ඒකක උපකරණ මත රඳා පැවැත්ම අඩු කරයි.');
    payload.socioEconomicImpact.directImpactOfDelay = siOnly('ප්‍රමාදය නිසා මසකට රු. මිලියන 10ක ආනයන වියදමක් සිදු වේ.');
    payload.declaration.authorizedSignatoryName = siOnly('ආචාර්ය දිලිනි ගුණසේකර');
    payload.declaration.authorizedSignatoryDesignation = siOnly('නියාමන කටයුතු ප්‍රධානී');

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    form.append(
      'checklist.businessRegistrationOrId',
      new Blob(['%PDF-1.4 br-si'], { type: 'application/pdf' }),
      'br-si.pdf'
    );
    form.append('requiredDocumentTypes', JSON.stringify([siOnly('NMRA ලැබීම් ලිපිය')]));
    form.append('requiredDocuments', new Blob(['%PDF-1.4 nmra-si'], { type: 'application/pdf' }), 'nmra-si.pdf');

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.equal(savedDocs.length, 1);

    const saved = savedDocs[0];
    assert.match(saved.applicationId, /^PSOL-/);
    assert.equal(saved.applicantDetails.organizationName.si, 'සිලෝන් මෙඩ්ටෙක් ඉනොවේෂන්ස් (පුද්ගලික) සමාගම');
    assert.equal(saved.applicantDetails.organizationName.en, '');
    assert.equal(saved.applicantDetails.organizationName.ta, '');
    assert.equal(saved.projectOverview.projectName.si, 'දේශීයව නිෂ්පාදිත අතේ ගෙන යා හැකි පල්ස් ඔක්සිමීටරය');
    assert.equal(saved.requiredDocuments[0].documentType.si, 'NMRA ලැබීම් ලිපිය');
    assert.equal(uploadedCalls.length, 2);
  });

  it('saves a full Tamil-only Problem Solving V2 application with checklist files and requiredDocuments', async () => {
    const payload = buildEnglishProblemSolvingPayload();
    payload.applicantDetails.organizationName = taOnly('சிலோன் மெட்டெக் புத்தாக்கங்கள் (தனியார்) கம்பனி');
    payload.applicantDetails.contactPersonName = taOnly('கலாநிதி திலினி குணசேகர');
    payload.applicantDetails.designationOrDepartment = taOnly('ஒழுங்குமுறை விவகாரத் தலைவர்');
    payload.applicantDetails.officialAddress = taOnly('இல. 95, பேஸ்லைன் வீதி, கொழும்பு 09, இலங்கை');
    payload.projectOverview.projectName = taOnly('உள்நாட்டில் தயாரிக்கப்பட்ட கையடக்க பல்ஸ் ஒக்ஸிமீட்டர்');
    payload.bottleneckDetails.detailedDescription = taOnly(
      'உள்நாட்டு ISO 80601 பரிசோதனை அங்கீகாரம் இல்லாமையால் மருத்துவ உபகரணப் பதிவு 11 மாதங்களாக தாமதமாகியுள்ளது.'
    );
    payload.socioEconomicImpact.exportPotentialAndTargetMarkets = taOnly('தெற்காசிய மற்றும் கிழக்கு ஆபிரிக்க வைத்தியசாலை விநியோக வலையமைப்புகள்.');
    payload.socioEconomicImpact.nationalStrategicImportance = taOnly('இறக்குமதி செய்யப்படும் தீவிர சிகிச்சைப் பிரிவு உபகரணங்களின் தேவையைக் குறைக்கிறது.');
    payload.socioEconomicImpact.directImpactOfDelay = taOnly('தாமதத்தினால் மாதத்திற்கு ரூ. 10 மில்லியன் இறக்குமதி செலவு ஏற்படுகிறது.');
    payload.declaration.authorizedSignatoryName = taOnly('கலாநிதி திலினி குணசேகர');
    payload.declaration.authorizedSignatoryDesignation = taOnly('ஒழுங்குமுறை விவகாரத் தலைவர்');

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    form.append(
      'checklist.businessRegistrationOrId',
      new Blob(['%PDF-1.4 br-ta'], { type: 'application/pdf' }),
      'br-ta.pdf'
    );
    form.append('requiredDocumentTypes', JSON.stringify([taOnly('NMRA ஒப்புதல் கடிதம்')]));
    form.append('requiredDocuments', new Blob(['%PDF-1.4 nmra-ta'], { type: 'application/pdf' }), 'nmra-ta.pdf');

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, true);
    assert.equal(savedDocs.length, 1);

    const saved = savedDocs[0];
    assert.match(saved.applicationId, /^PSOL-/);
    assert.equal(saved.applicantDetails.organizationName.ta, 'சிலோன் மெட்டெக் புத்தாக்கங்கள் (தனியார்) கம்பனி');
    assert.equal(saved.applicantDetails.organizationName.en, '');
    assert.equal(saved.applicantDetails.organizationName.si, '');
    assert.equal(saved.projectOverview.projectName.ta, 'உள்நாட்டில் தயாரிக்கப்பட்ட கையடக்க பல்ஸ் ஒக்ஸிமீட்டர்');
    assert.equal(saved.requiredDocuments[0].documentType.ta, 'NMRA ஒப்புதல் கடிதம்');
    assert.equal(uploadedCalls.length, 2);
  });

  it('rejects invalid organizationType enum with HTTP 400 ValidationError', async () => {
    const payload = buildEnglishProblemSolvingPayload();
    payload.applicantDetails.organizationType = 'INVALID_ORG_TYPE';

    const form = new FormData();
    form.append('data', JSON.stringify(payload));

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.status, false);
    assert.equal(savedDocs.length, 0);
  });

  it('rejects unauthenticated requests with HTTP 401', async () => {
    const form = new FormData();
    form.append('data', JSON.stringify(buildEnglishProblemSolvingPayload()));

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      body: form,
    });
    assert.equal(res.status, 401);
  });
});
