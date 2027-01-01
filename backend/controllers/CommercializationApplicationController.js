const mongoose = require('mongoose');
const CommercializationApplicationSchema = require('../schemas/CommercializationApplicationSchema');
const UserSchema = require('../schemas/UserSchema');
const { sendMail } = require('../utils/EmailUtil');
const { awsFolderNames, handleFileUploads, deleteFileFromAws, extractFileNameFromUrl } = require('../utils/FileUploadAwsUtil');
const { generateApplicationId } = require('../utils/OtpGeneraterUtil');
const { escapeRegex } = require('../utils/SecuritySanitizerUtil');

const devErrorField = (error) => (
    process.env.NODE_ENV === 'development' ? { error: error.message } : {}
);

/**
 * Safely parse JSON or return object
 */
const safeJsonParse = (value, fallback = {}) => {
    if (value === undefined || value === null || value === '') return fallback;
    if (typeof value === 'object') return value;
    try {
        return JSON.parse(value);
    } catch (e) {
        return fallback;
    }
};

/**
 * Create / Save a new Commercialization Application
 * Requires authenticated user
 */
const saveCommercializationApplication = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                status: false,
                message: 'Unauthorized: User ID is required'
            });
        }

        const user = await UserSchema.findById(userId);
        if (!user) {
            return res.status(404).json({
                status: false,
                message: 'User not found in system'
            });
        }

        // Generate unique application ID with COMM prefix
        const applicationId = generateApplicationId('COMM');

        // Parse sections from body (supporting both JSON payload and multipart form data)
        const sectionA1_projectDetails = safeJsonParse(req.body.sectionA1_projectDetails, {});
        const sectionB_trlAndMinimumQualifications = safeJsonParse(req.body.sectionB_trlAndMinimumQualifications, {});
        const sectionC_documentsChecklist = safeJsonParse(req.body.sectionC_documentsChecklist, {});
        const sectionD_financialProvisionsSummary = safeJsonParse(req.body.sectionD_financialProvisionsSummary, {});
        const sectionE_milestoneDisbursementPlan = safeJsonParse(
            req.body.sectionE_milestoneDisbursementPlan,
            Array.isArray(req.body.sectionE_milestoneDisbursementPlan) ? req.body.sectionE_milestoneDisbursementPlan : []
        );
        const sectionF_declarationsAndSignatures = safeJsonParse(req.body.sectionF_declarationsAndSignatures, {});

        // Handle requiredDocuments array from body
        let requiredDocuments = safeJsonParse(
            req.body.requiredDocuments,
            Array.isArray(req.body.requiredDocuments) ? req.body.requiredDocuments : []
        );

        // Handle file uploads if present
        if (req.files) {
            const awsFolder = awsFolderNames.commercializationResource || 'commercialization-application-resource';
            try {
                for (const [key, fileOrFiles] of Object.entries(req.files)) {
                    const uploadedUrls = await handleFileUploads(
                        fileOrFiles,
                        awsFolder,
                        userId,
                        key
                    );
                    for (const url of uploadedUrls) {
                        requiredDocuments.push({
                            documentType: { en: key },
                            fileUrl: url,
                            uploadedAt: new Date()
                        });
                    }
                }
            } catch (uploadError) {
                console.error('Error uploading files to AWS S3:', uploadError);
                return res.status(500).json({
                    status: false,
                    message: 'Error uploading files to cloud storage',
                    ...devErrorField(uploadError)
                });
            }
        }

        // Validate milestone disbursement tranche count and allocation
        if (Array.isArray(sectionE_milestoneDisbursementPlan) && sectionE_milestoneDisbursementPlan.length > 3) {
            return res.status(400).json({
                status: false,
                message: 'A maximum of 3 milestone disbursement tranches are allowed.'
            });
        }
        if (Array.isArray(sectionE_milestoneDisbursementPlan) && sectionE_milestoneDisbursementPlan.length > 0) {
            const totalPercent = sectionE_milestoneDisbursementPlan.reduce(
                (sum, item) => sum + (Number(item.expectedFundPercentage) || 0),
                0
            );
            if (totalPercent !== 100) {
                return res.status(400).json({
                    status: false,
                    message: `Total Fund Allocation across milestone tranches must equal exactly 100% (currently ${totalPercent}%). Please adjust the fund allocation before submitting.`
                });
            }
        }

        // Build application document
        const newApplication = new CommercializationApplicationSchema({
            userId,
            applicationId,
            applicationStatus: 'PENDING',
            isOpenedByAdmin: false,
            sectionA1_projectDetails,
            sectionB_trlAndMinimumQualifications,
            sectionC_documentsChecklist,
            sectionD_financialProvisionsSummary,
            sectionE_milestoneDisbursementPlan,
            sectionF_declarationsAndSignatures,
            requiredDocuments
        });

        const savedApplication = await newApplication.save();

        // Send confirmation email in background without blocking HTTP response
        setImmediate(async () => {
            try {
                await sendMail(
                    user,
                    'Commercialization Application Submission Confirmation',
                    `Dear ${user.firstName || user.userName || 'Applicant'},\n\n` +
                    `Thank you for submitting your Commercialization Application to NIRDC.\n\n` +
                    `Your Application ID is: ${applicationId}\n\n` +
                    `Your proposal has been successfully registered and directed to the evaluation committee. ` +
                    `You can log into the NIRDC portal anytime to check your application's status.\n\n` +
                    `Regards,\nNIRDC Team`
                );
            } catch (emailError) {
                console.error('Failed to send application confirmation email:', emailError.message);
            }
        });

        return res.status(201).json({
            status: true,
            message: 'Commercialization application submitted successfully',
            data: {
                id: savedApplication._id,
                applicationId: savedApplication.applicationId,
                status: savedApplication.applicationStatus
            }
        });

    } catch (error) {
        console.error('Error saving commercialization application:', error);
        return res.status(500).json({
            status: false,
            message: 'Error submitting commercialization application',
            ...devErrorField(error)
        });
    }
};

