const mongoose = require('mongoose');

const ReviewerRegistrationSessionSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true
    },
    stepsCompleted: {
        whoIsReviewer: { type: Boolean, default: false },
        qualifications: { type: Boolean, default: false },
        conditions: { type: Boolean, default: false },
        trainingVideo: { type: Boolean, default: false },
        mcq: { type: Boolean, default: false },
        nda: { type: Boolean, default: false }
    },
    issuedMcqIds: {
        type: [String],
        default: []
    },
    mcqScore: {
        type: Number,
        default: 0
    },
    mcqPassed: {
        type: Boolean,
        default: false
    },
    mcqCompletedAt: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 604800 
    }
});

const ReviewerRegistrationSession = mongoose.model('ReviewerRegistrationSession', ReviewerRegistrationSessionSchema);

module.exports = ReviewerRegistrationSession;
