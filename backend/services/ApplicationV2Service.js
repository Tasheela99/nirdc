const mongoose = require('mongoose');
const UserSchema = require('../schemas/UserSchema');
const { handleFileUploads } = require('../utils/FileUploadAwsUtil');
const { generateApplicationId } = require('../utils/OtpGeneraterUtil');
const { sendProposalStatusEmail } = require('../utils/EmailUtil');
const logger = require('../utils/LoggerUtil');

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'DIRECTOR'];
const USER_POPULATE = 'userName email mobile firstName lastName';

// Fields a client may never set directly on create.
const PROTECTED_FIELDS = [
    '_id', '__v', 'userId', 'applicationId', 'applicationStatus',
    'isOpenedByAdmin', 'createdAt', 'updatedAt'
];

const httpError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

/**
 * Parse a JSON string coming from multipart/form-data. Plain values are returned as-is.
 */
const parseJsonField = (value, fieldName) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return value;
    try {
        return JSON.parse(trimmed);
    } catch (error) {
        throw httpError(400, `Invalid JSON format in '${fieldName}'.`);
    }
};

/**
 * Build the application payload from either a JSON body, a multipart body whose
 * top-level sections are JSON strings, or a multipart body with a single `data` JSON field.
 */
const buildPayload = (body = {}) => {
    const { data, ...rest } = body;
    let source = rest;
    if (data !== undefined) {
        const parsed = parseJsonField(data, 'data');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw httpError(400, "'data' must be a JSON object.");
        }
        // Fields sent alongside `data` (e.g. requiredDocumentTypes) are kept; `data` wins on conflicts.
        source = { ...rest, ...parsed };
    }

    const payload = {};
    for (const [key, value] of Object.entries(source)) {
        if (PROTECTED_FIELDS.includes(key)) continue;
        payload[key] = parseJsonField(value, key);
    }
    return payload;
};

const setPath = (target, path, value) => {
    const keys = path.split('.');
    let cursor = target;
    for (const key of keys.slice(0, -1)) {
        if (!cursor[key] || typeof cursor[key] !== 'object' || Array.isArray(cursor[key])) {
            cursor[key] = {};
        }
        cursor = cursor[key];
    }
    cursor[keys[keys.length - 1]] = value;
};

/**
 * Upload files whose form-field name is a whitelisted schema path (e.g. "documents.technical.methodology")
 * and write the resulting S3 URL(s) into the payload.
 * spec = { field: 'a.b.c', kind: 'doc' | 'multiDoc' | 'url' }
 */
const applyUploads = async (payload, files, specs, folder, userId) => {
    if (!files) return;
    for (const spec of specs) {
        const incoming = files[spec.field];
        if (!incoming) continue;

        const urls = await handleFileUploads(incoming, folder, userId, spec.field.replace(/\./g, '-'));
        if (!urls.length) continue;

        if (spec.kind === 'doc') {
            setPath(payload, spec.field, { isProvided: true, fileUrl: urls[0] });
        } else if (spec.kind === 'multiDoc') {
            setPath(payload, spec.field, { isProvided: true, fileUrls: urls });
        } else {
            setPath(payload, spec.field, urls[0]);
        }
    }
};

const handleError = (res, error, fallbackMessage) => {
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
    if (error.name === 'CastError') {
        return res.status(400).json({ status: false, message: `Invalid value for '${error.path}'.` });
    }
    logger.error(`${fallbackMessage}: ${error.message}`);
    return res.status(500).json({ status: false, message: fallbackMessage, error: error.message });
};

const assertValidId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw httpError(400, 'Invalid application id.');
    }
};

/**
 * Creates the standard set of v2 application handlers for a Mongoose model.
 *
 * options:
 *  - Model:          Mongoose model
 *  - idPrefix:       prefix for the human-readable applicationId
 *  - label:          label used in messages / status emails
 *  - folder:         S3 folder for uploaded files
 *  - uploadSpecs:    whitelist of upload fields (see applyUploads)
 *  - processUploads: optional async ({ payload, files, userId }) hook for custom upload handling
 */
