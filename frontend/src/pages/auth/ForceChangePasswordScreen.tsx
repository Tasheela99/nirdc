import { useState, FormEvent, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import { useAlert } from "../../components/common/AlertContextScreen.tsx";
import authApi from "../../api/AuthApi";
import UserContext from "../../store/UserContext.tsx";
import authForcePasswordImg from "../../assets/auth/auth-force-password.jpg";
import PublicAuthLayout from "../../components/public/PublicAuthLayout.tsx";
import { Lock, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { REVIEWER_FEATURES_ENABLED } from "../../constants/AppConstants.tsx";

const ForceChangePasswordScreen = () => {
    const { t } = useTranslation();
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [errors, setErrors] = useState<{ oldPassword?: string; newPassword?: string; confirmNewPassword?: string; general?: string }>({});

    const navigate = useNavigate();
    const { showAlert } = useAlert();
    const { userInfo } = useContext(UserContext);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrors({});

        const newErrors: { oldPassword?: string; newPassword?: string; confirmNewPassword?: string } = {};

        if (!oldPassword) {
            newErrors.oldPassword = "Current password is required";
        }

        if (newPassword.length < 8) {
            newErrors.newPassword = t('messages.passwordMinLength', 'Password must be at least 8 characters long');
        } else if (oldPassword && oldPassword === newPassword) {
            newErrors.newPassword = t('messages.newPasswordSameAsOld', 'New password cannot be the same as the temporary password');
        }

        if (!confirmNewPassword) {
            newErrors.confirmNewPassword = "Please confirm your new password";
        } else if (newPassword !== confirmNewPassword) {
            newErrors.confirmNewPassword = t('messages.passwordsDoNotMatch', 'Passwords do not match');
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            const response = await authApi.changePassword({
                oldPassword,
                newPassword,
                confirmNewPassword,
            }) as any;

            if (response?.status) {
                showAlert(t('messages.passwordChangeSuccess', 'Password changed successfully! Welcome to NIRDC.'), "success");

                const nextRoute =
                    userInfo.role === "ADMIN" || userInfo.role === "SUPER_ADMIN" || userInfo.role === "DIRECTOR"
                        ? "/dashboard"
                        : REVIEWER_FEATURES_ENABLED && userInfo.role === "REVIEWER"
                        ? "/reviewer/proposals"
                        : "/";

                setTimeout(() => {
                    navigate(nextRoute, { replace: true });
                }, 1000);
            } else {
                const msg = response?.message || t('messages.passwordChangeFailed');
                if (response?.label === "INCORRECT_OLD_PASSWORD" || msg.toLowerCase().includes("current") || msg.toLowerCase().includes("temporary") || msg.toLowerCase().includes("old")) {
                    setErrors({ oldPassword: msg });
                } else {
                    setErrors({ general: msg });
                }
                showAlert(msg, "error");
            }
        } catch (error: any) {
            const msg = error?.response?.data?.message || t('messages.passwordChangeFailed');
            if (msg.toLowerCase().includes("current") || msg.toLowerCase().includes("temporary") || msg.toLowerCase().includes("old")) {
                setErrors({ oldPassword: msg });
            } else {
                setErrors({ general: msg });
            }
            showAlert(msg, "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicAuthLayout
            title="Change Your Password"
            subtitle="You must change your temporary password before continuing"
            brandingHeading="Secure Your Access"
            brandingText="Welcome to the NIRDC portal. Set a strong password to ensure the security of your account and proposals."
            heroImage={authForcePasswordImg}
            badgeText="SECURITY VERIFICATION"
        >
            <form noValidate onSubmit={handleSubmit} className="space-y-5">
                {errors.general && (
                    <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 border-l-[3px] border-l-red-600 text-red-700 text-xs font-medium">
                        {errors.general}
                    </div>
                )}

                {/* Current/Temp Password */}
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-1.5">
                        Current (Temporary) Password
                    </label>
                    <div className="relative">
                        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                        <input
                            type={showOld ? "text" : "password"}
                            value={oldPassword}
                            onChange={(e) => {
                                setOldPassword(e.target.value);
                                if (errors.oldPassword || errors.general) {
                                    setErrors((prev) => ({ ...prev, oldPassword: undefined, general: undefined }));
                                }
                            }}
                            required
                            className={`w-full pl-10 pr-10 py-3 bg-white border rounded-[4px] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none transition-colors ${
                                errors.oldPassword
                                    ? 'border-[#DC2626] ring-1 ring-[#DC2626] bg-red-50/20'
                                    : 'border-[#D1D5DB] hover:border-[#94A3B8] focus:border-[#7B1E4A] focus:ring-1 focus:ring-[#7B1E4A]'
                            }`}
                            placeholder="Enter your temporary password"
                        />
                        <button
                            type="button"
                            onClick={() => setShowOld(!showOld)}
                            aria-label={showOld ? "Hide current password" : "Show current password"}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] cursor-pointer"
                        >
                            {showOld ? <EyeOff size={16} className="text-[#7B1E4A]" /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.oldPassword && (
                        <p className="text-[0.775rem] text-[#DC2626] font-medium mt-1.5 ml-0.5">{errors.oldPassword}</p>
                    )}
                </div>

                {/* New Password */}
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-1.5">
                        New Password
                    </label>
                    <div className="relative">
                        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                        <input
                            type={showNew ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => {
                                setNewPassword(e.target.value);
                                if (errors.newPassword || errors.general) {
                                    setErrors((prev) => ({ ...prev, newPassword: undefined, general: undefined }));
                                }
                            }}
                            required
                            className={`w-full pl-10 pr-10 py-3 bg-white border rounded-[4px] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none transition-colors ${
                                errors.newPassword
                                    ? 'border-[#DC2626] ring-1 ring-[#DC2626] bg-red-50/20'
                                    : 'border-[#D1D5DB] hover:border-[#94A3B8] focus:border-[#7B1E4A] focus:ring-1 focus:ring-[#7B1E4A]'
                            }`}
                            placeholder="Create a new password (min 8 chars)"
                        />
                        <button
                            type="button"
                            onClick={() => setShowNew(!showNew)}
                            aria-label={showNew ? "Hide new password" : "Show new password"}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] cursor-pointer"
                        >
                            {showNew ? <EyeOff size={16} className="text-[#7B1E4A]" /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.newPassword && (
                        <p className="text-[0.775rem] text-[#DC2626] font-medium mt-1.5 ml-0.5">{errors.newPassword}</p>
                    )}
                </div>

                {/* Confirm New Password */}
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-1.5">
                        Confirm New Password
                    </label>
                    <div className="relative">
                        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                        <input
                            type={showConfirm ? "text" : "password"}
                            value={confirmNewPassword}
                            onChange={(e) => {
                                setConfirmNewPassword(e.target.value);
                                if (errors.confirmNewPassword || errors.general) {
                                    setErrors((prev) => ({ ...prev, confirmNewPassword: undefined, general: undefined }));
                                }
                            }}
                            required
                            className={`w-full pl-10 pr-10 py-3 bg-white border rounded-[4px] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none transition-colors ${
                                errors.confirmNewPassword
                                    ? 'border-[#DC2626] ring-1 ring-[#DC2626] bg-red-50/20'
                                    : 'border-[#D1D5DB] hover:border-[#94A3B8] focus:border-[#7B1E4A] focus:ring-1 focus:ring-[#7B1E4A]'
                            }`}
                            placeholder="Confirm your new password"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirm(!showConfirm)}
                            aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] cursor-pointer"
                        >
                            {showConfirm ? <EyeOff size={16} className="text-[#7B1E4A]" /> : <Eye size={16} />}
                        </button>
                    </div>
                    {errors.confirmNewPassword && (
                        <p className="text-[0.775rem] text-[#DC2626] font-medium mt-1.5 ml-0.5">{errors.confirmNewPassword}</p>
                    )}
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 rounded-[4px] text-white font-semibold text-sm transition-colors duration-150 flex items-center justify-center gap-2 disabled:opacity-60 bg-[#7B1E4A] hover:bg-[#63173B] cursor-pointer"
                >
                    {isLoading ? (
                        <CircularProgress size={20} sx={{ color: 'white' }} />
                    ) : (
                        <>
                            <ShieldCheck size={17} />
                            Change Password & Continue
                        </>
                    )}
                </button>
            </form>
        </PublicAuthLayout>
    );
};

export default ForceChangePasswordScreen;