/**
 * Get all Commercialization Applications (Admin / Director)
 * Supports pagination, search, status filter
 */
const getAllCommercializationApplications = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.max(1, parseInt(req.query.limit) || 10);
        const skip = (page - 1) * limit;

        const { status, search } = req.query;
        const query = {};

        if (status) {
            query.applicationStatus = status.toUpperCase();
        }

        if (search && String(search).trim()) {
            const safeSearch = escapeRegex(String(search).trim().slice(0, 100));
            query.$or = [
                { applicationId: { $regex: safeSearch, $options: 'i' } },
                { 'sectionA1_projectDetails.projectName.en': { $regex: safeSearch, $options: 'i' } },
                { 'sectionA1_projectDetails.projectName.si': { $regex: safeSearch, $options: 'i' } },
                { 'sectionA1_projectDetails.projectName.ta': { $regex: safeSearch, $options: 'i' } },
                { 'sectionA1_projectDetails.applyingInstitutionName.en': { $regex: safeSearch, $options: 'i' } }
            ];
        }

        const [applications, totalItems] = await Promise.all([
            CommercializationApplicationSchema.find(query)
                .populate('userId', 'userName email mobile firstName lastName institution designation')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            CommercializationApplicationSchema.countDocuments(query)
        ]);

        const totalPages = Math.ceil(totalItems / limit);

        return res.status(200).json({
            status: true,
            message: 'Commercialization applications retrieved successfully',
            data: applications,
            pagination: {
                currentPage: page,
                totalPages,
                totalItems,
                itemsPerPage: limit
            }
        });
    } catch (error) {
        console.error('Error fetching all commercialization applications:', error);
        return res.status(500).json({
            status: false,
            message: 'Error fetching commercialization applications',
            ...devErrorField(error)
        });
    }
};

