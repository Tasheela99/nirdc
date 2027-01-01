const mongoose = require('mongoose');

const ResearchProposalApplicationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Users' },
    department: { type: String, trim: true, default: "" }, 
    title: { type: String, trim: true, default: "" }, 
    researchGaps: { type: String, maxLength: 5000, default: "" }, 
    objectives: { type: String, maxLength: 5000, default: "" }, 
    significance: {
        // exportPotential: {type: Boolean, default: false},
        // importSubstitution: {type: Boolean, default: false},
        other: { type: String },
        socialImpact: { type: String },
        environmentalImpact: { type: String },
        economicImpact: { type: String },
    },
    marketDemand: { type: String, maxLength: 5000, default: "" }, 
    innovation: { type: String, maxLength: 5000, default: "" }, 
    intellectualProperty: {
        patentNumber: { type: String, required: false },
        receivedDate: { type: String, required: false },
        localOrInternational: { type: String, required: false },
        status: { type: String, required: true },
    },
    technologyReadinessLevel: { type: String, default: "" }, 
    publications: { type: String, maxLength: 5000, default: "" }, 
    researchPlan: { type: String, maxLength: 5000, default: "" }, 
    // researchLocation: {type: String, default: ""}, 
    existingResources: { type: String, default: "" }, 
    supportingDocuments: [{ type: String, default: null }], 
    certifications: [{ type: String, default: null }], 
    currency: { type: String, default: "" }, 
    currencyValue: { type: Number, default: 0 }, 
    expenditure: { type: Number, default: 0 }, 
    budget: { type: Number, default: 0 }, 
    milestone_budget: { type: String, default: "" }, 
    research_place: { type: String, default: "" }, 
    resources: { type: String, default: "" }, 
    applicationId: { type: String, required: true },
    applicationStatus: {
        type: String,
        enum: ['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'],
        default: 'PENDING'
    }
    ,
    isOpenedByAdmin: { type: Boolean, default: false },
    comments: [{
        text: { type: String, required: true },
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Users' },
        authorName: { type: String },
        role: { type: String },
        createdAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

// Performance indexes
ResearchProposalApplicationSchema.index({ userId: 1, applicationStatus: 1 });
ResearchProposalApplicationSchema.index({ createdAt: -1 });
ResearchProposalApplicationSchema.index({ applicationStatus: 1 });

module.exports = mongoose.model('ResearchProposalApplication', ResearchProposalApplicationSchema);