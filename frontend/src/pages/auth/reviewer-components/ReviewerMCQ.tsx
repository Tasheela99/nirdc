import React, { useCallback, useEffect, useState } from "react";
import { CircularProgress, Radio, RadioGroup, FormControlLabel, FormControl } from "@mui/material";
import { useAlert } from "../../../components/common/AlertContextScreen";
import { useTranslation } from "react-i18next";
import { callAPI } from "../../../config/AxiosInstance";

interface Mcq {
    _id: string;
    questionText: string;
    options: string[];
}

interface Props {
    sessionId?: string | null;
    onComplete: (score: number) => void | Promise<void>;
}

const ReviewerMCQ: React.FC<Props> = ({ sessionId, onComplete }) => {
    const { showAlert } = useAlert();
    const [mcqs, setMcqs] = useState<Mcq[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const { t } = useTranslation();

    const getAnswersStorageKey = (activeSessionId: string) => `reviewerMcqAnswers_${activeSessionId}`;

    const fetchMcqs = useCallback(async (activeSessionId: string) => {
        setIsLoading(true);
        setFetchError(null);
        try {
            const response = await callAPI<any>(
                "GET",
                `/mcqs/random?sessionId=${encodeURIComponent(activeSessionId)}`
            );
            let fetchedList: Mcq[] = [];

            if (Array.isArray(response)) {
                fetchedList = response;
            } else if (response?.data && Array.isArray(response.data)) {
                fetchedList = response.data;
            } else if (response?.data?.data && Array.isArray(response.data.data)) {
                fetchedList = response.data.data;
            }

            if (!fetchedList || fetchedList.length === 0) {
                setMcqs([]);
                setFetchError(t('reviewerRegistration.mcq.noMcqs', "No MCQs available at the moment."));
                return;
            }

            // Only restore in-progress answers for the exact same session and question IDs
            let restoredAnswers: Record<string, number> = {};
            try {
                const stored = localStorage.getItem(getAnswersStorageKey(activeSessionId));
                if (stored) {
                    const parsed = JSON.parse(stored);
                    if (parsed && typeof parsed === "object") {
                        const validIds = new Set(fetchedList.map((q) => q._id));
                        for (const [qId, opt] of Object.entries(parsed)) {
                            if (validIds.has(qId) && typeof opt === "number") {
                                restoredAnswers[qId] = opt;
                            }
                        }
                    }
                }
            } catch {
                restoredAnswers = {};
            }

            setMcqs(fetchedList);
            setAnswers(restoredAnswers);
            setSubmitted(false);
            setScore(0);
        } catch (error: any) {
            const msg = error?.response?.data?.message || t('reviewerRegistration.mcq.fetchError', "Failed to load assessment questions. Please retry.");
            setMcqs([]);
            setFetchError(msg);
        } finally {
            setIsLoading(false);
        }
    }, [t]);

    useEffect(() => {
        if (!sessionId) {
            setIsLoading(true);
            return;
        }
        fetchMcqs(sessionId);
    }, [sessionId, fetchMcqs]);

    const handleOptionSelect = (questionId: string, optionIndex: number) => {
        if (submitted || !sessionId) return;
        const newAnswers = { ...answers, [questionId]: optionIndex };
        setAnswers(newAnswers);
        try {
            localStorage.setItem(getAnswersStorageKey(sessionId), JSON.stringify(newAnswers));
        } catch {
            // ignore storage errors
        }
    };

    const handleSubmit = async () => {
        if (!sessionId) {
            showAlert("Registration session is not ready. Please wait or refresh.", "error");
            return;
        }
        if (Object.keys(answers).length < mcqs.length) {
            showAlert(t('reviewerRegistration.mcq.answerAllWarning', "Please answer all 10 questions before submitting."), "warning");
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await callAPI<any>("POST", "/mcqs/submit", {
                sessionId,
                answers: mcqs.map((m) => ({
                    questionId: m._id,
                    selectedOption: answers[m._id]
                }))
            });

            const resultData = response?.data || response;
            const serverScore = typeof resultData?.score === "number" ? resultData.score : 0;

            setScore(serverScore);
            setSubmitted(true);
            try {
                localStorage.removeItem(getAnswersStorageKey(sessionId));
            } catch {
                // ignore
            }

            await onComplete(serverScore);
        } catch (error: any) {
            const msg = error?.response?.data?.message || error?.message || t('reviewerRegistration.mcq.submitError', "Failed to submit assessment.");
            showAlert(msg, "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRetry = () => {
        setAnswers({});
        setSubmitted(false);
        setScore(0);
        if (sessionId) {
            try {
                localStorage.removeItem(getAnswersStorageKey(sessionId));
            } catch {
                // ignore
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-12 space-y-3">
                <CircularProgress sx={{ color: '#7B1E4A' }} />
                <p className="text-sm text-[#64748B] font-medium">Loading reviewer assessment questions...</p>
            </div>
        );
    }

    if (fetchError || mcqs.length === 0) {
        return (
            <div className="text-center p-8 bg-[#F8FAFC] border border-[#E5E7EB] rounded-[4px] space-y-4">
                <p className="text-sm text-[#475569]">{fetchError || t('reviewerRegistration.mcq.noMcqs', "No MCQs available at the moment.")}</p>
                {sessionId && (
                    <button
                        type="button"
                        onClick={() => fetchMcqs(sessionId)}
                        className="px-6 py-2.5 bg-[#7B1E4A] hover:bg-[#63173B] text-white rounded-[4px] text-sm font-semibold transition-colors cursor-pointer"
                    >
                        {t('reviewerRegistration.mcq.retryLoadBtn', "Retry Loading Questions")}
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-5 py-2">
            {submitted && (
                <div className={`p-5 rounded-[4px] border border-l-[3px] ${score >= 8 ? 'bg-emerald-50 border-emerald-200 border-l-emerald-600 text-emerald-900' : 'bg-red-50 border-red-200 border-l-red-600 text-red-900'}`}>
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h3 className="text-base font-bold">
                                {t('reviewerRegistration.mcq.scoreText', { score, total: mcqs.length, defaultValue: `Your Score: ${score} / ${mcqs.length}` })}
                            </h3>
                            <p className="text-sm mt-1">
                                {score >= 8
                                    ? t('reviewerRegistration.mcq.scoreSuccess', "Congratulations! You have passed the evaluation assessment. Step 6 (NDA) is now unlocked.")
                                    : t('reviewerRegistration.mcq.scoreFailed', "You need at least 8/10 to pass. Please review the questions and click Retry below.")}
                            </p>
                        </div>
                        <div className={`text-xl font-extrabold px-4 py-2 rounded-[4px] shrink-0 ${score >= 8 ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'}`}>
                            {score * 10}%
                        </div>
                    </div>
                </div>
            )}

            <div className="space-y-4">
                {mcqs.map((mcq, index) => {
                    const isSelected = answers[mcq._id] !== undefined;
                    return (
                        <div key={mcq._id} className="bg-[#F8FAFC] p-5 rounded-[4px] border border-[#E5E7EB]">
                            <div className="flex items-start gap-3 mb-3">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] bg-[#FDF2F7] border border-[#F3D6E4] text-[#7B1E4A] text-xs font-bold shrink-0 mt-0.5">
                                    {index + 1}
                                </span>
                                <h4 className="font-semibold text-[#0F172A] text-sm sm:text-base leading-snug">
                                    {mcq.questionText}
                                </h4>
                            </div>
                            <FormControl component="fieldset" className="w-full">
                                <RadioGroup
                                    value={isSelected ? answers[mcq._id] : ""}
                                    onChange={(e) => handleOptionSelect(mcq._id, parseInt(e.target.value, 10))}
                                >
                                    {mcq.options.map((option, optIdx) => {
                                        const isChecked = answers[mcq._id] === optIdx;

                                        return (
                                            <FormControlLabel
                                                key={optIdx}
                                                value={optIdx}
                                                control={<Radio sx={{ color: '#94A3B8', '&.Mui-checked': { color: '#7B1E4A' } }} />}
                                                label={<span className="text-sm text-[#334155] leading-normal">{option}</span>}
                                                disabled={submitted}
                                                className={`ml-0 mb-1.5 rounded-[4px] px-2.5 py-1.5 transition-colors border ${
                                                    isChecked
                                                        ? 'bg-[#FDF2F7] border-[#7B1E4A]/40 font-medium'
                                                        : 'bg-white border-[#E5E7EB] hover:border-[#CBD5E1]'
                                                }`}
                                            />
                                        );
                                    })}
                                </RadioGroup>
                            </FormControl>
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-wrap justify-between items-center pt-4 gap-4 border-t border-[#E5E7EB]">
                <span className="text-xs text-[#64748B] font-semibold">
                    {submitted ? `Evaluation Completed (${score}/10)` : `${Object.keys(answers).length} of ${mcqs.length} answered`}
                </span>

                <div className="flex items-center gap-3">
                    {submitted && score < 8 && (
                        <button
                            type="button"
                            onClick={handleRetry}
                            className="px-6 py-2.5 border border-[#7B1E4A] text-[#7B1E4A] rounded-[4px] hover:bg-[#FDF2F7] transition-colors font-semibold cursor-pointer text-sm"
                        >
                            {t('reviewerRegistration.mcq.retryBtn', "Retry Assessment")}
                        </button>
                    )}
                    {!submitted && (
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting || Object.keys(answers).length < mcqs.length}
                            className="px-7 py-2.5 bg-[#7B1E4A] hover:bg-[#63173B] text-white rounded-[4px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-semibold text-sm"
                        >
                            {isSubmitting && <CircularProgress size={16} color="inherit" />}
                            {t('reviewerRegistration.mcq.submitBtn', "Submit Answers")}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReviewerMCQ;
