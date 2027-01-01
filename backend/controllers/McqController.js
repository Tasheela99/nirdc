const mongoose = require('mongoose');
const Mcq = require('../schemas/McqSchema');
const ReviewerRegistrationSession = require('../schemas/ReviewerRegistrationSessionSchema');

const createMcq = async (req, res) => {
    try {
        const { questionText, options, correctOptionIndex } = req.body;

        if (!questionText || !options || options.length !== 4 || correctOptionIndex === undefined) {
            return res.status(400).json({ message: 'Invalid MCQ data' });
        }

        const newMcq = new Mcq({
            questionText,
            options,
            correctOptionIndex
        });

        await newMcq.save();
        return res.status(201).json({ message: 'MCQ created successfully', data: newMcq });
    } catch (error) {
        console.error('Error creating MCQ:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
};

const getAllMcqs = async (req, res) => {
    try {
        const mcqs = await Mcq.find().sort({ createdAt: -1 });
        return res.status(200).json({ data: mcqs });
    } catch (error) {
        console.error('Error getting all MCQs:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
};

const updateMcq = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'Invalid MCQ ID' });
        }
        const { questionText, options, correctOptionIndex } = req.body;

        if (!questionText || !options || options.length !== 4 || correctOptionIndex === undefined) {
            return res.status(400).json({ message: 'Invalid MCQ data' });
        }

        const updatedMcq = await Mcq.findByIdAndUpdate(
            id,
            { questionText, options, correctOptionIndex },
            { new: true, runValidators: true }
        );

        if (!updatedMcq) {
            return res.status(404).json({ message: 'MCQ not found' });
        }

        return res.status(200).json({ message: 'MCQ updated successfully', data: updatedMcq });
    } catch (error) {
        console.error('Error updating MCQ:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
};

const deleteMcq = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'Invalid MCQ ID' });
        }
        const deletedMcq = await Mcq.findByIdAndDelete(id);

        if (!deletedMcq) {
            return res.status(404).json({ message: 'MCQ not found' });
        }

        return res.status(200).json({ message: 'MCQ deleted successfully' });
    } catch (error) {
        console.error('Error deleting MCQ:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
};

const STANDARD_REVIEWER_MCQS = [
    {
        _id: 'std_mcq_0',
        questionText: "What should an expert reviewer do if they discover a direct conflict of interest with an assigned proposal?",
        options: [
            "Proceed with the review without informing NIRDC",
            "Immediately notify NIRDC administration and recuse themselves from evaluating the proposal",
            "Assign a junior colleague to review it privately",
            "Give the proposal the lowest score automatically"
        ],
        correctOptionIndex: 1
    },
    {
        _id: 'std_mcq_1',
        questionText: "According to NIRDC Non-Disclosure policies, when can proposal details be shared with third parties?",
        options: [
            "Only after the proposal has been rejected",
            "Under no circumstances without explicit written authorization from NIRDC",
            "Whenever discussing with research peers for informal feedback",
            "After 30 days from proposal submission"
        ],
        correctOptionIndex: 1
    },
    {
        _id: 'std_mcq_2',
        questionText: "Which of the following is the primary objective of the TRL (Technology Readiness Level) assessment in Stage 2 proposals?",
        options: [
            "To verify the academic writing quality of the researchers",
            "To determine the developmental maturity and commercial feasibility of the technology",
            "To check if the project has registered patents in all countries",
            "To guarantee immediate financial profitability within 6 months"
        ],
        correctOptionIndex: 1
    },
    {
        _id: 'std_mcq_3',
        questionText: "If a proposal's budget includes capital expenditure not justified by the proposed technical scope, what should the reviewer recommend?",
        options: [
            "Approve the entire budget without adjustments",
            "Provide specific feedback questioning the disproportionate items and recommend budget re-negotiation",
            "Reject the entire proposal outright without explanation",
            "Directly transfer the excess funds to other applicants"
        ],
        correctOptionIndex: 1
    },
    {
        _id: 'std_mcq_4',
        questionText: "How should reviewers assess the credibility of the research team?",
        options: [
            "Solely based on the institutional brand or university rank",
            "Based on the team's domain expertise, past deliverables, complementary skills, and track record",
            "Exclusively by the number of published non-peer-reviewed blog articles",
            "By personal relationship with the principal investigator"
        ],
        correctOptionIndex: 1
    },
    {
        _id: 'std_mcq_5',
        questionText: "What is the primary criteria for evaluating the Commercial Viability of a Category 3 innovation project?",
        options: [
            "Market demand, target customer validation, scalability, and competitive advantage",
            "The physical size and volume of the final prototype",
            "The age of the founding company",
            "The total number of staff employed by the applicant"
        ],
        correctOptionIndex: 0
    },
    {
        _id: 'std_mcq_6',
        questionText: "When evaluating environmental and regulatory compliance in a proposal, the reviewer must ensure:",
        options: [
            "The project adheres to national environmental standards and ethical clearance where applicable",
            "Compliance can be deferred until commercial sales begin",
            "Compliance is completely optional for government grants",
            "Only foreign environmental guidelines are satisfied"
        ],
        correctOptionIndex: 0
    },
    {
        _id: 'std_mcq_7',
        questionText: "What is expected regarding constructive feedback from a reviewer on an unsatisfactory proposal?",
        options: [
            "A single-word rejection note",
            "Clear, objective, and constructive feedback identifying weaknesses and actionable areas for improvement",
            "Disparaging remarks regarding the applicants' competencies",
            "No feedback should be provided to unsuccessful proposals"
        ],
        correctOptionIndex: 1
    },
    {
        _id: 'std_mcq_8',
        questionText: "How should project milestones and deliverables be evaluated in the technical plan?",
        options: [
            "Milestones should be specific, measurable, achievable, time-bound (SMART), and linked to disbursements",
            "Milestones can be open-ended with indefinite deadlines",
            "Milestones do not need verifiable evidence or proof of completion",
            "Only the final completion milestone matters"
        ],
        correctOptionIndex: 0
    },
    {
        _id: 'std_mcq_9',
        questionText: "What constitutes the core ethical duty of an NIRDC expert reviewer?",
        options: [
            "Unbiased, merit-based, rigorous evaluation maintaining strict confidentiality and integrity",
            "Prioritizing proposals submitted by known colleagues or institutions",
            "Completing the review as fast as possible without detailed reading",
            "Advising applicants privately before NIRDC committee decisions"
        ],
        correctOptionIndex: 0
    }
];

const sanitizePublicMcq = (mcq) => ({
    _id: String(mcq._id),
    questionText: mcq.questionText,
    options: Array.isArray(mcq.options) ? mcq.options : []
});

const getRandomMcqs = async (req, res) => {
    try {
        const sessionId = typeof req.query?.sessionId === 'string' ? req.query.sessionId.trim() : '';
        let session = null;

        if (sessionId) {
            session = await ReviewerRegistrationSession.findOne({ sessionId });
            if (!session) {
                return res.status(404).json({
                    status: false,
                    success: false,
                    message: 'Registration session not found or expired'
                });
            }
        }

        let mcqs = [];
        try {
            mcqs = await Mcq.aggregate([
                { $sample: { size: 10 } }
            ]);
        } catch (dbError) {
            console.error('Error querying random MCQs, using standard questions:', dbError);
            mcqs = [];
        }

        // If the DB has fewer than 10 MCQs, append standard NIRDC evaluation questions with deterministic IDs
        if (!mcqs || mcqs.length < 10) {
            const existingTexts = new Set((mcqs || []).map(m => m.questionText));
            const neededCount = 10 - (mcqs ? mcqs.length : 0);

            const toAdd = STANDARD_REVIEWER_MCQS
                .filter(q => !existingTexts.has(q.questionText))
                .slice(0, neededCount);

            mcqs = [...(mcqs || []), ...toAdd];
        }

        const sanitizedMcqs = mcqs.map(sanitizePublicMcq);

        if (session) {
            session.issuedMcqIds = sanitizedMcqs.map((m) => m._id);
            await session.save();
        }

        return res.status(200).json({ status: true, success: true, data: sanitizedMcqs });
    } catch (error) {
        console.error('Error getting random MCQs:', error);
        return res.status(500).json({ status: false, success: false, message: 'Internal Server Error' });
    }
};

const submitMcqAssessment = async (req, res) => {
    try {
        const { sessionId, answers } = req.body;

        if (typeof sessionId !== 'string' || !sessionId.trim()) {
            return res.status(400).json({ status: false, message: 'Registration sessionId is required' });
        }

        if (!Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({ status: false, message: 'Invalid answers format' });
        }

        for (const item of answers) {
            if (
                !item ||
                typeof item.questionId !== 'string' ||
                !item.questionId.trim() ||
                !Number.isInteger(item.selectedOption) ||
                item.selectedOption < 0 ||
                item.selectedOption > 3
            ) {
                return res.status(400).json({
                    status: false,
                    message: 'Each answer must include a valid questionId and selectedOption (0-3)'
                });
            }
        }

        const session = await ReviewerRegistrationSession.findOne({ sessionId: sessionId.trim() });
        if (!session) {
            return res.status(404).json({ status: false, message: 'Registration session not found or expired' });
        }

        const steps = session.stepsCompleted || {};
        if (!steps.whoIsReviewer || !steps.qualifications || !steps.conditions || !steps.trainingVideo) {
            return res.status(403).json({
                status: false,
                message: 'Previous registration steps must be completed first.'
            });
        }

        const issuedIds = Array.isArray(session.issuedMcqIds) ? session.issuedMcqIds.map(String) : [];
        if (issuedIds.length === 0) {
            return res.status(400).json({
                status: false,
                message: 'No assessment questions have been issued for this session.'
            });
        }

        const issuedSet = new Set(issuedIds);
        const seenQuestionIds = new Set();
        for (const item of answers) {
            const qId = item.questionId.trim();
            if (seenQuestionIds.has(qId)) {
                return res.status(400).json({
                    status: false,
                    message: 'Duplicate questionId submitted in answers.'
                });
            }
            if (!issuedSet.has(qId)) {
                return res.status(400).json({
                    status: false,
                    message: 'Submitted answers do not match the questions issued for this session.'
                });
            }
            seenQuestionIds.add(qId);
        }

        if (seenQuestionIds.size !== issuedSet.size) {
            return res.status(400).json({
                status: false,
                message: 'All issued assessment questions must be answered.'
            });
        }

        const stdAnswerMap = new Map(
            STANDARD_REVIEWER_MCQS.map((sq) => [sq._id, sq.correctOptionIndex])
        );

        const objectIds = issuedIds.filter((id) => mongoose.isValidObjectId(id));
        const dbMcqs = objectIds.length > 0
            ? await Mcq.find({ _id: { $in: objectIds } }).select('_id correctOptionIndex').lean()
            : [];
        const dbAnswerMap = new Map(
            dbMcqs.map((q) => [String(q._id), q.correctOptionIndex])
        );

        let correct = 0;
        for (const item of answers) {
            const qId = item.questionId.trim();
            const expectedOption = stdAnswerMap.has(qId)
                ? stdAnswerMap.get(qId)
                : dbAnswerMap.get(qId);

            if (expectedOption !== undefined && expectedOption === item.selectedOption) {
                correct++;
            }
        }

        const total = issuedIds.length;
        const score = Math.round((correct / total) * 10);
        const passed = score >= 8;

        session.mcqScore = score;
        session.mcqPassed = passed;
        session.stepsCompleted.mcq = passed;
        session.mcqCompletedAt = passed ? new Date() : null;
        await session.save();

        return res.status(200).json({
            status: true,
            success: true,
            data: {
                score,
                correctCount: correct,
                total,
                passed
            }
        });
    } catch (error) {
        console.error('Error submitting MCQ:', error);
        return res.status(500).json({ status: false, message: 'Internal Server Error' });
    }
};

module.exports = {
    createMcq,
    getAllMcqs,
    updateMcq,
    deleteMcq,
    getRandomMcqs,
    submitMcqAssessment
};
