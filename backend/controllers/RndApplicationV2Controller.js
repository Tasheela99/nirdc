const RndApplicationV2 = require('../schemas/RndApplicationV2Schema');
const { createApplicationHandlers } = require('../services/ApplicationV2Service');

const TECHNICAL_DOCS = [
    'innovationDescription', 'methodology', 'qualifications', 'commercializationPlan',
    'expenditurePlan', 'milestonePlan', 'technicalSpecs', 'legalDocuments',
    'validationReports', 'researchData', 'patentsIP', 'qualityStandards'
];

const FINANCIAL_MARKETING_DOCS = [
    'marketingPlan', 'profitAndLoss', 'cashFlow', 'balanceSheet', 'questionnaire',
    'businessRegistrationCert', 'organizationalStructure', 'taxDocs', 'cribReport',
    'auditedFinancials', 'etfReports', 'epfReports', 'utilityBills', 'leaseAgreement',
    'deedAndSurveyPlan'
];

// Upload field names are the schema paths they populate.
const UPLOAD_SPECS = [
    ...TECHNICAL_DOCS.map((key) => ({ field: `documents.technical.${key}`, kind: 'doc' })),
    { field: 'documents.technical.prototypesMedia', kind: 'multiDoc' },
    ...FINANCIAL_MARKETING_DOCS.map((key) => ({ field: `documents.financialAndMarketing.${key}`, kind: 'doc' })),
    { field: 'declarations.piSignatureUrl', kind: 'url' },
    { field: 'declarations.headOfInstituteSignatureUrl', kind: 'url' }
];

const handlers = createApplicationHandlers({
    Model: RndApplicationV2,
    idPrefix: 'RNDV2',
    label: 'R&D Application',
    folder: 'rnd-application-v2-resource',
    uploadSpecs: UPLOAD_SPECS
});

module.exports = {
    saveRndApplication: handlers.create,
    getAllRndApplications: handlers.getAll,
    getRndApplicationById: handlers.getById,
    getRndApplicationsByUser: handlers.getByUser,
    getRndApplicationsCount: handlers.getCount,
    updateApplicationStatus: handlers.updateStatus,
    getApplicationsByStatus: handlers.getByStatus,
    deleteRndApplication: handlers.remove
};

