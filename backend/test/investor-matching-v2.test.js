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
const InvestorMatchingV2 = require('../schemas/InvestorMatchingV2Schema');
const InvestorMatchingV2Route = require('../routes/InvestorMatchingV2Route');

/** Builds the exact English-only payload sent by ApplicationV2Api.submitInvestorMatchingApplication. */
function buildEnglishInvestorMatchingPayload() {
  return {
    applicantProfile: {
      enterpriseName: enOnly('Lanka BioSensor Diagnostics (Pvt) Ltd'),
      enterpriseType: 'PRIVATE_LIMITED_COMPANY',
      incorporationDate: '2023-05-15',
      businessRegistrationNumber: 'PV-00987654',
      keyContactPersonNameAndDesignation: enOnly('Dr. Kasun Wijeratne - Founder & CEO'),
      officialAddress: enOnly('No. 18, Park Street, Colombo 02, Sri Lanka'),
      email: 'kasun@lankabiosensor.lk',
      phone: '+94775556677',
      emailAndPhone: 'kasun@lankabiosensor.lk / +94775556677',
      keyFoundersTechLeadsProfile: [
        {
          name: enOnly('Dr. Kasun Wijeratne'),
          designation: enOnly('Founder & CEO'),
          qualifications: enOnly('PhD in Biomedical Engineering, 10 years R&D experience'),
        },
      ],
    },
    technologyOverview: {
      rdTechnologyName: enOnly('Rapid Point-of-Care Dengue NS1 Electrochemical Biosensor'),
      targetSectorIndustry: 'MEDICAL_DEVICES_HEALTH_BIO_TECH',
      otherSectorIndustry: enOnly(''),
      currentTechReadinessLevel: 'TRL_7_PRE_COMMERCIAL_PILOT_FULL_SCALE_PROTOTYPE',
      intellectualPropertyStatus: 'PATENT_PENDING_FILED',
      ipRegistrationDetails: enOnly('PCT/LK2025/000112 filed with NIPO Sri Lanka'),
    },
    investmentProposal: {
      targetInvestorProfile: [
        'LOCAL_STRATEGIC_INSTITUTIONAL_INVESTOR',
        'FOREIGN_FDI_INTERNATIONAL_VENTURE_CAPITAL',
      ],
      capitalRequirement: {
        requestedCapitalAmount: 1500000,
        requestedCapitalCurrency: 'USD',
        valuationEquityOfferingPercentage: 15,
        valuationEquityOfferingAmount: 10000000,
        valuationEquityOfferingCurrency: 'USD',
      },
      proposedInvestmentStructure: ['DIRECT_EQUITY_PURCHASE_STAKE_SALE', 'CONVERTIBLE_NOTE_SAFE'],
      fundUtilization: {
        scalingManufacturingMachineryPercent: 40,
        localRegionalRegulatoryCompliancePercent: 20,
        internationalPatentProtectionIpPercent: 10,
        marketEntryDistributionExportLogisticsPercent: 15,
        workingCapitalTeamExpansionPercent: 15,
      },
    },
    marketOpportunity: {
      coreValuePrepositionAndCompetitiveAdvantage: enOnly(
        'Delivers lab-grade dengue antigen detection in under 3 minutes at 60% lower unit cost.'
      ),
      marketPotentialAndProjections: {
        targetGeographicMarket: ['LOCAL_SRI_LANKA', 'REGIONAL_SOUTH_ASIA'],
        tamSamMarketSizeUSD: 45000000,
        expectedRevenueYear1: 500000,
        expectedRevenueYear1Currency: 'USD',
        expectedRevenueYear3: 4200000,
        expectedRevenueYear3Currency: 'USD',
        expectedExportRevenueAnnualUSD: 2500000,
        expectedImportSubstitutionValue: 800000,
        expectedImportSubstitutionValueCurrency: 'USD',
      },
      currentTractionAndCommercialValidation: enOnly(
        'Validated across 600 clinical samples at National Hospital Colombo with 97.4% sensitivity.'
      ),
    },
    attachments: {
      pitchDeck: { isProvided: true },
      comprehensiveBusinessPlan: { isProvided: true },
      financialProjections3To5Years: { isProvided: true },
      ipEvidencePatentFiling: { isProvided: true },
      loisOffTakeAgreements: { isProvided: true },
      companyRegistrationBoardResolution: { isProvided: true },
    },
    declaration: {
      agreedToTerms: true,
      authorizedSignatoryName: enOnly('Dr. Kasun Wijeratne'),
      authorizedSignatoryDesignation: enOnly('Founder & CEO'),
      signatureDate: '2026-12-20',
    },
  };
}

