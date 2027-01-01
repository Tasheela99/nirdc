import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { countries } from "countries-list";
import { z } from "zod";
import authRegisterUserImg from "../../assets/auth/auth-register-user.jpg";
import PublicAuthLayout from "../../components/public/PublicAuthLayout.tsx";
import authApi from "../../api/AuthApi";
import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import "react-phone-number-input/style.css";
import {
    Autocomplete,
    CircularProgress,
    FormControl,
    IconButton,
    InputAdornment,
    TextField,
} from "@mui/material";
import { useAlert } from "../../components/common/AlertContextScreen.tsx";
import { User, Briefcase, Building2, Mail, Eye, EyeOff, Globe, Phone, ArrowRight, ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { authAutocompleteSlotProps, authInputSx } from "./authStyles.ts";
import { REVIEWER_FEATURES_ENABLED } from "../../constants/AppConstants.tsx";

const SignUpSchema = z.object({
    firstName: z.string().min(2, { message: 'First name must be at least 2 characters' }),
    lastName: z.string().min(2, { message: 'Last name must be at least 2 characters' }),
    designation: z.string().min(1, { message: 'Designation is required' }),
    institution: z.string().min(1, { message: 'Institution is required' }),
    mobile: z.string().min(10, { message: 'Invalid mobile number' }),
    email: z.string().email({ message: 'Invalid email address' }),
    country: z.string().min(1, { message: 'Country is required' }),
    password: z.string()
        .min(8, { message: 'Password must be at least 8 characters' })
        .regex(/[A-Z]/, { message: 'Password must contain an uppercase letter' })
        .regex(/[a-z]/, { message: 'Password must contain a lowercase letter' })
        .regex(/[0-9]/, { message: 'Password must contain a number' })
        .regex(/[@$!%*?&]/, { message: 'Password must contain at least one special character (@, $, !, %, *, ?, &)' }),
    confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
});

interface OptionType {
    value: string;
    label: string;
    phoneCode: string;
}

const countryOptions: OptionType[] = Object.entries(countries)
    .map(([, country]) => ({
        value: country.name,
        label: country.name,
        phoneCode: Array.isArray(country.phone) ? `+${country.phone[0]}` : `+${country.phone}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

const SignUpPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { showAlert } = useAlert();
    const [formData, setFormData] = useState<any>({
        firstName: "",
        lastName: "",
        designation: "",
        institution: "",
        mobile: "",
        email: "",
        country: "",
        password: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState<{
        firstName?: string;
        lastName?: string;
        designation?: string;
        institution?: string;
        mobile?: string;
        email?: string;
        country?: string;
        password?: string;
        confirmPassword?: string;
    }>({});
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const validateForm = () => {
        try {
            SignUpSchema.parse(formData);
            setErrors({});
            return true;
        } catch (validationError) {
            if (validationError instanceof z.ZodError) {
                const errorMap = validationError.flatten().fieldErrors;
                const formattedErrors: Record<string, string> = {};
                Object.entries(errorMap).forEach(([key, messages]) => {
                    formattedErrors[key] = Array.isArray(messages) ? messages[0] || '' : '';
                });
                setErrors(formattedErrors);
                const alertMessage = Object.values(errorMap)
                    .flat()
                    .filter((msg) => msg)
                    .join(", ");
                showAlert(`${alertMessage}`, "error");
            }
            return false;
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            const response = await authApi.signUp(formData) as any;
            if (response.status) {
                showAlert(t('messages.registrationSuccess', 'Registration successful!'), "success");
                navigate(`/security/verify-account/${formData.email}`);
            } else {
                if (response.label === "USER_EMAIL_EXISTS") {
                    setErrors((prev) => ({ ...prev, email: t('messages.emailAlreadyRegistered') }));
                    showAlert(t('messages.emailAlreadyRegistered'), "error");
                }
                if (response.label === "USER_PHONE_EXISTS") {
                    setErrors((prev) => ({ ...prev, mobile: t('messages.phoneAlreadyRegistered') }));
                    showAlert(t('messages.phoneAlreadyRegistered'), "error");
                } else {
                    showAlert(response.message || t('messages.registrationFailed'), "error");
                }
            }
        } catch (error: any) {
            if (error.response) {
                const status = error.response.status;
                const errorData = error.response.data;

                if (status === 429) {
                    showAlert(errorData?.message || t('messages.tooManyAttempts'), "error");
                } else if (errorData) {
                    if (errorData.label === "USER_EMAIL_EXISTS") {
                        setErrors((prev) => ({ ...prev, email: t('messages.emailAlreadyRegistered') }));
                        showAlert(t('messages.emailAlreadyRegistered'), "error");
                    } else if (errorData.label === "USER_PHONE_EXISTS") {
                        setErrors((prev) => ({ ...prev, mobile: t('messages.phoneAlreadyRegistered') }));
                        showAlert(t('messages.phoneAlreadyRegistered'), "error");
                    } else if (errorData.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
                        showAlert(errorData.errors[0], "error");
                    } else {
                        showAlert(errorData.message || t('messages.registrationFailed'), "error");
                    }
                }
            } else if (error.request) {
                showAlert(t('messages.networkError'), "error");
            } else {
                showAlert(error.message || t('messages.unexpectedError'), "error");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleCountryChange = (selectedOption: OptionType | null) => {
        if (selectedOption) {
            setFormData((prev: any) => ({
                ...prev,
                country: selectedOption.value,
                mobile: selectedOption.phoneCode,
            }));
            if (errors.country) {
                setErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors.country;
                    return newErrors;
                });
            }
        } else {
            setFormData((prev: any) => ({
                ...prev,
                country: "",
            }));
        }
    };

    const handleMobileChange = (value: string | undefined) => {
        setFormData((prev: any) => ({ ...prev, mobile: value || "" }));
        if (errors.mobile) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors.mobile;
                return newErrors;
            });
        }
    };

    const handleChange = (field: keyof typeof formData, value: string) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
        if (errors[field as keyof typeof errors]) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[field as keyof typeof errors];
                return newErrors;
            });
        }
    };

    return (
        <PublicAuthLayout
            title={t('auth.register.createAccount', 'Create Account')}
            subtitle={t('auth.register.fillDetails', 'Enter your professional details to access the portal.')}
            brandingHeading={t('auth.register.joinNirdc', 'Accelerate Innovation')}
            brandingText={t('auth.register.joinText', 'Join the premier platform connecting Sri Lankan researchers with visionary investors to commercialize high-impact R&D projects.')}
            heroImage={authRegisterUserImg}
            badgeText="JOIN NIRDC"
            maxWidthClass="max-w-xl"
            leftWidthClass="lg:w-[42%]"
            rightWidthClass="lg:w-[58%]"
        >
            <form noValidate onSubmit={handleSubmit} className="space-y-4">
                {REVIEWER_FEATURES_ENABLED && (
                    <button
                        type="button"
                        onClick={() => navigate("/register")}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#7B1E4A] transition-colors cursor-pointer"
                    >
                        <ArrowLeft size={14} />
                        <span>{t('auth.backToRegisterOptions', 'Back to registration options')}</span>
                    </button>
                )}

                {/* Name Group */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField
                        label={t('auth.register.firstName', 'First Name')}
                        fullWidth
                        value={formData.firstName}
                        onChange={(e) => handleChange("firstName", e.target.value)}
                        required
                        error={!!errors.firstName}
                        helperText={errors.firstName}
                        sx={authInputSx}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <User size={16} className="text-[#94A3B8]" />
                                </InputAdornment>
                            ),
                        }}
                    />
                    <TextField
                        label={t('auth.register.lastName', 'Last Name')}
                        fullWidth
                        value={formData.lastName}
                        onChange={(e) => handleChange("lastName", e.target.value)}
                        required
                        error={!!errors.lastName}
                        helperText={errors.lastName}
                        sx={authInputSx}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <User size={16} className="text-[#94A3B8]" />
                                </InputAdornment>
                            ),
                        }}
                    />
                </div>

                {/* Profession Group */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField
                        label={t('auth.register.designation', 'Designation')}
                        fullWidth
                        value={formData.designation}
                        onChange={(e) => handleChange("designation", e.target.value)}
                        required
                        error={!!errors.designation}
                        helperText={errors.designation}
                        sx={authInputSx}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Briefcase size={16} className="text-[#94A3B8]" />
                                </InputAdornment>
                            ),
                        }}
                    />
                    <TextField
                        label={t('auth.register.institution', 'Institution')}
                        fullWidth
                        value={formData.institution}
                        onChange={(e) => handleChange("institution", e.target.value)}
                        required
                        error={!!errors.institution}
                        helperText={errors.institution}
                        sx={authInputSx}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Building2 size={16} className="text-[#94A3B8]" />
                                </InputAdornment>
                            ),
                        }}
                    />
                </div>

                {/* Location & Contact Group */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="min-w-0">
                        <Autocomplete
                            options={countryOptions}
                            value={countryOptions.find((option) => option.value === formData.country) || null}
                            onChange={(_, newValue) => handleCountryChange(newValue)}
                            getOptionLabel={(option) => option.label}
                            isOptionEqualToValue={(option, value) => option.value === value.value}
                            slotProps={authAutocompleteSlotProps}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label={t('auth.register.selectCountry', 'Select Country')}
                                    required
                                    error={!!errors.country}
                                    helperText={errors.country}
                                    sx={authInputSx}
                                    InputProps={{
                                        ...params.InputProps,
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ mr: 0.5, ml: 0.5 }}>
                                                <Globe size={16} className="text-[#94A3B8]" />
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            )}
                        />
                    </div>

                    <div className="min-w-0">
                        <div className={`border rounded-[4px] px-3 h-[56px] flex items-center transition-all bg-white dark:bg-[#0F172A] overflow-hidden ${errors.mobile ? 'border-[#DC2626] dark:border-[#F87171]' : 'border-[#D1D5DB] dark:border-[#475569] hover:border-[#94A3B8]'} focus-within:border-[#7B1E4A] dark:focus-within:border-[#E082B2] focus-within:ring-1 focus-within:ring-[#7B1E4A] dark:focus-within:ring-[#E082B2]`}>
                            <FormControl fullWidth sx={{
                                '& .PhoneInput': { width: '100%', display: 'flex', alignItems: 'center' },
                                '& .PhoneInputInput': { border: 'none !important', outline: 'none !important', fontSize: '0.925rem', width: '100%', background: 'transparent !important', color: '#0F172A', '.dark &': { color: '#F8FAFC' } },
                                '& .PhoneInputInput::placeholder': { color: '#64748B', '.dark &': { color: '#94A3B8' } },
                                '& .PhoneInputInput:focus, & .PhoneInputInput:focus-visible': { outline: 'none !important', border: 'none !important', boxShadow: 'none !important' },
                                '& .PhoneInputCountrySelectArrow': { color: '#64748B', '.dark &': { color: '#CBD5E1' } },
                            }}>
                                <div className="flex items-center w-full">
                                    <PhoneInput
                                        international
                                        flags={flags}
                                        value={formData.mobile}
                                        onChange={handleMobileChange}
                                        className="PhoneInput PhoneInputInput outline-none border-none focus:outline-none focus:ring-0"
                                        defaultCountry="LK"
                                        placeholder={t('auth.register.mobilePlaceholder', 'Mobile Number *')}
                                        autoComplete="tel"
                                    />
                                    <Phone size={17} className="text-[#94A3B8] shrink-0 ml-2" />
                                </div>
                            </FormControl>
                        </div>
                        {errors.mobile ? (
                            <p className="text-[0.75rem] text-[#DC2626] mt-1 ml-1">{errors.mobile}</p>
                        ) : (
                            <p className="text-[0.72rem] text-[#64748B] mt-1 ml-1">
                                {t('auth.register.mobileHelper', 'Used for account verification and project updates.')}
                            </p>
                        )}
                    </div>
                </div>

                {/* Email */}
                <TextField
                    label={t('auth.register.emailAddress', 'Email Address')}
                    type="email"
                    fullWidth
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    onBlur={() => {
                        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
                            setErrors((prev) => ({ ...prev, email: t('auth.invalidEmail', 'Please enter a valid email address') }));
                        }
                    }}
                    onKeyDown={(e) => { if (e.key === " ") e.preventDefault(); }}
                    required
                    error={!!errors.email}
                    helperText={errors.email}
                    sx={authInputSx}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <Mail size={16} className="text-[#94A3B8]" />
                            </InputAdornment>
                        ),
                    }}
                />

                {/* Password Group */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField
                        label={t('auth.password', 'Password')}
                        type={showPassword ? "text" : "password"}
                        fullWidth
                        value={formData.password}
                        onChange={(e) => handleChange("password", e.target.value)}
                        onKeyDown={(e) => { if (e.key === " ") e.preventDefault(); }}
                        required
                        error={!!errors.password}
                        helperText={errors.password}
                        sx={authInputSx}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        edge="end"
                                        size="small"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <Eye size={16} className="text-[#7B1E4A]" /> : <EyeOff size={16} className="text-[#94A3B8]" />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                    <TextField
                        label={t('auth.register.confirmPassword', 'Confirm Password')}
                        type={showConfirmPassword ? "text" : "password"}
                        fullWidth
                        value={formData.confirmPassword}
                        onChange={(e) => handleChange("confirmPassword", e.target.value)}
                        onKeyDown={(e) => { if (e.key === " ") e.preventDefault(); }}
                        required
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword}
                        sx={authInputSx}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                                        edge="end"
                                        size="small"
                                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                    >
                                        {showConfirmPassword ? <Eye size={16} className="text-[#7B1E4A]" /> : <EyeOff size={16} className="text-[#94A3B8]" />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                </div>

                {/* Action Buttons */}
                <div className="pt-3 space-y-3">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="group w-full flex items-center justify-center gap-2 bg-[#7B1E4A] hover:bg-[#63173B] text-white font-semibold py-3.5 rounded-[4px] transition-colors duration-150 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer text-sm"
                    >
                        {isLoading ? (
                            <CircularProgress size={20} color="inherit" />
                        ) : (
                            <>
                                <span>{t('auth.register.createAccount', 'Create Account')}</span>
                                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/login/user")}
                        className="w-full flex items-center justify-center gap-1.5 text-[#475569] hover:text-[#7B1E4A] font-semibold py-2 rounded-[4px] transition-colors text-xs sm:text-sm cursor-pointer"
                    >
                        <ArrowLeft size={14} />
                        {t('auth.backToLogin', 'Already have an account? Sign in')}
                    </button>
                </div>
            </form>
        </PublicAuthLayout>
    );
};

export default SignUpPage;
