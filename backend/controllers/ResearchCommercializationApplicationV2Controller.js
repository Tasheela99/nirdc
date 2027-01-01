const ResearchCommercializationApplicationV2 = require('../schemas/ResearchCommercializationApplicationV2Schema');
const { createApplicationHandlers } = require('../services/ApplicationV2Service');
const { handleFileUploads } = require('../utils/FileUploadAwsUtil');

const FOLDER = 'research-commercialization-application-v2-resource';

const TECHNICAL_DOCUMENT_FIELDS = [
    'technicalEvaluationDocuments.detailedRDInnovationDescription',
    'technicalEvaluationDocuments.detailedRDMethodology',
    'technicalEvaluationDocuments.principalInvestigatorAndProjectTeamQualifications',
    'technicalEvaluationDocuments.detailedCommercializationPlan',
    'technicalEvaluationDocuments.detailedExpenditurePlan.totalEstimatedProjectCostPlan',
    'technicalEvaluationDocuments.detailedExpenditurePlan.nirdcFundingExpenditurePlan',
    'technicalEvaluationDocuments.detailedExpenditurePlan.otherSourcesExpenditurePlan',
    'technicalEvaluationDocuments.detailedMilestoneBasedFundDisbursementPlan',
    'technicalEvaluationDocuments.technicalSpecificationsDrawingsDesignsAndProcessNotes',
    'technicalEvaluationDocuments.prototypeEquipmentOrProductionProcessPhotosAndVideos',
    'technicalEvaluationDocuments.supportingTechnicalCollaborationOrLegalDocuments',
    'technicalEvaluationDocuments.laboratoryOrFieldValidationReports',
    'technicalEvaluationDocuments.researchResultsDataPublicationsAndConferencePapers',
    'technicalEvaluationDocuments.patentAndIntellectualPropertyDocuments',
    'technicalEvaluationDocuments.qualityStandardsCertificates'
];

const FINANCIAL_MARKETING_DOCUMENT_FIELDS = [
    'financialMarketingDocuments.detailedMarketingPlanWithMarketAnalysis',
    'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.budgetedProfitAndLossAccountFiveYears',
    'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.projectedCashFlowStatementFiveYears',
    'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.balanceSheetsFiveYears',
    'financialMarketingDocuments.nirdcFinancialAndMarketingSupportingDocuments.financialAndMarketingFeasibilityQuestionnaire',
    'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.certificateOfIncorporation',
    'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form01',
    'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form15',
    'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form18',
    'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form19',
    'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.companyRegistration.form20',
    'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.businessNameRegistrationCertificate',
    'financialMarketingDocuments.certifiedBusinessRegistrationDocuments.partnershipBusinessRegistrationCertificate',
    'financialMarketingDocuments.certifiedStaffOrganizationalStructure',
    'financialMarketingDocuments.certifiedTaxRegistrationDocuments.tinCertificate',
    'financialMarketingDocuments.certifiedTaxRegistrationDocuments.vatRegistrationCertificate',
    'financialMarketingDocuments.certifiedCRIBReport',
    'financialMarketingDocuments.certifiedAuditedFinancialStatementsPastThreeYears',
    'financialMarketingDocuments.etfReports',
    'financialMarketingDocuments.epfReports',
    'financialMarketingDocuments.utilityBills',
    'financialMarketingDocuments.leaseAgreement',
    'financialMarketingDocuments.deedAndSurveyPlan'
];

const DOCUMENT_FIELDS = [...TECHNICAL_DOCUMENT_FIELDS, ...FINANCIAL_MARKETING_DOCUMENT_FIELDS];

const APPLICABLE_DOCUMENT_FIELDS = new Set([
    'technicalEvaluationDocuments.supportingTechnicalCollaborationOrLegalDocuments'
]);

const getPath = (target, path) => {
    const keys = path.split('.');
    let cursor = target;
    for (const key of keys) {
        if (!cursor || typeof cursor !== 'object') return undefined;
        cursor = cursor[key];
    }
    return cursor;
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
 * Upload files for RcaV2DocumentFieldSchema / RcaV2ApplicableDocumentFieldSchema paths
 * while preserving existing field properties such as `isApplicable` and `additionalFileUrls`.
 */
const processUploads = async ({ payload, files, userId }) => {
    if (!files) return;

    for (const field of DOCUMENT_FIELDS) {
        const primaryIncoming = files[field];
        const additionalIncoming = files[`${field}.additionalFileUrls`];
        if (!primaryIncoming && !additionalIncoming) continue;

        const existing = getPath(payload, field);
        const base = existing && typeof existing === 'object' && !Array.isArray(existing)
            ? { ...existing }
            : {};

        const existingAdditional = Array.isArray(base.additionalFileUrls)
            ? base.additionalFileUrls.filter(Boolean)
            : [];

        if (primaryIncoming) {
            const urls = await handleFileUploads(primaryIncoming, FOLDER, userId, field.replace(/\./g, '-'));
            if (urls.length > 0) {
                base.isProvided = true;
                base.fileUrl = urls[0];
                if (urls.length > 1) {
                    existingAdditional.push(...urls.slice(1));
                }
            }
        }

        if (additionalIncoming) {
            const addUrls = await handleFileUploads(additionalIncoming, FOLDER, userId, `${field.replace(/\./g, '-')}-additional`);
            if (addUrls.length > 0) {
                base.isProvided = true;
                existingAdditional.push(...addUrls);
            }
        }

        if (existingAdditional.length > 0) {
            base.additionalFileUrls = existingAdditional;
        }

        if (APPLICABLE_DOCUMENT_FIELDS.has(field) && base.isProvided && base.isApplicable === undefined) {
            base.isApplicable = true;
        }

        setPath(payload, field, base);
    }
};

const handlers = createApplicationHandlers({
    Model: ResearchCommercializationApplicationV2,
    idPrefix: 'RCAV2',
    label: 'Research Commercialization Application',
    folder: FOLDER,
    processUploads
});

module.exports = {
    saveResearchCommercializationApplication: handlers.create,
    getAllResearchCommercializationApplications: handlers.getAll,
    getResearchCommercializationApplicationById: handlers.getById,
    getResearchCommercializationApplicationsByUser: handlers.getByUser,
    getResearchCommercializationApplicationsCount: handlers.getCount,
    updateApplicationStatus: handlers.updateStatus,
    getApplicationsByStatus: handlers.getByStatus,
    deleteResearchCommercializationApplication: handlers.remove
};
