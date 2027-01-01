import React, { useState } from "react";
import { Autocomplete, TextField, InputAdornment, FormControl, IconButton, CircularProgress, Checkbox, FormControlLabel, FormGroup } from "@mui/material";
import { User, Briefcase, Building2, Mail, Eye, EyeOff, Globe } from "lucide-react";
import { countries } from "countries-list";
import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import "react-phone-number-input/style.css";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { authAutocompleteSlotProps, authInputSx } from "../authStyles.ts";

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
    confirmPassword: z.string(),
    areasOfExpertise: z.array(z.string()).min(1, { message: 'Please select at least one predefined area of expertise' }),
    customExpertise: z.string().optional()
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
        phoneCode: Array.isArray(country.phone) ? `+${country.phone[0]}` : (country.phone ? `+${country.phone}` : '+94')
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

const PREDEFINED_EXPERTISE = [
    "Agriculture, Livestock and Fisheries",
    "Food and Nutrition",
    "Health and Well-being",
    "Energy and Transportation",
    "Materials and Minerals",
    "Information and Communication Technology (ICT)",
    "Environmental Science and Management",
    "Water and Sanitation",
    "Electronics and Robotics",
    "Social Sciences and Humanities"
];

interface Props {
    initialData?: any;
    isLoading: boolean;
    onComplete: (data: any) => void;
    cvUploadComponent?: React.ReactNode;
}

