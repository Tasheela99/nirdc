import React, {useState, useEffect} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {TextField, CircularProgress, InputAdornment} from "@mui/material";
import {useAlert} from "../../components/common/AlertContextScreen.tsx";
import authApi from "../../api/AuthApi";
import {ApiResponse} from "../../utils/ApiResponse.ts";
import PublicAuthLayout from "../../components/public/PublicAuthLayout.tsx";
import authVerifyAccountImg from "../../assets/auth/auth-verify-account.jpg";
import {Mail, KeyRound, ShieldCheck, ArrowLeft, RefreshCw} from "lucide-react";
import { useTranslation } from "react-i18next";
import { authInputSx } from "./authStyles.ts";

const VerifyAccountScreen = () => {
    const { t } = useTranslation();
    const {email: emailFromUrl} = useParams<{ email: string }>();
    const [email, setEmail] = useState("");
    const [emailOtp, setEmailOtp] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; emailOtp?: string; general?: string }>({});
    const navigate = useNavigate();
    const {showAlert} = useAlert();

    useEffect(() => {
        if (emailFromUrl) {
            setEmail(decodeURIComponent(emailFromUrl));
        }
    }, [emailFromUrl]);

    const handleVerifyAccount = async () => {
        setErrors({});
        const trimmedEmail = email.trim();
        const trimmedOtp = emailOtp.trim();
        const newErrors: { email?: string; emailOtp?: string } = {};

        if (!trimmedEmail) {
            newErrors.email = t('messages.emailRequired', 'Email is required');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!trimmedOtp) {
            newErrors.emailOtp = t('messages.otpRequired', 'OTP is required');
        } else if (trimmedOtp.length < 4) {
            newErrors.emailOtp = 'Please enter a valid OTP code';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            const response = (await authApi.verifyEmailOtp({
                email: trimmedEmail,
                emailOtp: trimmedOtp,
            })) as ApiResponse;

            if (response.status) {
                showAlert(t('messages.accountVerified'), "success");
                navigate("/login");
            } else {
                const msg = response.message || t('messages.verificationFailed');
                setErrors({ emailOtp: msg });
                showAlert(msg, "error");
            }
        } catch (err: any) {
            const msg = err?.response?.data?.message || t('messages.verificationFailed');
            setErrors({ emailOtp: msg });
            showAlert(msg, "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicAuthLayout
            title={t('auth.verify.title')}
            subtitle={t('auth.verify.subtitle')}
            brandingHeading={t('auth.verify.almostThere')}
            brandingText={t('auth.verify.almostText')}
            heroImage={authVerifyAccountImg}
            badgeText="ACCOUNT VERIFICATION"
        >
            <div className="space-y-4">
                {errors.general && (
                    <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 border-l-[3px] border-l-red-600 text-red-700 text-xs font-medium">
                        {errors.general}
                    </div>
                )}

                {!emailFromUrl && (
                    <TextField
                        label={t('auth.email')}
                        type="email"
                        fullWidth
                        value={email}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            setEmail(e.target.value);
                            if (errors.email || errors.general) {
                                setErrors((prev) => ({ ...prev, email: undefined, general: undefined }));
                            }
                        }}
                        required
                        error={!!errors.email}
                        helperText={errors.email}
                        sx={authInputSx}
                        onKeyDown={(e) => { if (e.key === " ") e.preventDefault(); }}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Mail size={17} className="text-[#94A3B8]" />
                                </InputAdornment>
                            ),
                        }}
                    />
                )}

                <TextField
                    label={t('auth.verify.emailOtp')}
                    type="text"
                    fullWidth
                    value={emailOtp}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setEmailOtp(e.target.value);
                        if (errors.emailOtp || errors.general) {
                            setErrors((prev) => ({ ...prev, emailOtp: undefined, general: undefined }));
                        }
                    }}
                    required
                    error={!!errors.emailOtp}
                    helperText={errors.emailOtp}
                    inputProps={{maxLength: 8}}
                    sx={authInputSx}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <KeyRound size={17} className="text-[#94A3B8]" />
                            </InputAdornment>
                        ),
                    }}
                />

                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => navigate("/resend-otp")}
                        className="text-xs sm:text-sm text-[#7B1E4A] hover:text-[#63173B] hover:underline font-semibold inline-flex items-center gap-1.5 text-right transition-colors cursor-pointer"
                    >
                        <RefreshCw size={13} className="shrink-0" /> <span>{t('auth.verify.didntReceive')}</span>
                    </button>
                </div>

                <button
                    onClick={handleVerifyAccount}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-[#7B1E4A] hover:bg-[#63173B] text-white font-semibold py-3.5 rounded-[4px] transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-sm"
                >
                    {isLoading ? <CircularProgress size={20} color="inherit" /> : <><ShieldCheck size={17} /> {t('auth.verify.verifyButton')}</>}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="w-full flex items-center justify-center gap-2 bg-white hover:bg-[#F8FAFC] border border-[#D1D5DB] hover:border-[#7B1E4A] text-[#0F172A] font-semibold py-3 rounded-[4px] transition-colors text-sm cursor-pointer"
                >
                    <ArrowLeft size={15} /> {t('auth.backToLogin')}
                </button>
            </div>
        </PublicAuthLayout>
    );
};

export default VerifyAccountScreen;