/**
 * Get Commercialization Application by ID
 * Normal users can only view their own; Admins/Directors can view all
 */
const getCommercializationApplicationById = async (req, res) => {
    try {
        const { id } = req.params;
        const requestingUser = req.user;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: false,
                message: 'Invalid application ID format'
            });
        }

        let application = await CommercializationApplicationSchema.findById(id);
        if (!application) {
            return res.status(404).json({
                status: false,
                message: 'Commercialization application not found'
            });
        }

        const isAdminRole = ['SUPER_ADMIN', 'ADMIN', 'DIRECTOR'].includes(requestingUser.role);

        // Access control: User can only access their own application
        if (!isAdminRole && application.userId.toString() !== requestingUser.id) {
            return res.status(403).json({
                status: false,
                message: 'FORBIDDEN: You do not have permission to view this application'
            });
        }

        // Mark as opened by admin if accessed by an admin
        if (isAdminRole && !application.isOpenedByAdmin) {
            application.isOpenedByAdmin = true;
            await application.save();
        }

        // Populate user details
        application = await CommercializationApplicationSchema.findById(id)
            .populate('userId', 'userName email mobile firstName lastName institution designation');

        return res.status(200).json({
            status: true,
            message: 'Commercialization application retrieved successfully',
            data: application
        });
    } catch (error) {
        console.error('Error fetching commercialization application by ID:', error);
        return res.status(500).json({
            status: false,
            message: 'Error fetching commercialization application',
            ...devErrorField(error)
        });
    }
};

/**
 * Get Commercialization Applications for the authenticated user
 */
const getCommercializationApplicationsByUser = async (req, res) => {
    try {
        const userId = req.user.id;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.max(1, parseInt(req.query.limit) || 10);
        const skip = (page - 1) * limit;

        const [applications, totalItems] = await Promise.all([
            CommercializationApplicationSchema.find({ userId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            CommercializationApplicationSchema.countDocuments({ userId })
        ]);

        const totalPages = Math.ceil(totalItems / limit);

        return res.status(200).json({
            status: true,
            message: 'User commercialization applications retrieved successfully',
            data: applications,
            pagination: {
                currentPage: page,
                totalPages,
                totalItems,
                itemsPerPage: limit
            }
        });
    } catch (error) {
        console.error('Error fetching user commercialization applications:', error);
        return res.status(500).json({
            status: false,
            message: 'Error fetching user commercialization applications',
            ...devErrorField(error)
        });
    }
};

/**
 * Get application count metrics (Admin / Director)
 */
const getCommercializationApplicationsCount = async (req, res) => {
    try {
        const [total, pending, approved, rejected, unopened] = await Promise.all([
            CommercializationApplicationSchema.countDocuments(),
            CommercializationApplicationSchema.countDocuments({ applicationStatus: 'PENDING' }),
            CommercializationApplicationSchema.countDocuments({ applicationStatus: 'APPROVED' }),
            CommercializationApplicationSchema.countDocuments({ applicationStatus: 'REJECTED' }),
            CommercializationApplicationSchema.countDocuments({ isOpenedByAdmin: false })
        ]);

        return res.status(200).json({
            status: true,
            message: 'Commercialization applications count retrieved successfully',
            count: total,
            breakdown: {
                total,
                pending,
                approved,
                rejected,
                unopened
            }
        });
    } catch (error) {
        console.error('Error fetching commercialization applications count:', error);
        return res.status(500).json({
            status: false,
            message: 'Failed to fetch applications count',
            ...devErrorField(error)
        });
    }
};

/**
 * Update Application Status (Admin / Director)
 */
const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, remarks } = req.body;

        const validStatuses = ['PENDING', 'APPROVED', 'REJECTED'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                status: false,
                message: 'Invalid status value. Must be PENDING, APPROVED, or REJECTED.'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: false,
                message: 'Invalid application ID format'
            });
        }

        const application = await CommercializationApplicationSchema.findById(id);
        if (!application) {
            return res.status(404).json({
                status: false,
                message: 'Commercialization application not found'
            });
        }

        application.applicationStatus = status;
        await application.save();

        // Notify user via email in background without blocking response
        setImmediate(async () => {
            try {
                const user = await UserSchema.findById(application.userId);
                if (user) {
                    await sendMail(
                        user,
                        'Commercialization Application Status Update',
                        `Dear ${user.firstName || user.userName || 'Applicant'},\n\n` +
                        `Your Commercialization Application (${application.applicationId}) has been marked as: ${status}.\n\n` +
                        (remarks ? `Reviewer Remarks: ${remarks}\n\n` : '') +
                        `You can log into the NIRDC portal to view complete details.\n\n` +
                        `Regards,\nNIRDC Team`
                    );
                }
            } catch (mailError) {
                console.error('Failed to send status update email:', mailError.message);
            }
        });

        return res.status(200).json({
            status: true,
            message: 'Commercialization application status updated successfully',
            data: {
                id: application._id,
                applicationId: application.applicationId,
                applicationStatus: application.applicationStatus
            }
        });
    } catch (error) {
        console.error('Error updating application status:', error);
        return res.status(500).json({
            status: false,
            message: 'Error updating application status',
            ...devErrorField(error)
        });
    }
};