describe('Investor Matching Application V2 — English, Sinhala & Tamil Form Save Flow', () => {
  let harness;
  let savedDocs = [];
  let originalSave;
  const { userId, token } = createTestUserToken('kasun@lankabiosensor.lk');

  before(async () => {
    originalSave = InvestorMatchingV2.prototype.save;
    InvestorMatchingV2.prototype.save = async function mockedSave() {
      const validationError = this.validateSync();
      if (validationError) {
        throw validationError;
      }
      savedDocs.push(this.toObject());
      return this;
    };

    harness = await startV2TestServer(
      '/api/v2/investor-matching-applications',
      InvestorMatchingV2Route
    );
  });

  after(async () => {
    InvestorMatchingV2.prototype.save = originalSave;
    if (harness) await harness.close();
  });

  beforeEach(() => {
    savedDocs = [];
    uploadedCalls.length = 0;
  });

  it('saves a full English-only Investor Matching V2 application with attachments, signature, and requiredDocuments', async () => {
    const payload = buildEnglishInvestorMatchingPayload();
    const form = new FormData();
    form.append('data', JSON.stringify(payload));

    const attachmentKeys = [
      'attachments.pitchDeck',
      'attachments.comprehensiveBusinessPlan',
      'attachments.financialProjections3To5Years',
      'attachments.ipEvidencePatentFiling',
      'attachments.loisOffTakeAgreements',
      'attachments.companyRegistrationBoardResolution',
    ];
    for (const key of attachmentKeys) {
      form.append(key, new Blob(['%PDF-1.4 doc'], { type: 'application/pdf' }), `${key.split('.')[1]}.pdf`);
    }
    form.append(
      'declaration.authorizedSignatorySignatureUrl',
      new Blob(['png-bytes'], { type: 'image/png' }),
      'signature.png'
    );
    form.append(
      'requiredDocumentTypes',
      JSON.stringify([enOnly('clinical-summary.pdf')])
    );
    form.append(
      'requiredDocuments',
      new Blob(['%PDF-1.4 clinical'], { type: 'application/pdf' }),
      'clinical-summary.pdf'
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
    assert.equal(uploadedCalls.length, 8);

    const saved = savedDocs[0];
    assert.match(saved.applicationId, /^INVM-/);
    assert.equal(String(saved.userId), userId);
    assert.equal(saved.applicationStatus, 'PENDING');
    assert.equal(saved.applicantProfile.enterpriseName.en, 'Lanka BioSensor Diagnostics (Pvt) Ltd');
    assert.equal(saved.applicantProfile.enterpriseName.si, '');
    assert.equal(saved.applicantProfile.enterpriseName.ta, '');
    assert.equal(saved.applicantProfile.enterpriseType, 'PRIVATE_LIMITED_COMPANY');
    assert.equal(saved.investmentProposal.capitalRequirement.requestedCapitalAmount, 1500000);
    assert.equal(saved.declaration.agreedToTerms, true);
    assert.match(saved.declaration.authorizedSignatorySignatureUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);
    assert.match(saved.attachments.pitchDeck.fileUrl, /^https:\/\/test-bucket\.s3\.amazonaws\.com\//);
    assert.equal(saved.requiredDocuments.length, 1);
    assert.equal(saved.requiredDocuments[0].documentType.en, 'clinical-summary.pdf');
  });

  it('saves a full Sinhala-only Investor Matching V2 application with attachments and signature', async () => {
    const payload = buildEnglishInvestorMatchingPayload();
    payload.applicantProfile.enterpriseName = siOnly('ලංකා බයෝසෙන්සර් ඩයග්නොස්ටික්ස් (පුද්ගලික) සමාගම');
    payload.applicantProfile.keyContactPersonNameAndDesignation = siOnly('ආචාර්ය කසුන් විජේරත්න - ප්‍රධාන විධායක නිලධාරී');
    payload.applicantProfile.officialAddress = siOnly('අංක 18, පාර්ක් වීදිය, කොළඹ 02, ශ්‍රී ලංකාව');
    payload.applicantProfile.keyFoundersTechLeadsProfile = [
      {
        name: siOnly('ආචාර්ය කසුන් විජේරත්න'),
        designation: siOnly('නිර්මාතෘ සහ ප්‍රධාන විධායක නිලධාරී'),
        qualifications: siOnly('ජෛව වෛද්‍ය ඉංජිනේරු විද්‍යාව පිළිබඳ ආචාර්ය උපාධිය'),
      },
    ];
    payload.technologyOverview.rdTechnologyName = siOnly('ක්ෂණික ඩෙංගු NS1 ජෛව සංවේදක උපකරණය');
    payload.technologyOverview.ipRegistrationDetails = siOnly('ජාතික බුද්ධිමය දේපළ කාර්යාලයේ පේටන්ට් අයදුම්පත ගොනු කර ඇත');
    payload.marketOpportunity.coreValuePrepositionAndCompetitiveAdvantage = siOnly(
      'මිනිත්තු 3කට අඩු කාලයකදී 60%කින් අඩු පිරිවැයකින් නිවැරදි ඩෙංගු රෝග නිර්ණය ලබා දෙයි.'
    );
    payload.marketOpportunity.currentTractionAndCommercialValidation = siOnly(
      'කොළඹ ජාතික රෝහලේ සායනික නියැදි 600ක් මත 97.4%ක නිරවද්‍යතාවයකින් වලංගු කර ඇත.'
    );
    payload.declaration.authorizedSignatoryName = siOnly('ආචාර්ය කසුන් විජේරත්න');
    payload.declaration.authorizedSignatoryDesignation = siOnly('නිර්මාතෘ සහ ප්‍රධාන විධායක නිලධාරී');

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    form.append('attachments.pitchDeck', new Blob(['%PDF-1.4 pitch'], { type: 'application/pdf' }), 'pitch-si.pdf');
    form.append(
      'declaration.authorizedSignatorySignatureUrl',
      new Blob(['png-bytes'], { type: 'image/png' }),
      'sig-si.png'
    );
    form.append('requiredDocumentTypes', JSON.stringify([siOnly('සායනික වාර්තාව')]));
    form.append('requiredDocuments', new Blob(['%PDF-1.4 clinical'], { type: 'application/pdf' }), 'clinical-si.pdf');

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
    assert.match(saved.applicationId, /^INVM-/);
    assert.equal(saved.applicantProfile.enterpriseName.si, 'ලංකා බයෝසෙන්සර් ඩයග්නොස්ටික්ස් (පුද්ගලික) සමාගම');
    assert.equal(saved.applicantProfile.enterpriseName.en, '');
    assert.equal(saved.applicantProfile.enterpriseName.ta, '');
    assert.equal(saved.technologyOverview.rdTechnologyName.si, 'ක්ෂණික ඩෙංගු NS1 ජෛව සංවේදක උපකරණය');
    assert.equal(saved.requiredDocuments[0].documentType.si, 'සායනික වාර්තාව');
    assert.equal(uploadedCalls.length, 3);
  });

  it('saves a full Tamil-only Investor Matching V2 application with attachments and signature', async () => {
    const payload = buildEnglishInvestorMatchingPayload();
    payload.applicantProfile.enterpriseName = taOnly('லங்கா பயோசென்சர் டயக்னோஸ்டிக்ஸ் (தனியார்) கம்பனி');
    payload.applicantProfile.keyContactPersonNameAndDesignation = taOnly('கலாநிதி கசுன் விஜேரத்ன - பிரதம நிறைவேற்று அதிகாரி');
    payload.applicantProfile.officialAddress = taOnly('இல. 18, பார்க் வீதி, கொழும்பு 02, இலங்கை');
    payload.applicantProfile.keyFoundersTechLeadsProfile = [
      {
        name: taOnly('கலாநிதி கசுன் விஜேரத்ன'),
        designation: taOnly('நிறுவனர் மற்றும் பிரதம நிறைவேற்று அதிகாரி'),
        qualifications: taOnly('உயிரியல் மருத்துவப் பொறியியலில் கலாநிதிப் பட்டம்'),
      },
    ];
    payload.technologyOverview.rdTechnologyName = taOnly('விரைவான டெங்கு NS1 உயிரியல் உணரி கருவி');
    payload.technologyOverview.ipRegistrationDetails = taOnly('தேசிய புலமைச் சொத்து அலுவலகத்தில் காப்புரிமை விண்ணப்பம் சமர்ப்பிக்கப்பட்டுள்ளது');
    payload.marketOpportunity.coreValuePrepositionAndCompetitiveAdvantage = taOnly(
      '3 நிமிடங்களுக்குள் 60% குறைந்த செலவில் துல்லியமான டெங்கு பரிசோதனையை வழங்குகிறது.'
    );
    payload.marketOpportunity.currentTractionAndCommercialValidation = taOnly(
      'கொழும்பு தேசிய வைத்தியசாலையில் 600 மாதிரிகளில் 97.4% துல்லியத்துடன் உறுதிப்படுத்தப்பட்டுள்ளது.'
    );
    payload.declaration.authorizedSignatoryName = taOnly('கலாநிதி கசுன் விஜேரத்ன');
    payload.declaration.authorizedSignatoryDesignation = taOnly('நிறுவனர் மற்றும் பிரதம நிறைவேற்று அதிகாரி');

    const form = new FormData();
    form.append('data', JSON.stringify(payload));
    form.append('attachments.pitchDeck', new Blob(['%PDF-1.4 pitch-ta'], { type: 'application/pdf' }), 'pitch-ta.pdf');
    form.append(
      'declaration.authorizedSignatorySignatureUrl',
      new Blob(['png-bytes'], { type: 'image/png' }),
      'sig-ta.png'
    );
    form.append('requiredDocumentTypes', JSON.stringify([taOnly('மருத்துவ பரிசோதனை அறிக்கை')]));
    form.append('requiredDocuments', new Blob(['%PDF-1.4 clinical-ta'], { type: 'application/pdf' }), 'clinical-ta.pdf');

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
    assert.match(saved.applicationId, /^INVM-/);
    assert.equal(saved.applicantProfile.enterpriseName.ta, 'லங்கா பயோசென்சர் டயக்னோஸ்டிக்ஸ் (தனியார்) கம்பனி');
    assert.equal(saved.applicantProfile.enterpriseName.en, '');
    assert.equal(saved.applicantProfile.enterpriseName.si, '');
    assert.equal(saved.technologyOverview.rdTechnologyName.ta, 'விரைவான டெங்கு NS1 உயிரியல் உணரி கருவி');
    assert.equal(saved.requiredDocuments[0].documentType.ta, 'மருத்துவ பரிசோதனை அறிக்கை');
    assert.equal(uploadedCalls.length, 3);
  });

  it('rejects invalid enterpriseType enum with HTTP 400 ValidationError', async () => {
    const payload = buildEnglishInvestorMatchingPayload();
    payload.applicantProfile.enterpriseType = 'INVALID_ENTERPRISE';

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
    form.append('data', JSON.stringify(buildEnglishInvestorMatchingPayload()));

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      body: form,
    });
    assert.equal(res.status, 401);
  });
});
