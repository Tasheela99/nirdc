import React, {useState, useEffect} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {TextField, CircularProgress, InputAdornment} from "@mui/material";
import {useAlert} from "../../components/common/AlertContextScreen.tsx";
import authApi from "../../api/AuthApi";
import {ApiResponse} from "../../utils/ApiResponse.ts";
import PublicAuthLayout from "../../components/public/PublicAuthLayout.tsx";
import authVerifyOtpImg from "../../assets/auth/auth-verify-otp.jpg";
import {Mail, Smartphone, ArrowLeft, RefreshCw} from "lucide-react";
import { useTranslation } from "react-i18next";
import { authInputSx } from "./authStyles.ts";

const VerifyMobilePage = () => {
    const { t } = useTranslation();
    const {email: urlEmail} = useParams<{ email: string }>();
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; otp?: string; general?: string }>({});
    const navigate = useNavigate();
    const {showAlert} = useAlert();

    useEffect(() => {
        if (urlEmail) {
            setEmail(decodeURIComponent(urlEmail));
        }
    }, [urlEmail]);

    const handleVerifyOtp = async () => {
        setErrors({});
        const trimmedEmail = email.trim();
        const trimmedOtp = otp.trim();
        const newErrors: { email?: string; otp?: string } = {};

        if (!trimmedEmail) {
            newErrors.email = t('messages.emailRequired', 'Email is required');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!trimmedOtp) {
            newErrors.otp = t('messages.otpRequired', 'OTP is required');
        } else if (trimmedOtp.length < 4) {
            newErrors.otp = 'Please enter a valid mobile OTP code';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            const response = (await authApi.verifyPhoneOtp({
                email: trimmedEmail,
                mobileOtp: trimmedOtp,
            })) as ApiResponse;

            if (response.status) {
                showAlert(t('messages.mobileVerifiedSuccess'), "success");
                navigate("/login");
            } else {
                const msg = response.message || t('messages.verificationFailed');
                setErrors({ otp: msg });
                showAlert(msg, "error");
            }
        } catch (err: any) {
            const msg = err?.response?.data?.message || t('messages.verificationFailed');
            setErrors({ otp: msg });
            showAlert(msg, "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicAuthLayout
            title="Verify Mobile"
            subtitle={urlEmail ? "Enter the OTP sent to your mobile" : "Enter your email and the OTP sent to your mobile"}
            brandingHeading="Mobile Verification"
            brandingText="Enter the verification code sent to your registered mobile number to complete the process."
            heroImage={authVerifyOtpImg}
            badgeText="MOBILE OTP"
        >
            <div className="space-y-4">
                {errors.general && (
                    <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 border-l-[3px] border-l-red-600 text-red-700 text-xs font-medium">
                        {errors.general}
                    </div>
                )}

                {!urlEmail && (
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
                    label="Mobile OTP"
                    type="text"
                    fullWidth
                    value={otp}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setOtp(e.target.value);
                        if (errors.otp || errors.general) {
                            setErrors((prev) => ({ ...prev, otp: undefined, general: undefined }));
                        }
                    }}
                    required
                    error={!!errors.otp}
                    helperText={errors.otp}
                    inputProps={{maxLength: 6}}
                    sx={authInputSx}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <Smartphone size={17} className="text-[#94A3B8]" />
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
                    onClick={handleVerifyOtp}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-[#7B1E4A] hover:bg-[#63173B] text-white font-semibold py-3.5 rounded-[4px] transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-sm"
                >
                    {isLoading ? <CircularProgress size={20} color="inherit" /> : <><Smartphone size={17} /> Verify Mobile</>}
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

export default VerifyMobilePage;
