const CommercializationApplication = require('../schemas/CommercializationApplicationSchema');
const { createApplicationHandlers, buildPayload, parseJsonField, httpError } = require('../services/ApplicationV2Service');
const { handleFileUploads } = require('../utils/FileUploadAwsUtil');
const { generateApplicationId } = require('../utils/OtpGeneraterUtil');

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
    payload.isReadGuidelines = true;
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

const saveCommercializationApplication = async (req, res) => {
    try {
        const userId = req.user.id;
        const draftApp = await CommercializationApplication.findOne({
            userId,
            applicationStatus: 'DRAFT'
        });

        // Allow submit if either the active DRAFT or a previously recorded CommercializationApplication has isReadGuidelines=true
        let hasRead = Boolean(draftApp?.isReadGuidelines);
        if (!hasRead) {
            const latestApp = await CommercializationApplication.findOne({ userId })
                .sort({ updatedAt: -1 })
                .select('isReadGuidelines');
            hasRead = Boolean(latestApp?.isReadGuidelines);
        }

        if (!hasRead) {
            return res.status(403).json({
                status: false,
                label: 'GUIDELINES_NOT_READ',
                message: 'Please download, review, and confirm the Application Guidelines before submitting.'
            });
        }

        if (draftApp) {
            const payload = buildPayload(req.body);
            if (Object.keys(payload).length === 0 && !req.files) {
                return res.status(400).json({ status: false, message: 'Request body is empty.' });
            }

            await processUploads({ payload, files: req.files, userId });

            draftApp.set({
                ...payload,
                applicationStatus: 'PENDING',
                isReadGuidelines: true
            });
            const saved = await draftApp.save();

            return res.status(201).json({
                status: true,
                message: 'Commercialization Application created successfully',
                data: {
                    _id: saved._id,
                    applicationId: saved.applicationId,
                    applicationStatus: saved.applicationStatus
                }
            });
        }

        return handlers.create(req, res);
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({ status: false, message: error.message });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                status: false,
                message: 'Validation failed.',
                errors: Object.values(error.errors).map((e) => ({ field: e.path, message: e.message }))
            });
        }
        return res.status(500).json({
            status: false,
            message: 'Error creating Commercialization Application',
            ...(process.env.NODE_ENV === 'development' ? { error: error.message } : {})
        });
    }
};

const getGuidelinesStatus = async (req, res) => {
    try {
        const userId = req.user.id;
        // Prefer active DRAFT record; fallback to latest CommercializationApplication record for this user
        const draftApp = await CommercializationApplication.findOne({
            userId,
            applicationStatus: 'DRAFT'
        }).select('isReadGuidelines');

        if (draftApp) {
            return res.status(200).json({
                status: true,
                data: { isReadGuidelines: Boolean(draftApp.isReadGuidelines) }
            });
        }

        const latestApp = await CommercializationApplication.findOne({ userId })
            .sort({ updatedAt: -1 })
            .select('isReadGuidelines');

        return res.status(200).json({
            status: true,
            data: { isReadGuidelines: Boolean(latestApp?.isReadGuidelines) }
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            message: 'Failed to fetch guidelines status.',
            ...(process.env.NODE_ENV === 'development' ? { error: error.message } : {})
        });
    }
};

const updateGuidelinesStatus = async (req, res) => {
    try {
        if (typeof req.body?.isReadGuidelines !== 'boolean') {
            return res.status(400).json({
                status: false,
                message: "'isReadGuidelines' must be a boolean value."
            });
        }

        const userId = req.user.id;
        const isRead = req.body.isReadGuidelines;

        let draftApp = await CommercializationApplication.findOne({
            userId,
            applicationStatus: 'DRAFT'
        });

        if (draftApp) {
            draftApp.isReadGuidelines = isRead;
            await draftApp.save();
        } else {
            draftApp = await new CommercializationApplication({
                userId,
                applicationId: generateApplicationId('COMM'),
                applicationStatus: 'DRAFT',
                isReadGuidelines: isRead
            }).save();
        }

        return res.status(200).json({
            status: true,
            message: 'Guidelines status updated successfully.',
            data: { isReadGuidelines: Boolean(draftApp.isReadGuidelines) }
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            message: 'Failed to update guidelines status.',
            ...(process.env.NODE_ENV === 'development' ? { error: error.message } : {})
        });
    }
};

module.exports = {
    saveCommercializationApplication,
    getGuidelinesStatus,
    updateGuidelinesStatus,
    getAllCommercializationApplications: handlers.getAll,
    getCommercializationApplicationById: handlers.getById,
    getCommercializationApplicationsByUser: handlers.getByUser,
    getCommercializationApplicationsCount: handlers.getCount,
    updateApplicationStatus: handlers.updateStatus,
    getApplicationsByStatus: handlers.getByStatus,
    deleteCommercializationApplication: handlers.remove
};