/**
 * Get Applications by Status (Admin / Director)
 */
const getApplicationsByStatus = async (req, res) => {
    try {
        const { status } = req.query;
        const validStatuses = ['PENDING', 'APPROVED', 'REJECTED'];

        if (!status || !validStatuses.includes(status.toUpperCase())) {
            return res.status(400).json({
                status: false,
                message: 'Invalid status value. Must be PENDING, APPROVED, or REJECTED.'
            });
        }

        const applications = await CommercializationApplicationSchema
            .find({ applicationStatus: status.toUpperCase() })
            .populate('userId', 'userName email mobile firstName lastName institution designation')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            status: true,
            message: `${status.toUpperCase()} commercialization applications retrieved successfully`,
            data: applications
        });
    } catch (error) {
        console.error('Error fetching applications by status:', error);
        return res.status(500).json({
            status: false,
            message: 'Error fetching applications by status',
            ...devErrorField(error)
        });
    }
};

/**
 * Update an existing application (User can update while PENDING, Admins can update anytime)
 */
const updateCommercializationApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const requestingUser = req.user;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: false,
                message: 'Invalid application ID format'
            });
        }

        const application = await CommercializationApplicationSchema.findById(id);
        if (!application) {
            return res.status(404).json({
                status: false,
                message: 'Commercialization application not found'
            });
        }

        const isAdminRole = ['SUPER_ADMIN', 'ADMIN'].includes(requestingUser.role);

        // If not admin, check if user is the owner
        if (!isAdminRole && application.userId.toString() !== requestingUser.id) {
            return res.status(403).json({
                status: false,
                message: 'FORBIDDEN: You can only edit your own applications'
            });
        }

        // Non-admin can only edit when PENDING
        if (!isAdminRole && application.applicationStatus !== 'PENDING') {
            return res.status(400).json({
                status: false,
                message: 'Cannot modify application after it has been reviewed or processed'
            });
        }

        // Update sections if provided
        if (req.body.sectionA1_projectDetails) {
            application.sectionA1_projectDetails = safeJsonParse(req.body.sectionA1_projectDetails, application.sectionA1_projectDetails);
        }
        if (req.body.sectionB_trlAndMinimumQualifications) {
            application.sectionB_trlAndMinimumQualifications = safeJsonParse(req.body.sectionB_trlAndMinimumQualifications, application.sectionB_trlAndMinimumQualifications);
        }
        if (req.body.sectionC_documentsChecklist) {
            application.sectionC_documentsChecklist = safeJsonParse(req.body.sectionC_documentsChecklist, application.sectionC_documentsChecklist);
        }
        if (req.body.sectionD_financialProvisionsSummary) {
            application.sectionD_financialProvisionsSummary = safeJsonParse(req.body.sectionD_financialProvisionsSummary, application.sectionD_financialProvisionsSummary);
        }
        if (req.body.sectionE_milestoneDisbursementPlan) {
            application.sectionE_milestoneDisbursementPlan = safeJsonParse(req.body.sectionE_milestoneDisbursementPlan, application.sectionE_milestoneDisbursementPlan);
        }
        if (req.body.sectionF_declarationsAndSignatures) {
            application.sectionF_declarationsAndSignatures = safeJsonParse(req.body.sectionF_declarationsAndSignatures, application.sectionF_declarationsAndSignatures);
        }

        // Handle additional uploaded files
        if (req.files) {
            const awsFolder = awsFolderNames.commercializationResource || 'commercialization-application-resource';
            for (const [key, fileOrFiles] of Object.entries(req.files)) {
                const uploadedUrls = await handleFileUploads(
                    fileOrFiles,
                    awsFolder,
                    application.userId.toString(),
                    key
                );
                for (const url of uploadedUrls) {
                    application.requiredDocuments.push({
                        documentType: { en: key },
                        fileUrl: url,
                        uploadedAt: new Date()
                    });
                }
            }
        }

        const updatedApplication = await application.save();

        return res.status(200).json({
            status: true,
            message: 'Commercialization application updated successfully',
            data: updatedApplication
        });
    } catch (error) {
        console.error('Error updating commercialization application:', error);
        return res.status(500).json({
            status: false,
            message: 'Error updating commercialization application',
            ...devErrorField(error)
        });
    }
};

