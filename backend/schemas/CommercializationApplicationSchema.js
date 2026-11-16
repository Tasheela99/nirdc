const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MultiLangString = {
    en: { type: String },
    si: { type: String },
    ta: { type: String }
};

const CommercializationApplicationSchema = new Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
    applicationId: { type: String, required: true, unique: true },
    applicationStatus: {
        type: String, 
        enum: ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED'], 
        default: 'PENDING'
    },
    isOpenedByAdmin: { type: Boolean, default: false },
    isReadGuidelines: { type: Boolean, default: false },

    sectionA1_projectDetails: {
        projectName: MultiLangString,
        briefDescriptionOfInnovation: MultiLangString,
        applyingInstitutionName: MultiLangString,
        institutionAddress: MultiLangString,

        institutionNature: {
            isGovernmentInstitution: { type: Boolean, default: false },
            isUniversityOrHigherEd: { type: Boolean, default: false },
            isResearchInstitution: { type: Boolean, default: false },
            isPrivateCompany: { type: Boolean, default: false },
            isStartup: { type: Boolean, default: false },
            isOther: { type: Boolean, default: false },
            otherDescription: MultiLangString
        },

        businessRegistrationNumber: { type: String },
        taxIdentificationNumber: { type: String },

        principalInvestigator: {
            name: MultiLangString,
            designation: MultiLangString,
            telephoneNumber: { type: String },
            emailAddress: { type: String }
        },

        applicationCoordinatingOfficer: {
            name: MultiLangString,
            designation: MultiLangString,
            telephoneNumber: { type: String },
            emailAddress: { type: String }
        },

        projectImplementationLocation: MultiLangString
    },

    sectionB_trlAndMinimumQualifications: {
        rndMethodologyFollowed: { type: Boolean, default: false },
        prototypeCreatedAndTested: { type: Boolean, default: false },
        pilotProjectSuccessfullyCompleted: { type: Boolean, default: false },
        projectIsTrl6OrHigher: { type: Boolean, default: false }
    },

    sectionC_documentsChecklist: {
        technicalAndScientificMerit: {
            detailedProjectProposal: { type: Boolean, default: false },
            proofOfConceptData: { type: Boolean, default: false },
            freedomToOperate: { type: Boolean, default: false },
            cvsAndSkillsOfTeam: { type: Boolean, default: false },
            technicalSpecsAndDiagrams: { type: Boolean, default: false },
            researchResultsAndCertificates: { type: Boolean, default: false }
        },
        commercializationAndMarketPotential: {
            businessAndCommercializationPlan: { type: Boolean, default: false },
            marketAnalysis: { type: Boolean, default: false },
            scalingRoadmap: { type: Boolean, default: false }
        },
        bankConfirmationAndFinancialDoc: {
            bankConfirmation: { type: Boolean, default: false },
            financialStatementsAndETF_EPF: { type: Boolean, default: false },
            budgetBreakdown: { type: Boolean, default: false },
            threeQuotationsForCapEx: { type: Boolean, default: false },
            fiveYearFinancialProjections: { type: Boolean, default: false },
            coFundingEvidence: { type: Boolean, default: false }
        },
        legalAndRegulatoryCompliance: {
            institutionalRegistrationDocs: { type: Boolean, default: false },
            certifiedOrganizationalStructureAndTIN: { type: Boolean, default: false },
            regulatoryPathwayAndApproval: { type: Boolean, default: false },
            declarationsOfComplianceAndRights: { type: Boolean, default: false },
            utilityBillsLeaseDeedSurvey: { type: Boolean, default: false }
        }
    },

    sectionD_financialProvisionsSummary: {
        totalEstimatedProjectCost: { type: Number },
        expectedFinancialProvisionFromNIRDC: { type: Number },
        provisionsFromOtherSources: { type: Number },
        applicantInstitutionContribution: { type: Number }
    },

    sectionE_milestoneDisbursementPlan: [
        {
            trancheNumber: MultiLangString,
            expectedFundPercentage: { type: Number },
            maximumAmount: { type: Number },
            milestonesAndExpectedKPIs: MultiLangString
        }
    ],

    sectionF_declarationsAndSignatures: {
        principalInvestigatorDeclaration: {
            name: MultiLangString,
            designation: MultiLangString,
            isSigned: { type: Boolean, default: false },
            dateSigned: { type: Date }
        },
        headOfInstitutionApproval: {
            name: MultiLangString,
            designation: MultiLangString,
            isSignedAndSealed: { type: Boolean, default: false },
            dateSigned: { type: Date }
        }
    },

    requiredDocuments: [{
        documentType: MultiLangString,
        fileUrl: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now }
    }]

}, { timestamps: true });

module.exports = mongoose.model('CommercializationApplication', CommercializationApplicationSchema);

