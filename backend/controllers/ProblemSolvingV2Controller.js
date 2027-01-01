const ProblemSolvingV2 = require('../schemas/ProblemSolvingV2Schema');
const { createApplicationHandlers, parseJsonField, httpError } = require('../services/ApplicationV2Service');
const { handleFileUploads } = require('../utils/FileUploadAwsUtil');

const FOLDER = 'problem-solving-application-v2-resource';

const UPLOAD_SPECS = [
    { field: 'checklist.businessRegistrationOrId', kind: 'doc' },
    { field: 'checklist.applicationsOrFilesSubmitted', kind: 'doc' },
    { field: 'checklist.productTechExecutiveSummary', kind: 'doc' },
    { field: 'checklist.financialBudgetSummary', kind: 'doc' },
    { field: 'checklist.testReportsCertificatesProvisionalLetters', kind: 'doc' }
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
    Model: ProblemSolvingV2,
    idPrefix: 'PSOL',
    label: 'Problem Solving Application',
    folder: FOLDER,
    uploadSpecs: UPLOAD_SPECS,
    processUploads
});

module.exports = {
    saveProblemSolvingApplication: handlers.create,
    getAllProblemSolvingApplications: handlers.getAll,
    getProblemSolvingApplicationById: handlers.getById,
    getProblemSolvingApplicationsByUser: handlers.getByUser,
    getProblemSolvingApplicationsCount: handlers.getCount,
    updateApplicationStatus: handlers.updateStatus,
    getApplicationsByStatus: handlers.getByStatus,
    deleteProblemSolvingApplication: handlers.remove
};