/**
 * Delete Commercialization Application
 * Admin/Super Admin can delete any; User can delete their own if PENDING
 */
const deleteCommercializationApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const requestingUser = req.user;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                status: false,
                message: 'Invalid application ID format'
            });
        }

        const application = await CommercializationApplicationSchema.findById(id);
        if (!application) {
            return res.status(404).json({
                status: false,
                message: 'Commercialization application not found'
            });
        }

        const isAdminRole = ['SUPER_ADMIN', 'ADMIN'].includes(requestingUser.role);

        // Role check
        if (!isAdminRole && application.userId.toString() !== requestingUser.id) {
            return res.status(403).json({
                status: false,
                message: 'FORBIDDEN: You do not have permission to delete this application'
            });
        }

        // Non-admin can only delete if still PENDING
        if (!isAdminRole && application.applicationStatus !== 'PENDING') {
            return res.status(400).json({
                status: false,
                message: 'Cannot delete application once processed'
            });
        }

        // Delete associated files from AWS S3
        if (application.requiredDocuments && Array.isArray(application.requiredDocuments)) {
            for (const doc of application.requiredDocuments) {
                if (doc.fileUrl) {
                    try {
                        const fileName = extractFileNameFromUrl(doc.fileUrl);
                        if (fileName) {
                            await deleteFileFromAws(fileName);
                        }
                    } catch (fileDeleteError) {
                        console.error('Error deleting file from S3:', fileDeleteError.message);
                    }
                }
            }
        }

        await CommercializationApplicationSchema.findByIdAndDelete(id);

        return res.status(200).json({
            status: true,
            message: 'Commercialization application deleted successfully',
            deletedId: id
        });
    } catch (error) {
        console.error('Error deleting commercialization application:', error);
        return res.status(500).json({
            status: false,
            message: 'Error deleting commercialization application',
            ...devErrorField(error)
        });
    }
};

module.exports = {
    saveCommercializationApplication,
    getAllCommercializationApplications,
    getCommercializationApplicationById,
    getCommercializationApplicationsByUser,
    getCommercializationApplicationsCount,
    updateApplicationStatus,
    getApplicationsByStatus,
    updateCommercializationApplication,
    deleteCommercializationApplication
};

