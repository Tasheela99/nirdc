const CommercializationApplication = require('../schemas/CommercializationApplicationSchema');
const { createApplicationHandlers, parseJsonField, httpError } = require('../services/ApplicationV2Service');
const { handleFileUploads } = require('../utils/FileUploadAwsUtil');

const FOLDER = 'commercialization-application-v2-resource';

/**
 * Supporting documents are uploaded under the form field `requiredDocuments`.
 * The matching multi-language document types are sent as a JSON array in
 * `requiredDocumentTypes` (same order as the uploaded files), e.g.
 *   [{"en":"Project Proposal","si":"...","ta":"..."}, ...]
 * Already-hosted documents may also be sent in `requiredDocuments` as JSON
 * ([{ documentType, fileUrl }]).
 */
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
    Model: CommercializationApplication,
    idPrefix: 'COMM',
    label: 'Commercialization Application',
    folder: FOLDER,
    processUploads
});

module.exports = {
    saveCommercializationApplication: handlers.create,
    getAllCommercializationApplications: handlers.getAll,
    getCommercializationApplicationById: handlers.getById,
    getCommercializationApplicationsByUser: handlers.getByUser,
    getCommercializationApplicationsCount: handlers.getCount,
    updateApplicationStatus: handlers.updateStatus,
    getApplicationsByStatus: handlers.getByStatus
};