const createApplicationHandlers = ({
    Model,
    idPrefix,
    label,
    folder,
    uploadSpecs = [],
    processUploads
}) => {
    const statusValues = () => Model.schema.path('applicationStatus').enumValues;

    const create = async (req, res) => {
        try {
            const payload = buildPayload(req.body);
            if (Object.keys(payload).length === 0 && !req.files) {
                throw httpError(400, 'Request body is empty.');
            }

            const userId = req.user.id;
            await applyUploads(payload, req.files, uploadSpecs, folder, userId);
            if (processUploads) {
                await processUploads({ payload, files: req.files, userId });
            }

            const application = await new Model({
                ...payload,
                userId,
                applicationId: generateApplicationId(idPrefix)
            }).save();

            return res.status(201).json({
                status: true,
                message: `${label} created successfully`,
                data: {
                    _id: application._id,
                    applicationId: application.applicationId,
                    applicationStatus: application.applicationStatus
                }
            });
        } catch (error) {
            return handleError(res, error, `Error creating ${label}`);
        }
    };

    const getAll = async (req, res) => {
        try {
            const filter = {};
            if (req.query.status) {
                if (!statusValues().includes(req.query.status)) {
                    throw httpError(400, `Invalid status. Must be one of: ${statusValues().join(', ')}.`);
                }
                filter.applicationStatus = req.query.status;
            } else if (statusValues().includes('DRAFT')) {
                filter.applicationStatus = { $ne: 'DRAFT' };
            }
            const data = await Model.find(filter)
                .populate('userId', USER_POPULATE)
                .sort({ createdAt: -1 });

            return res.status(200).json({
                status: true,
                message: `${label} list retrieved successfully`,
                data
            });
        } catch (error) {
            return handleError(res, error, `Error fetching ${label} list`);
        }
    };

    const getById = async (req, res) => {
        try {
            const { id } = req.params;
            assertValidId(id);

            const application = await Model.findById(id).populate('userId', USER_POPULATE);
            if (!application) {
                throw httpError(404, `${label} not found.`);
            }

            // Applicants may only read their own applications.
            if (req.user.role === 'USER') {
                const ownerId = application.userId?._id || application.userId;
                if (String(ownerId) !== String(req.user.id)) {
                    throw httpError(403, 'You do not have permission to view this application.');
                }
            }

            if (ADMIN_ROLES.includes(req.user.role) && !application.isOpenedByAdmin) {
                application.isOpenedByAdmin = true;
                await application.save();
            }

            return res.status(200).json({
                status: true,
                message: `${label} retrieved successfully`,
                data: application
            });
        } catch (error) {
            return handleError(res, error, `Error fetching ${label}`);
        }
    };

    const getByUser = async (req, res) => {
        try {
            const userId = req.user.id;
            const page = Math.max(1, parseInt(req.query.page) || 1);
            const limit = Math.max(1, parseInt(req.query.limit) || 10);
            const skip = (page - 1) * limit;

            const query = { userId };
            if (statusValues().includes('DRAFT')) {
                query.applicationStatus = { $ne: 'DRAFT' };
            }

            const [data, totalCount] = await Promise.all([
                Model.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
                Model.countDocuments(query)
            ]);

            return res.status(200).json({
                status: true,
                message: `${label} list for user`,
                data,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalCount / limit),
                    totalItems: totalCount,
                    itemsPerPage: limit
                }
            });
        } catch (error) {
            return handleError(res, error, `Error fetching ${label} list for user`);
        }
    };

    const getCount = async (req, res) => {
        try {
            const query = statusValues().includes('DRAFT')
                ? { applicationStatus: { $ne: 'DRAFT' } }
                : {};
            const count = await Model.countDocuments(query);
            return res.status(200).json({
                status: true,
                message: `${label} count retrieved successfully`,
                count
            });
        } catch (error) {
            return handleError(res, error, `Error fetching ${label} count`);
        }
    };

    const updateStatus = async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;
            assertValidId(id);

            if (!statusValues().includes(status)) {
                throw httpError(400, `Invalid status value. Must be one of: ${statusValues().join(', ')}.`);
            }

            const application = await Model.findById(id);
            if (!application) {
                throw httpError(404, 'Application not found.');
            }

            application.applicationStatus = status;
            await application.save();

            // Notify the applicant; a mail failure must not fail the status update.
            try {
                const user = await UserSchema.findById(application.userId);
                if (user) {
                    await sendProposalStatusEmail(user, application.applicationId, label, status);
                }
            } catch (mailError) {
                logger.warn(`Status email failed for ${application.applicationId}: ${mailError.message}`);
            }

            return res.status(200).json({
                status: true,
                message: 'Application status updated successfully.',
                data: {
                    _id: application._id,
                    applicationId: application.applicationId,
                    applicationStatus: application.applicationStatus
                }
            });
        } catch (error) {
            return handleError(res, error, `Error updating ${label} status`);
        }
    };

    const getByStatus = async (req, res) => {
        try {
            const { status } = req.query;
            if (!statusValues().includes(status)) {
                throw httpError(400, `Invalid status value. Must be one of: ${statusValues().join(', ')}.`);
            }
            const data = await Model.find({ applicationStatus: status })
                .populate('userId', USER_POPULATE)
                .sort({ createdAt: -1 });

            return res.status(200).json({
                status: true,
                message: `${status} ${label} list retrieved successfully`,
                data
            });
        } catch (error) {
            return handleError(res, error, `Error fetching ${label} list by status`);
        }
    };

    return { create, getAll, getById, getByUser, getCount, updateStatus, getByStatus };
};

module.exports = {
    createApplicationHandlers,
    buildPayload,
    applyUploads,
    parseJsonField,
    httpError
};
