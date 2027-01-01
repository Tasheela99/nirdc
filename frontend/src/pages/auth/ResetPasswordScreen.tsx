import React, {useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {TextField, CircularProgress, InputAdornment, IconButton} from "@mui/material";
import {useAlert} from "../../components/common/AlertContextScreen.tsx";
import authApi from "../../api/AuthApi";
import {ApiResponse} from "../../utils/ApiResponse.ts";
import PublicAuthLayout from "../../components/public/PublicAuthLayout.tsx";
import authResetPasswordImg from "../../assets/auth/auth-reset-password.jpg";
import {Eye, EyeOff, KeyRound} from "lucide-react";
import { useTranslation } from "react-i18next";
import { authInputSx } from "./authStyles.ts";

const ResetPasswordPage = () => {
    const { t } = useTranslation();
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ newPassword?: string; confirmPassword?: string; general?: string }>({});
    const {token} = useParams<{ token: string }>();
    const navigate = useNavigate();
    const {showAlert} = useAlert();

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});

        if (!token) {
            showAlert(t('messages.invalidToken'), "error");
            setErrors({ general: t('messages.invalidToken') });
            return;
        }

        const newErrors: { newPassword?: string; confirmPassword?: string } = {};
        if (newPassword.length < 8) {
            newErrors.newPassword = t('messages.passwordMinLength', 'Password must be at least 8 characters long');
        }
        if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = t('messages.passwordsDoNotMatch', "Passwords don't match");
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            const response = (await authApi.resetPassword({token, newPassword})) as ApiResponse;
            if (response.status) {
                showAlert(t('messages.passwordResetSuccess'), "success");
                setTimeout(() => navigate("/login"), 3000);
            } else {
                const msg = response.message || t('messages.genericError');
                setErrors({ general: msg });
                showAlert(msg, "error");
            }
        } catch (err: any) {
            const msg = err?.response?.data?.message || t('messages.genericError');
            setErrors({ general: msg });
            showAlert(msg, "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicAuthLayout
            title="Reset Password"
            subtitle="Choose a strong new password for your account"
            brandingHeading="New Password"
            brandingText="Create a secure password with at least 8 characters, including uppercase, lowercase, numbers, and special characters."
            heroImage={authResetPasswordImg}
            badgeText="SECURITY RESET"
        >
            <form noValidate onSubmit={handleResetPassword} className="space-y-5">
                {errors.general && (
                    <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 border-l-[3px] border-l-red-600 text-red-700 text-xs font-medium">
                        {errors.general}
                    </div>
                )}

                <TextField
                    label="New Password"
                    type={showNewPassword ? "text" : "password"}
                    fullWidth
                    value={newPassword}
                    onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (errors.newPassword || errors.general) {
                            setErrors((prev) => ({ ...prev, newPassword: undefined, general: undefined }));
                        }
                    }}
                    required
                    error={!!errors.newPassword}
                    helperText={errors.newPassword}
                    sx={authInputSx}
                    onKeyDown={(e) => { if (e.key === " ") e.preventDefault(); }}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={() => setShowNewPassword(p => !p)}
                                    edge="end"
                                    size="small"
                                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                                >
                                    {showNewPassword ? <Eye size={17} className="text-[#7B1E4A]" /> : <EyeOff size={17} className="text-[#94A3B8]" />}
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />

                <TextField
                    label="Confirm New Password"
                    type={showConfirmPassword ? "text" : "password"}
                    fullWidth
                    value={confirmPassword}
                    onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword || errors.general) {
                            setErrors((prev) => ({ ...prev, confirmPassword: undefined, general: undefined }));
                        }
                    }}
                    required
                    error={!!errors.confirmPassword}
                    helperText={errors.confirmPassword}
                    sx={authInputSx}
                    onKeyDown={(e) => { if (e.key === " ") e.preventDefault(); }}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={() => setShowConfirmPassword(p => !p)}
                                    edge="end"
                                    size="small"
                                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                >
                                    {showConfirmPassword ? <Eye size={17} className="text-[#7B1E4A]" /> : <EyeOff size={17} className="text-[#94A3B8]" />}
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-[#7B1E4A] hover:bg-[#63173B] text-white font-semibold py-3.5 rounded-[4px] transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-sm"
                >
                    {isLoading ? <CircularProgress size={20} color="inherit" /> : <><KeyRound size={17} /> Reset Password</>}
                </button>
            </form>
        </PublicAuthLayout>
    );
};

export default ResetPasswordPage;
