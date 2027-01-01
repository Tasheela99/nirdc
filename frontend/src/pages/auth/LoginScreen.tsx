import { useState, FormEvent, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    TextField,
    CircularProgress,
    InputAdornment,
    IconButton
} from "@mui/material";
import { useAlert } from "../../components/common/AlertContextScreen.tsx";
import authApi from "../../api/AuthApi";
import UserContext from "../../store/UserContext.tsx";
import authLoginUserImg from "../../assets/auth/auth-login-user.jpg";
import authLoginReviewerImg from "../../assets/auth/auth-login-reviewer.jpg";
import PublicAuthLayout from "../../components/public/PublicAuthLayout.tsx";
import { Mail, Eye, EyeOff, LogIn, UserPlus, ShieldCheck, ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { authInputSx } from "./authStyles.ts";
import { REVIEWER_FEATURES_ENABLED } from "../../constants/AppConstants.tsx";

interface ErrorMessages {
    [key: string]: string;
}

interface LoginScreenProps {
    roleMode?: "user" | "reviewer";
}

const LoginScreen = ({ roleMode = "user" }: LoginScreenProps) => {
    const isReviewerMode = roleMode === "reviewer";
    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
    const navigate = useNavigate();
    const location = useLocation();
    const { showAlert } = useAlert();
    const { updateUserInfo } = useContext(UserContext);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrors({});

        // Client validation
        const newErrors: { email?: string; password?: string } = {};
        if (!email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            newErrors.email = "Please enter a valid email address";
        }
        if (!password) {
            newErrors.password = "Password is required";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);

        const errorMessages: ErrorMessages = {
            "INVALID_CREDENTIALS": "Invalid email or password.",
            "REVIEWER_PENDING": "Your reviewer account is pending admin approval.",
            "USER_NOT_FOUND": "User not found. Please register first.",
            "INCORRECT_PASSWORD": "Incorrect password. Please try again.",
            "NOT_VERIFIED": "Please verify your email address before signing in.",
            "USER_DEACTIVATED": "Your account has been deactivated. Please contact support.",
            "AUTH_RATE_LIMITED": "Too many login attempts. Please try again after 15 minutes.",
            "Network Error": "Network error occurred. Please check your connection.",
            "default": "An unexpected error occurred. Please try again."
        };

        try {
            const response = await authApi.signIn({ email: email.trim(), password }) as any;

            if (response?.status && response.user) {
                const userData = {
                    email: response.user.email,
                    role: response.user.role,
                    id: response.user.id,
                    userName: response.user.userName,
                };

                updateUserInfo(userData);

                // Check if user must change password (first login for directors)
                if (response.mustChangePassword) {
                    navigate("/force-change-password", { replace: true });
                    showAlert(t('messages.changeTempPassword'), "warning");
                    return;
                }

                if (userData.role === "ADMIN" || userData.role === "SUPER_ADMIN") {
                    navigate(location.state?.redirectTo || "/dashboard", { replace: true });
                } else if (userData.role === "REVIEWER") {
                    navigate(REVIEWER_FEATURES_ENABLED ? (location.state?.redirectTo || "/reviewer/proposals") : "/", { replace: true });
                } else if (userData.role === "DIRECTOR") {
                    navigate(location.state?.redirectTo || "/dashboard", { replace: true });
                } else {
                    navigate(location.state?.redirectTo || "/", { replace: true });
                }
                showAlert(t('messages.loginSuccess'), "success");
            } else {
                const label = response?.label;
                const errorMessage = errorMessages[label || "default"] || response?.message || errorMessages["default"];
                if (label === "USER_NOT_FOUND") {
                    setErrors({ email: errorMessage });
                } else if (label === "INCORRECT_PASSWORD") {
                    setErrors({ password: errorMessage });
                } else if (label === "NOT_VERIFIED") {
                    setErrors({ email: errorMessage });
                } else {
                    setErrors({ general: errorMessage });
                }
                showAlert(errorMessage, "error");
            }
        } catch (error: any) {
            let errorMessage = errorMessages["default"];
            let fieldLabel = "";

            if (error.response) {
                const status = error.response.status;
                const errorData = error.response.data;
                fieldLabel = errorData?.label;

                if (status === 429) {
                    errorMessage = errorData?.message || "Too many login attempts. Please try again later.";
                } else if (errorData) {
                    errorMessage = errorMessages[errorData.label] ||
                        errorData.message ||
                        errorMessages["default"];
                }
            } else if (error.request) {
                errorMessage = errorMessages["Network Error"];
            } else {
                errorMessage = error.message || errorMessages["default"];
            }

            if (fieldLabel === "USER_NOT_FOUND") {
                setErrors({ email: errorMessage });
            } else if (fieldLabel === "INCORRECT_PASSWORD") {
                setErrors({ password: errorMessage });
            } else if (fieldLabel === "NOT_VERIFIED") {
                setErrors({ email: errorMessage });
            } else {
                setErrors({ general: errorMessage });
            }

            showAlert(errorMessage, "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PublicAuthLayout
            title={isReviewerMode ? t('auth.reviewerSignIn', 'Reviewer Sign In') : t('auth.userSignIn', 'User Sign In')}
            subtitle={
                isReviewerMode
                    ? t('auth.reviewerEnterCredentials', 'Sign in with your reviewer credentials to evaluate assigned proposals.')
                    : t('auth.enterCredentials')
            }
            brandingHeading={isReviewerMode ? t('auth.reviewerWelcomeBack', 'Expert Reviewer Portal') : t('auth.welcomeBack')}
            brandingText={t('auth.welcomeSubtext')}
            heroImage={isReviewerMode ? authLoginReviewerImg : authLoginUserImg}
            badgeText={isReviewerMode ? "REVIEWER PORTAL" : "APPLICANT PORTAL"}
        >
            <form noValidate onSubmit={handleSubmit} className="space-y-4">
                {REVIEWER_FEATURES_ENABLED && (
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#7B1E4A] transition-colors cursor-pointer"
                    >
                        <ArrowLeft size={14} />
                        <span>{t('auth.backToLoginOptions', 'Back to sign in options')}</span>
                    </button>
                )}

                {errors.general && (
                    <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 border-l-[3px] border-l-red-600 text-red-700 text-xs font-medium">
                        {errors.general}
                    </div>
                )}

                <div>
                    <TextField
                        label={t('auth.email')}
                        type="email"
                        fullWidth
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email || errors.general) {
                                setErrors((prev) => ({ ...prev, email: undefined, general: undefined }));
                            }
                        }}
                        onBlur={() => {
                            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                                setErrors((prev) => ({ ...prev, email: "Please enter a valid email address" }));
                            }
                        }}
                        required
                        error={!!errors.email}
                        helperText={errors.email}
                        sx={authInputSx}
                        onKeyDown={(e) => {
                            if (e.key === " ") e.preventDefault();
                        }}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Mail size={17} className="text-[#94A3B8]" />
                                </InputAdornment>
                            ),
                        }}
                    />
                </div>

                <div>
                    <TextField
                        label={t('auth.password')}
                        fullWidth
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password || errors.general) {
                                setErrors((prev) => ({ ...prev, password: undefined, general: undefined }));
                            }
                        }}
                        required
                        type={showPassword ? "text" : "password"}
                        error={!!errors.password}
                        helperText={errors.password}
                        sx={authInputSx}
                        onKeyDown={(e) => {
                            if (e.key === " ") e.preventDefault();
                        }}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        edge="end"
                                        size="small"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword
                                            ? <Eye size={17} className="text-[#7B1E4A]" />
                                            : <EyeOff size={17} className="text-[#94A3B8]" />
                                        }
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                        autoComplete="current-password"
                    />
                </div>

                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => navigate("/forgotten-password")}
                        className="text-xs sm:text-sm text-[#7B1E4A] hover:text-[#63173B] hover:underline font-semibold transition-colors cursor-pointer"
                    >
                        {t('auth.forgotPassword')}
                    </button>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-[#7B1E4A] hover:bg-[#63173B] text-white font-semibold py-3.5 rounded-[4px] transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-sm"
                >
                    {isLoading ? (
                        <CircularProgress size={20} color="inherit" />
                    ) : (
                        <>
                            <LogIn size={17} />
                            {t('auth.signInButton')}
                        </>
                    )}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3 my-2">
                    <div className="flex-1 h-px bg-[#E5E7EB]" />
                    <span className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">{t('auth.or')}</span>
                    <div className="flex-1 h-px bg-[#E5E7EB]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(isReviewerMode ? "/reviewer-registration" : "/register/user")}
                        className="flex items-center justify-center gap-2 bg-white hover:bg-[#F8FAFC] border border-[#D1D5DB] hover:border-[#7B1E4A] text-[#0F172A] font-semibold px-3 py-2.5 rounded-[4px] transition-colors text-xs min-h-[44px] text-center cursor-pointer"
                    >
                        <UserPlus size={15} className="shrink-0 text-[#7B1E4A]" />
                        <span className="leading-snug break-words">
                            {isReviewerMode ? t('auth.registerAsReviewer', 'Register as Reviewer') : t('auth.createAccount')}
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/security/verify-account")}
                        className="flex items-center justify-center gap-2 bg-white hover:bg-[#F8FAFC] border border-[#D1D5DB] hover:border-[#7B1E4A] text-[#0F172A] font-semibold px-3 py-2.5 rounded-[4px] transition-colors text-xs min-h-[44px] text-center cursor-pointer"
                    >
                        <ShieldCheck size={15} className="shrink-0 text-[#7B1E4A]" />
                        <span className="leading-snug break-words">{t('auth.verifyAccount')}</span>
                    </button>
                </div>
            </form>
        </PublicAuthLayout>
    );
};

export default LoginScreen;
