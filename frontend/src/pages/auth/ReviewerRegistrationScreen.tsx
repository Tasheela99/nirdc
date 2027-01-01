import React, { useState, useEffect } from "react";
import logo from "../../assets/NIRDC-logo-SVG.svg";
import authRegisterReviewerImg from "../../assets/auth/auth-register-reviewer.jpg";
import { Accordion, AccordionSummary, AccordionDetails, Typography } from "@mui/material";
import { ExpandMore, CheckCircle, Lock } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAlert } from "../../components/common/AlertContextScreen";
import authApi from "../../api/AuthApi";
import ReviewerIntro from "./reviewer-components/ReviewerIntro";
import ReviewerQualifications from "./reviewer-components/ReviewerQualifications";
import ReviewerConditions from "./reviewer-components/ReviewerConditions";
import ReviewerTrainingVideo from "./reviewer-components/ReviewerTrainingVideo";
import ReviewerMCQ from "./reviewer-components/ReviewerMCQ";
import ReviewerNDA from "./reviewer-components/ReviewerNDA";
import ReviewerForm from "./reviewer-components/ReviewerForm";
import ReviewerCVUpload from "./reviewer-components/ReviewerCVUpload";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../components/LanguageSwitcher";

const ReviewerRegistrationScreen = () => {
    const navigate = useNavigate();
    const { showAlert } = useAlert();
    const { t, i18n } = useTranslation();
    const activeLang = (i18n.language || "en").split("-")[0].toLowerCase();

    const [expanded, setExpanded] = useState<string | false>("panel1");
    const [isLoading, setIsLoading] = useState(false);

    // Session state
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [sessionError, setSessionError] = useState<string | null>(null);
    const [isInitializingSession, setIsInitializingSession] = useState<boolean>(true);

    // Form data state
    const [formData, setFormData] = useState<any>(null);
    const [cvFile, setCvFile] = useState<File | null>(null);

    // Completion state for all steps
    const [steps, setSteps] = useState({
        whoIsReviewer: false,
        qualifications: false,
        conditions: false,
        trainingVideo: false,
        mcq: false,
        nda: false,
        form: false,
    });

    // Initialize or resume reviewer registration session
    const initSession = async () => {
        setIsInitializingSession(true);
        setSessionError(null);
        const savedSessionId = localStorage.getItem("reviewer_registration_session_id");
        try {
            let currentSessionId = savedSessionId;
            if (savedSessionId && !savedSessionId.startsWith("local_")) {
                const stateRes = await authApi.getReviewerSessionState(savedSessionId) as any;
                if (stateRes?.success && stateRes?.stepsCompleted) {
                    setSessionId(savedSessionId);
                    setSteps((prev) => ({
                        ...prev,
                        ...stateRes.stepsCompleted,
                    }));
                    return;
                } else {
                    currentSessionId = null;
                    localStorage.removeItem("reviewer_registration_session_id");
                }
            } else if (savedSessionId?.startsWith("local_")) {
                currentSessionId = null;
                localStorage.removeItem("reviewer_registration_session_id");
            }

            if (!currentSessionId) {
                const startRes = await authApi.startReviewerSession() as any;
                if (startRes?.success && startRes?.sessionId) {
                    setSessionId(startRes.sessionId);
                    localStorage.setItem("reviewer_registration_session_id", startRes.sessionId);
                    if (startRes.stepsCompleted) {
                        setSteps((prev) => ({
                            ...prev,
                            ...startRes.stepsCompleted,
                        }));
                    }
                    return;
                }
            }

            setSessionError("Unable to initialize registration session with the server. Please try again.");
        } catch (err: any) {
            const msg = err?.response?.data?.message || "Unable to connect to the server to start a registration session. Please retry.";
            setSessionError(msg);
        } finally {
            setIsInitializingSession(false);
        }
    };

    useEffect(() => {
        initSession();
    }, []);

    // Unlock logic: A step is unlocked if the previous one is completed
    const isStep2Unlocked = steps.whoIsReviewer;
    const isStep3Unlocked = isStep2Unlocked && steps.qualifications;
    const isStep4Unlocked = isStep3Unlocked && steps.conditions;
    const isStep5Unlocked = isStep4Unlocked && steps.trainingVideo;
    const isStep6Unlocked = isStep5Unlocked && steps.mcq;
    const isStep7Unlocked = isStep6Unlocked && steps.nda;

    const completedCount = [
        steps.whoIsReviewer,
        steps.qualifications,
        steps.conditions,
        steps.trainingVideo,
        steps.mcq,
        steps.nda,
        Boolean(formData && cvFile),
    ].filter(Boolean).length;

    const handleAccordionChange = (panel: string, isUnlocked: boolean) => (
        _event: React.SyntheticEvent,
        isExpanded: boolean
    ) => {
        if (!isUnlocked) return;
        setExpanded(isExpanded ? panel : false);
    };

    const markStepCompleted = async (stepKey: keyof typeof steps) => {
        if (!sessionId) {
            showAlert("Registration session is not active. Please retry connecting.", "error");
            return false;
        }

        try {
            const res = await authApi.completeReviewerSessionStep(sessionId, stepKey) as any;
            if (res?.success) {
                setSteps((prev) => ({ ...prev, [stepKey]: true }));
                return true;
            }
            showAlert(res?.message || "Could not complete registration step.", "error");
            return false;
        } catch (error: any) {
            const msg = error?.response?.data?.message || "Could not save registration step. Please try again.";
            showAlert(msg, "error");
            return false;
        }
    };

    const submitFullRegistration = async (completeFormData: any) => {
        if (!sessionId) {
            showAlert("Registration session missing. Please refresh or retry.", "error");
            return;
        }

        setIsLoading(true);
        try {
            const payload = new FormData();
            Object.keys(completeFormData).forEach((key) => {
                if (key !== "cv") {
                    payload.append(key, completeFormData[key]);
                }
            });

            if (cvFile) {
                payload.append("cv", cvFile);
            }

            payload.append("sessionId", sessionId);

            const response = (await ((authApi as any).registerReviewer ? (authApi as any).registerReviewer(payload) : (authApi as any).reviewerRegistration(payload))) as any;
            if (response?.status) {
                showAlert("Reviewer registration submitted successfully! Awaiting approval.", "success");
                localStorage.removeItem("reviewer_registration_session_id");
                setTimeout(() => {
                    navigate("/login/reviewer");
                }, 2000);
            } else {
                showAlert(response?.message || "Registration failed.", "error");
            }
        } catch (error: any) {
            if (error.response) {
                const errorData = error.response.data;
                if (errorData?.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
                    showAlert(errorData.errors[0], "error");
                } else {
                    showAlert(errorData?.message || "Registration failed.", "error");
                }
            } else if (error.request) {
                showAlert("Network error. Please check your connection.", "error");
            } else {
                showAlert("Something went wrong. Please try again.", "error");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const accordionSx = {
        backgroundColor: '#ffffff !important',
        borderRadius: '4px !important',
        border: '1px solid #E5E7EB !important',
        color: '#0F172A',
        transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
        boxShadow: 'none !important',
        '&:before': { display: 'none' },
        '&.Mui-expanded': {
            backgroundColor: '#ffffff !important',
            borderColor: '#E5E7EB !important',
            borderLeft: '3px solid #7B1E4A !important',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05) !important',
            margin: '0 !important',
        },
        '&.Mui-disabled': {
            backgroundColor: '#F8FAFC !important',
            borderColor: '#E5E7EB !important',
            opacity: 0.72,
        }
    };

    return (
        <div
            data-lang={activeLang}
            className="nirdc-auth min-h-[calc(100vh-76px)] w-full flex flex-col lg:flex-row bg-[#F5F6F8]"
        >
            {/* Left - Institutional Navy Visual Panel */}
            <div className="hidden lg:flex lg:w-[32%] xl:w-[29%] relative overflow-hidden bg-[#0F172A] select-none min-h-[calc(100vh-76px)] shrink-0 border-r border-slate-800">
                <img
                    src={authRegisterReviewerImg}
                    alt="NIRDC Reviewer"
                    className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(155deg, rgba(15, 23, 42, 0.94) 0%, rgba(15, 23, 42, 0.80) 55%, rgba(123, 30, 74, 0.52) 100%)",
                    }}
                />
                <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-[3px] bg-[#7B1E4A]" />

                <div className="relative z-10 flex flex-col justify-between h-full p-10 xl:p-12 text-white w-full">
                    <div>
                        <div className="inline-block bg-white px-4 py-2.5 rounded-[4px] shadow-sm">
                            <img src={logo} alt="NIRDC Logo" className="h-9 w-auto object-contain" />
                        </div>
                    </div>

                    <div className="my-auto py-8">
                        <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-300 mb-4">
                            <span className="inline-block w-6 h-[2px] bg-[#C85A91]" aria-hidden="true" />
                            <span>REVIEWER PORTAL</span>
                        </div>
                        <h2 className="text-2xl xl:text-3xl font-extrabold tracking-tight leading-[1.18] mb-4 text-white">
                            {t('reviewerRegistration.brandingTitle')}
                        </h2>
                        <p className="text-slate-300 text-sm xl:text-base leading-relaxed">
                            {t('reviewerRegistration.brandingDesc')}
                        </p>

                        {/* Step Progress Summary */}
                        <div className="mt-8 pt-6 border-t border-white/10">
                            <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                                <span className="uppercase tracking-[0.12em] font-semibold">Application Progress</span>
                                <span className="font-bold text-white">{completedCount} / 7</span>
                            </div>
                            <div className="h-1.5 w-full bg-white/10 rounded-[2px] overflow-hidden">
                                <div
                                    className="h-full bg-[#C85A91] transition-all duration-300"
                                    style={{ width: `${Math.round((completedCount / 7) * 100)}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-5 border-t border-white/10 text-xs text-slate-400 tracking-wide">
                        &copy; {new Date().getFullYear()} National Initiative for Research &amp; Development Commercialisation (NIRDC)
                    </div>
                </div>
            </div>

            {/* Right - Structured Step-by-Step Onboarding Workspace */}
            <div className="w-full lg:w-[68%] xl:w-[71%] flex flex-col p-5 sm:p-8 lg:p-12 relative overflow-y-auto min-h-[calc(100vh-76px)]">
                {/* Language Switcher at Top Right */}
                <div className="flex items-center justify-between lg:justify-end mb-6">
                    <img src={logo} alt="NIRDC Logo" className="h-9 w-auto object-contain lg:hidden" />
                    <div className="bg-white border border-[#E5E7EB] rounded-[4px] p-1">
                        <LanguageSwitcher />
                    </div>
                </div>

                <div className="w-full max-w-4xl mx-auto flex flex-col flex-1">
                    <div className="text-left mb-7 shrink-0">
                        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B1E4A] mb-2">
                            <span className="w-5 h-[2px] bg-[#7B1E4A]" aria-hidden="true" />
                            <span>EXPERT REVIEWER ONBOARDING</span>
                        </div>
                        <h1 className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
                            {t('reviewerRegistration.title')}
                        </h1>
                        <div className="h-[2.5px] w-9 bg-[#7B1E4A] mt-3" aria-hidden="true" />
                        <p className="text-[#475569] text-sm mt-3 leading-relaxed">
                            {t('reviewerRegistration.subtitle')}
                        </p>
                    </div>

                    <div className="flex-1 flex flex-col gap-3">
                        {isInitializingSession ? (
                            <div className="p-8 rounded-[4px] bg-white border border-[#E5E7EB] text-center text-[#475569] text-sm font-medium">
                                Initializing secure reviewer registration session...
                            </div>
                        ) : sessionError || !sessionId ? (
                            <div className="p-8 rounded-[4px] bg-white border border-red-200 border-l-[3px] border-l-red-600 text-center space-y-4">
                                <p className="text-sm text-red-700 font-medium">
                                    {sessionError || "Could not start registration session."}
                                </p>
                                <button
                                    type="button"
                                    onClick={initSession}
                                    className="px-6 py-2.5 bg-[#7B1E4A] hover:bg-[#63173B] text-white rounded-[4px] font-semibold text-sm transition-colors cursor-pointer"
                                >
                                    Retry Session Setup
                                </button>
                            </div>
                        ) : (
                            <>
                            {/* Step 1: Who is a Reviewer */}
                            <Accordion
                                expanded={expanded === "panel1"}
                                onChange={handleAccordionChange("panel1", true)}
                                className="!shadow-none before:hidden"
                                sx={accordionSx}
                            >
                                <AccordionSummary expandIcon={<ExpandMore sx={{ color: '#64748B' }} />}>
                                    <div className="flex items-center gap-3">
                                        {steps.whoIsReviewer ? <CheckCircle className="text-emerald-600" /> : <div className="w-6 h-6 rounded-[4px] border border-[#F3D6E4] bg-[#FDF2F7] flex items-center justify-center text-xs font-bold text-[#7B1E4A]">1</div>}
                                        <Typography fontWeight="700" sx={{ color: '#0F172A', fontSize: '0.95rem' }}>{t('reviewerRegistration.step1Title')}</Typography>
                                    </div>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <ReviewerIntro completed={steps.whoIsReviewer} onComplete={async () => {
                                        if (await markStepCompleted("whoIsReviewer")) setExpanded("panel2");
                                    }} />
                                </AccordionDetails>
                            </Accordion>

                            {/* Step 2: Qualifications */}
                            <Accordion
                                expanded={expanded === "panel2"}
                                onChange={handleAccordionChange("panel2", isStep2Unlocked)}
                                disabled={!isStep2Unlocked}
                                className="!shadow-none before:hidden"
                                sx={accordionSx}
                            >
                                <AccordionSummary expandIcon={!isStep2Unlocked ? <Lock fontSize="small" sx={{ color: '#94A3B8' }} /> : <ExpandMore sx={{ color: '#64748B' }} />}>
                                    <div className="flex items-center gap-3">
                                        {steps.qualifications ? <CheckCircle className="text-emerald-600" /> : <div className="w-6 h-6 rounded-[4px] border border-[#F3D6E4] bg-[#FDF2F7] flex items-center justify-center text-xs font-bold text-[#7B1E4A]">2</div>}
                                        <Typography fontWeight="700" sx={{ color: !isStep2Unlocked ? '#94A3B8' : '#0F172A', fontSize: '0.95rem' }}>{t('reviewerRegistration.step2Title')}</Typography>
                                    </div>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <ReviewerQualifications completed={steps.qualifications} onComplete={async () => {
                                        if (await markStepCompleted("qualifications")) setExpanded("panel3");
                                    }} />
                                </AccordionDetails>
                            </Accordion>

                            {/* Step 3: Conditions */}
                            <Accordion
                                expanded={expanded === "panel3"}
                                onChange={handleAccordionChange("panel3", isStep3Unlocked)}
                                disabled={!isStep3Unlocked}
                                className="!shadow-none before:hidden"
                                sx={accordionSx}
                            >
                                <AccordionSummary expandIcon={!isStep3Unlocked ? <Lock fontSize="small" sx={{ color: '#94A3B8' }} /> : <ExpandMore sx={{ color: '#64748B' }} />}>
                                    <div className="flex items-center gap-3">
                                        {steps.conditions ? <CheckCircle className="text-emerald-600" /> : <div className="w-6 h-6 rounded-[4px] border border-[#F3D6E4] bg-[#FDF2F7] flex items-center justify-center text-xs font-bold text-[#7B1E4A]">3</div>}
                                        <Typography fontWeight="700" sx={{ color: !isStep3Unlocked ? '#94A3B8' : '#0F172A', fontSize: '0.95rem' }}>{t('reviewerRegistration.step3Title')}</Typography>
                                    </div>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <ReviewerConditions completed={steps.conditions} onComplete={async () => {
                                        if (await markStepCompleted("conditions")) setExpanded("panel4");
                                    }} />
                                </AccordionDetails>
                            </Accordion>

                            {/* Step 4: Training Video */}
                            <Accordion
                                expanded={expanded === "panel4"}
                                onChange={handleAccordionChange("panel4", isStep4Unlocked)}
                                disabled={!isStep4Unlocked}
                                className="!shadow-none before:hidden"
                                sx={accordionSx}
                            >
                                <AccordionSummary expandIcon={!isStep4Unlocked ? <Lock fontSize="small" sx={{ color: '#94A3B8' }} /> : <ExpandMore sx={{ color: '#64748B' }} />}>
                                    <div className="flex items-center gap-3">
                                        {steps.trainingVideo ? <CheckCircle className="text-emerald-600" /> : <div className="w-6 h-6 rounded-[4px] border border-[#F3D6E4] bg-[#FDF2F7] flex items-center justify-center text-xs font-bold text-[#7B1E4A]">4</div>}
                                        <Typography fontWeight="700" sx={{ color: !isStep4Unlocked ? '#94A3B8' : '#0F172A', fontSize: '0.95rem' }}>{t('reviewerRegistration.step4Title')}</Typography>
                                    </div>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <ReviewerTrainingVideo
                                        completed={steps.trainingVideo}
                                        onComplete={async () => {
                                            if (await markStepCompleted("trainingVideo")) setExpanded("panel5");
                                        }}
                                    />
                                </AccordionDetails>
                            </Accordion>

                            {/* Step 5: MCQ Assessment */}
                            <Accordion
                                expanded={expanded === "panel5"}
                                onChange={handleAccordionChange("panel5", isStep5Unlocked)}
                                disabled={!isStep5Unlocked}
                                className="!shadow-none before:hidden"
                                sx={accordionSx}
                            >
                                <AccordionSummary expandIcon={!isStep5Unlocked ? <Lock fontSize="small" sx={{ color: '#94A3B8' }} /> : <ExpandMore sx={{ color: '#64748B' }} />}>
                                    <div className="flex items-center gap-3">
                                        {steps.mcq ? <CheckCircle className="text-emerald-600" /> : <div className="w-6 h-6 rounded-[4px] border border-[#F3D6E4] bg-[#FDF2F7] flex items-center justify-center text-xs font-bold text-[#7B1E4A]">5</div>}
                                        <Typography fontWeight="700" sx={{ color: !isStep5Unlocked ? '#94A3B8' : '#0F172A', fontSize: '0.95rem' }}>{t('reviewerRegistration.step5Title')}</Typography>
                                    </div>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <ReviewerMCQ
                                        sessionId={sessionId}
                                        onComplete={async (score) => {
                                            if (score >= 8) {
                                                setSteps((prev) => ({ ...prev, mcq: true }));
                                                setExpanded("panel6");
                                            } else {
                                                showAlert("You must score at least 8/10 to proceed. You may try again.", "warning");
                                            }
                                        }}
                                    />
                                </AccordionDetails>
                            </Accordion>

                            {/* Step 6: NDA */}
                            <Accordion
                                expanded={expanded === "panel6"}
                                onChange={handleAccordionChange("panel6", isStep6Unlocked)}
                                disabled={!isStep6Unlocked}
                                className="!shadow-none before:hidden"
                                sx={accordionSx}
                            >
                                <AccordionSummary expandIcon={!isStep6Unlocked ? <Lock fontSize="small" sx={{ color: '#94A3B8' }} /> : <ExpandMore sx={{ color: '#64748B' }} />}>
                                    <div className="flex items-center gap-3">
                                        {steps.nda ? <CheckCircle className="text-emerald-600" /> : <div className="w-6 h-6 rounded-[4px] border border-[#F3D6E4] bg-[#FDF2F7] flex items-center justify-center text-xs font-bold text-[#7B1E4A]">6</div>}
                                        <Typography fontWeight="700" sx={{ color: !isStep6Unlocked ? '#94A3B8' : '#0F172A', fontSize: '0.95rem' }}>{t('reviewerRegistration.step6Title')}</Typography>
                                    </div>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <ReviewerNDA
                                        completed={steps.nda}
                                        onComplete={async () => {
                                            if (await markStepCompleted("nda")) setExpanded("panel7");
                                        }}
                                    />
                                </AccordionDetails>
                            </Accordion>

                            {/* Step 7: Personal Details & CV */}
                            <Accordion
                                expanded={expanded === "panel7"}
                                onChange={handleAccordionChange("panel7", isStep7Unlocked)}
                                disabled={!isStep7Unlocked}
                                className="!shadow-none before:hidden"
                                sx={accordionSx}
                            >
                                <AccordionSummary expandIcon={!isStep7Unlocked ? <Lock fontSize="small" sx={{ color: '#94A3B8' }} /> : <ExpandMore sx={{ color: '#64748B' }} />}>
                                    <div className="flex items-center gap-3">
                                        {(formData && cvFile) ? <CheckCircle className="text-emerald-600" /> : <div className="w-6 h-6 rounded-[4px] border border-[#F3D6E4] bg-[#FDF2F7] flex items-center justify-center text-xs font-bold text-[#7B1E4A]">7</div>}
                                        <Typography fontWeight="700" sx={{ color: !isStep7Unlocked ? '#94A3B8' : '#0F172A', fontSize: '0.95rem' }}>{t('reviewerRegistration.step7Title')}</Typography>
                                    </div>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <div className="mb-4">
                                        <h3 className="font-bold text-base text-[#7B1E4A] mb-4">{t('reviewerRegistration.personalDetails.heading')}</h3>
                                        <ReviewerForm
                                            initialData={formData}
                                            isLoading={isLoading}
                                            onComplete={(data) => {
                                                setFormData(data);
                                                submitFullRegistration(data);
                                            }}
                                            cvUploadComponent={
                                                <div className="mt-8 border-t border-[#E5E7EB] pt-6">
                                                    <h3 className="font-bold text-base text-[#7B1E4A] mb-4">{t('reviewerRegistration.personalDetails.cvHeading')}</h3>
                                                    <ReviewerCVUpload
                                                        file={cvFile}
                                                        onFileChange={(file) => setCvFile(file)}
                                                    />
                                                </div>
                                            }
                                        />
                                    </div>
                                </AccordionDetails>
                            </Accordion>
                            </>
                        )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-center gap-4 shrink-0 pb-8 lg:pb-0">
                        <button
                            type="button"
                            onClick={() => navigate("/register")}
                            className="text-[#475569] hover:text-[#7B1E4A] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                        >
                            &larr; {t('auth.backToRegisterOptions', 'Back to registration options')}
                        </button>
                        <span className="hidden sm:inline text-[#CBD5E1]">|</span>
                        <button
                            type="button"
                            onClick={() => navigate("/login/reviewer")}
                            className="text-[#0F172A] hover:text-[#7B1E4A] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                        >
                            {t('reviewerRegistration.alreadyHaveAccount')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReviewerRegistrationScreen;
