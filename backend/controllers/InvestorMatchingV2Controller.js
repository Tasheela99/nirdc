const InvestorMatchingV2 = require('../schemas/InvestorMatchingV2Schema');
const { createApplicationHandlers } = require('../services/ApplicationV2Service');

// Upload field names are the schema paths they populate.
const UPLOAD_SPECS = [
    { field: 'attachments.pitchDeck', kind: 'doc' },
    { field: 'attachments.comprehensiveBusinessPlan', kind: 'doc' },
    { field: 'attachments.financialProjections3To5Years', kind: 'doc' },
    { field: 'attachments.ipEvidencePatentFiling', kind: 'doc' },
    { field: 'attachments.loisOffTakeAgreements', kind: 'doc' },
    { field: 'attachments.companyRegistrationBoardResolution', kind: 'doc' },
    { field: 'declaration.authorizedSignatorySignatureUrl', kind: 'url' }
];

const handlers = createApplicationHandlers({
    Model: InvestorMatchingV2,
    idPrefix: 'INVM',
    label: 'Investor Matching Application',
    folder: 'investor-matching-application-v2-resource',
    uploadSpecs: UPLOAD_SPECS
});

module.exports = {
    saveInvestorMatchingApplication: handlers.create,
    getAllInvestorMatchingApplications: handlers.getAll,
    getInvestorMatchingApplicationById: handlers.getById,
    getInvestorMatchingApplicationsByUser: handlers.getByUser,
    getInvestorMatchingApplicationsCount: handlers.getCount,
    updateApplicationStatus: handlers.updateStatus,
    getApplicationsByStatus: handlers.getByStatus
};