const ReviewerForm: React.FC<Props> = ({ initialData, isLoading, onComplete, cvUploadComponent }) => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        firstName: initialData?.firstName || "",
        lastName: initialData?.lastName || "",
        designation: initialData?.designation || "",
        institution: initialData?.institution || "",
        mobile: initialData?.mobile || "",
        email: initialData?.email || "",
        country: initialData?.country || "Sri Lanka",
        password: initialData?.password || "",
        confirmPassword: initialData?.confirmPassword || "",
        areasOfExpertise: initialData?.areasOfExpertise || [] as string[],
        customExpertise: initialData?.customExpertise || "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => {
                const updated = { ...prev };
                delete updated[field];
                return updated;
            });
        }
    };

    const handleExpertiseChange = (expertise: string) => {
        setFormData(prev => {
            const current = [...prev.areasOfExpertise];
            const index = current.indexOf(expertise);
            if (index > -1) {
                current.splice(index, 1);
            } else {
                current.push(expertise);
            }
            return { ...prev, areasOfExpertise: current };
        });
        if (errors.areasOfExpertise) {
            setErrors(prev => {
                const updated = { ...prev };
                delete updated.areasOfExpertise;
                return updated;
            });
        }
    };

    const handleCountryChange = (selectedOption: OptionType | null) => {
        handleChange("country", selectedOption ? selectedOption.value : "");
    };

    const handleMobileChange = (value: string | undefined) => {
        handleChange("mobile", value || "");
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        try {
            SignUpSchema.parse(formData);
            setErrors({});
            onComplete(formData);
        } catch (error) {
            if (error instanceof z.ZodError) {
                const formattedErrors: Record<string, string> = {};
                const errorMap = error.flatten().fieldErrors;
                Object.keys(errorMap).forEach(key => {
                    formattedErrors[key] = errorMap[key as keyof typeof errorMap]?.[0] || '';
                });
                setErrors(formattedErrors);
            }
        }
    };

    return (
        <form noValidate onSubmit={handleSubmit} className="space-y-5 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                    label={t('auth.register.firstName', 'First Name')}
                    fullWidth value={formData.firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
                    error={!!errors.firstName} helperText={errors.firstName}
                    sx={authInputSx}
                    InputProps={{ endAdornment: <InputAdornment position="end"><User size={16} className="text-[#94A3B8]" /></InputAdornment> }}
                />
                <TextField
                    label={t('auth.register.lastName', 'Last Name')}
                    fullWidth value={formData.lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    error={!!errors.lastName} helperText={errors.lastName}
                    sx={authInputSx}
                    InputProps={{ endAdornment: <InputAdornment position="end"><User size={16} className="text-[#94A3B8]" /></InputAdornment> }}
                />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                    label={t('auth.register.designation', 'Designation')}
                    fullWidth value={formData.designation}
                    onChange={(e) => handleChange("designation", e.target.value)}
                    error={!!errors.designation} helperText={errors.designation}
                    sx={authInputSx}
                    InputProps={{ endAdornment: <InputAdornment position="end"><Briefcase size={16} className="text-[#94A3B8]" /></InputAdornment> }}
                />
                <TextField
                    label={t('auth.register.institution', 'Institution')}
                    fullWidth value={formData.institution}
                    onChange={(e) => handleChange("institution", e.target.value)}
                    error={!!errors.institution} helperText={errors.institution}
                    sx={authInputSx}
                    InputProps={{ endAdornment: <InputAdornment position="end"><Building2 size={16} className="text-[#94A3B8]" /></InputAdornment> }}
                />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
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
                <div>
                    <div className={`border rounded-[4px] px-3 h-[56px] flex items-center transition-colors bg-white dark:bg-[#0F172A] ${errors.mobile ? 'border-[#DC2626] dark:border-[#F87171]' : 'border-[#D1D5DB] dark:border-[#475569] hover:border-[#94A3B8]'} focus-within:border-[#7B1E4A] dark:focus-within:border-[#E082B2] focus-within:ring-1 focus-within:ring-[#7B1E4A] dark:focus-within:ring-[#E082B2]`}>
                        <FormControl fullWidth sx={{
                            '& .PhoneInputInput': { border: 'none !important', outline: 'none !important', width: '100%', backgroundColor: 'transparent !important', color: '#0F172A', fontSize: '0.925rem', '.dark &': { color: '#F8FAFC' } },
                            '& .PhoneInputInput::placeholder': { color: '#64748B', '.dark &': { color: '#94A3B8' } },
                            '& .PhoneInputCountrySelectArrow': { color: '#64748B', '.dark &': { color: '#CBD5E1' } },
                        }}>
                            <PhoneInput
                                international
                                flags={flags}
                                value={formData.mobile}
                                onChange={handleMobileChange}
                                defaultCountry="LK"
                                placeholder={t('auth.register.mobilePlaceholder', 'Mobile Number')}
                            />
                        </FormControl>
                    </div>
                    {errors.mobile && <p className="text-[0.75rem] text-[#DC2626] mt-1 ml-1">{errors.mobile}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                <TextField
                    label={t('auth.register.emailAddress', 'Email Address')}
                    type="email" fullWidth value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    error={!!errors.email} helperText={errors.email}
                    sx={authInputSx}
                    InputProps={{ endAdornment: <InputAdornment position="end"><Mail size={16} className="text-[#94A3B8]" /></InputAdornment> }}
                />
            </div>

            {/* Predefined Areas of Expertise */}
            <div className="mt-4">
                <label className="block text-sm font-bold text-[#0F172A] mb-2">
                    {t('auth.register.areasOfExpertise', 'Areas of Expertise')} *
                </label>
                <div className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-[4px] p-4">
                    <FormGroup className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {PREDEFINED_EXPERTISE.map((expertise) => (
                            <FormControlLabel
                                key={expertise}
                                control={
                                    <Checkbox
                                        checked={formData.areasOfExpertise.includes(expertise)}
                                        onChange={() => handleExpertiseChange(expertise)}
                                        sx={{
                                            color: '#94A3B8',
                                            '&.Mui-checked': { color: '#7B1E4A' },
                                        }}
                                    />
                                }
                                label={<span className="text-sm text-[#334155]">{expertise}</span>}
                            />
                        ))}
                    </FormGroup>
                    {errors.areasOfExpertise && <p className="text-[0.75rem] text-[#DC2626] mt-2">{errors.areasOfExpertise}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                <TextField
                    label={t('auth.register.customExpertise', 'Other / Additional Expertise')}
                    fullWidth
                    value={formData.customExpertise}
                    onChange={(e) => handleChange("customExpertise", e.target.value)}
                    helperText={t('auth.register.expertiseHint', 'Separate multiple areas with commas')}
                    placeholder={t('auth.register.expertisePlaceholder', 'e.g. Artificial Intelligence, Data Science')}
                    sx={authInputSx}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                    label={t('auth.register.password', 'Password')}
                    type={showPassword ? "text" : "password"} fullWidth
                    value={formData.password} onChange={(e) => handleChange("password", e.target.value)}
                    error={!!errors.password} helperText={errors.password}
                    sx={authInputSx}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={() => setShowPassword(!showPassword)}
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
                    type={showConfirmPassword ? "text" : "password"} fullWidth
                    value={formData.confirmPassword} onChange={(e) => handleChange("confirmPassword", e.target.value)}
                    error={!!errors.confirmPassword} helperText={errors.confirmPassword}
                    sx={authInputSx}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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

            {cvUploadComponent}

            <div className="flex justify-end pt-4 mt-6">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="px-8 py-3 bg-[#7B1E4A] hover:bg-[#63173B] text-white rounded-[4px] text-sm font-semibold transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                    {isLoading ? <CircularProgress size={20} color="inherit" /> : (t('reviewerRegistration.personalDetails.submitBtn', 'Submit Registration') as string)}
                </button>
            </div>
        </form>
    );
};

export default ReviewerForm;
