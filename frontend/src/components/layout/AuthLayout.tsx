import { FC, ReactNode } from "react";
import logo from "../../assets/NIRDC-logo-SVG.svg";
import defaultHero from "../../assets/auth/auth-login-user.jpg";
import { useTranslation } from "react-i18next";

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    brandingHeading?: string;
    brandingText?: string;
    heroImage?: string;
    badgeText?: string;
    maxWidthClass?: string;
    leftWidthClass?: string;
    rightWidthClass?: string;
    children: ReactNode;
}

const AuthLayout: FC<AuthLayoutProps> = ({
    title,
    subtitle,
    brandingHeading,
    brandingText,
    heroImage = defaultHero,
    badgeText,
    maxWidthClass = "max-w-md",
    leftWidthClass = "lg:w-1/2",
    rightWidthClass = "lg:w-1/2",
    children,
}) => {
    const { t } = useTranslation();
    const heading = brandingHeading || t('auth.brandName', 'National Innovation & Research');
    const text = brandingText || t('auth.brandText', 'Empowering researchers, innovators, and investors across Sri Lanka.');
    const badge = badgeText || "NIRDC Portal";

    return (
        <div className="min-h-[calc(100vh-80px)] w-full flex flex-col lg:flex-row bg-slate-50 dark:bg-[#0D050A]">
            {/* Left Side: Large Full-Height Image with Brand Overlay */}
            <div className={`hidden lg:flex ${leftWidthClass} relative overflow-hidden bg-slate-900 select-none min-h-[calc(100vh-80px)]`}>
                <img
                    src={heroImage}
                    alt="NIRDC Auth"
                    className="absolute inset-0 w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/30" />

                <div className="relative z-10 flex flex-col justify-between h-full p-10 xl:p-14 text-white w-full">
                    <div>
                        <img
                            src={logo}
                            alt="NIRDC Logo"
                            className="w-48 h-auto drop-shadow-md brightness-0 invert"
                        />
                    </div>

                    <div className="max-w-lg my-auto py-8">
                        <div className="inline-block px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold tracking-wider uppercase mb-5 text-[#FAD154] border border-white/20">
                            {badge}
                        </div>
                        <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight mb-4 drop-shadow-sm">
                            {heading}
                        </h2>
                        <p className="text-white/80 text-base leading-relaxed font-light">
                            {text}
                        </p>
                    </div>

                    <div className="text-xs text-white/50 tracking-wide">
                        © {new Date().getFullYear()} National Innovation and Research Development Centre
                    </div>
                </div>
            </div>

            {/* Right Side: Form takes the entire right space (no card box!) */}
            <div className={`w-full ${rightWidthClass} flex flex-col justify-center items-center px-6 sm:px-12 lg:px-14 xl:px-20 py-10 lg:py-14 overflow-y-auto`}>
                <div className={`w-full ${maxWidthClass}`}>
                    {/* Mobile Logo */}
                    <div className="lg:hidden text-center mb-8">
                        <img
                            src={logo}
                            alt="NIRDC Logo"
                            className="w-40 h-auto mx-auto mb-3"
                        />
                    </div>

                    {/* Form Heading & Subtitle */}
                    <div className="mb-7 text-left">
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            {title}
                        </h1>
                        {subtitle && (
                            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base mt-2 leading-relaxed">
                                {subtitle}
                            </p>
                        )}
                    </div>

                    {/* Form content */}
                    {children}
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;
