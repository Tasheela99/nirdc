import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import {TextField, CircularProgress, InputAdornment} from "@mui/material";
import {useAlert} from "../../components/common/AlertContextScreen.tsx";
import authApi from "../../api/AuthApi";
import {ApiResponse} from "../../utils/ApiResponse.ts";
import PublicAuthLayout from "../../components/public/PublicAuthLayout.tsx";
import authForgotPasswordImg from "../../assets/auth/auth-forgot-password.jpg";
import {Mail, Send, ArrowLeft} from "lucide-react";
import { useTranslation } from "react-i18next";
import { authInputSx } from "./authStyles.ts";

const ForgottenPasswordPage = () => {
    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const {showAlert} = useAlert();

    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setEmailError("");

        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            setEmailError("Email address is required");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            setEmailError("Please enter a valid email address");
            return;
        }

        setIsLoading(true);
        try {
            const response = (await authApi.forgotPassword(trimmedEmail)) as ApiResponse;
            if (response.status) {
                showAlert(t('messages.resetEmailSent', 'Password reset email sent! Please check your inbox.'), "success");
            } else {
                const msg = response.message || t('messages.genericError');
                setEmailError(msg);
                showAlert(msg, "error");
            }
        } catch (err: any) {
            const msg = err?.response?.data?.message || t('messages.networkError');
            setEmailError(msg);
            showAlert(msg, "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicAuthLayout
            title="Forgot Password"
            subtitle="Enter your email address to receive a password reset link"
            brandingHeading="Password Recovery"
            brandingText="We'll send a secure link to your email to reset your password."
            heroImage={authForgotPasswordImg}
            badgeText="ACCOUNT RECOVERY"
        >
            <form noValidate onSubmit={handleForgotPassword} className="space-y-5">
                <TextField
                    label={t('auth.email')}
                    type="email"
                    fullWidth
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError("");
                    }}
                    onBlur={() => {
                        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                            setEmailError("Please enter a valid email address");
                        }
                    }}
                    required
                    error={!!emailError}
                    helperText={emailError}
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

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-[#7B1E4A] hover:bg-[#63173B] text-white font-semibold py-3.5 rounded-[4px] transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-sm"
                >
                    {isLoading ? <CircularProgress size={20} color="inherit" /> : <><Send size={17} /> Send Reset Link</>}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="w-full flex items-center justify-center gap-2 bg-white hover:bg-[#F8FAFC] border border-[#D1D5DB] hover:border-[#7B1E4A] text-[#0F172A] font-semibold py-3 rounded-[4px] transition-colors text-sm cursor-pointer"
                >
                    <ArrowLeft size={15} /> {t('auth.backToLogin')}
                </button>
            </form>
        </PublicAuthLayout>
    );
};

export default ForgottenPasswordPage;
