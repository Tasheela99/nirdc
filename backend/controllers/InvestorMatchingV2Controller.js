const InvestorMatchingV2 = require('../schemas/InvestorMatchingV2Schema');
const { createApplicationHandlers, parseJsonField, httpError } = require('../services/ApplicationV2Service');
const { handleFileUploads } = require('../utils/FileUploadAwsUtil');

const FOLDER = 'investor-matching-application-v2-resource';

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

const processUploads = async ({ payload, files, userId }) => {
    const existing = Array.isArray(payload.requiredDocuments) ? payload.requiredDocuments : [];
    payload.requiredDocuments = existing.filter((doc) => doc && doc.fileUrl);

    const uploaded = files && files.requiredDocuments;
    if (!uploaded) return;

    const types = parseJsonField(payload.requiredDocumentTypes, 'requiredDocumentTypes') || [];
    if (!Array.isArray(types)) {
        throw httpError(400, "'requiredDocumentTypes' must be a JSON array.");
    }
    delete payload.requiredDocumentTypes;

    const urls = await handleFileUploads(uploaded, FOLDER, userId, 'requiredDocuments');
    urls.forEach((fileUrl, index) => {
        payload.requiredDocuments.push({ documentType: types[index] || {}, fileUrl });
    });
};

const handlers = createApplicationHandlers({
    Model: InvestorMatchingV2,
    idPrefix: 'INVM',
    label: 'Investor Matching Application',
    folder: FOLDER,
    uploadSpecs: UPLOAD_SPECS,
    processUploads
});

module.exports = {
    saveInvestorMatchingApplication: handlers.create,
    getAllInvestorMatchingApplications: handlers.getAll,
    getInvestorMatchingApplicationById: handlers.getById,
    getInvestorMatchingApplicationsByUser: handlers.getByUser,
    getInvestorMatchingApplicationsCount: handlers.getCount,
    updateApplicationStatus: handlers.updateStatus,
    getApplicationsByStatus: handlers.getByStatus,
    deleteInvestorMatchingApplication: handlers.remove
};

