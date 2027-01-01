import { useContext, useEffect, useState, lazy, Suspense } from "react";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";

import PublicHeader from "./components/public/PublicHeader.tsx";
import PublicFooter from "./components/public/PublicFooter.tsx";
import TopRightCornerCircle from "./components/common/TopRightCornerCircle.tsx";
import UserContext from "./store/UserContext.tsx";
import { REVIEWER_FEATURES_ENABLED, USER_ROLE } from "./constants/AppConstants.tsx";
import { useLanguage } from "./store/LanguageContext.tsx";
import "./styles/publicDesignSystem.css";

// ===== Lazy-loaded route components =====
// Auth
const LoginSelectScreen = lazy(() => import("@/pages/auth/LoginSelectScreen.tsx"));
const LoginScreen = lazy(() => import("@/pages/auth/LoginScreen.tsx"));
const RegisterSelectScreen = lazy(() => import("@/pages/auth/RegisterSelectScreen.tsx"));
const SignUpPage = lazy(() => import("@/pages/auth/RegisterScreen.tsx"));
const ResendOtpPage = lazy(() => import("@/pages/auth/ResendOtpScreen.tsx"));
const ForgottenPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordScreen.tsx"));
const ResetPasswordPage = lazy(() => import("@/pages/auth/ResetPasswordScreen.tsx"));
const VerifyEmailPage = lazy(() => import("@/pages/auth/VerifyEmailScreen.tsx"));
const ForceChangePasswordScreen = lazy(() => import("@/pages/auth/ForceChangePasswordScreen.tsx"));

const VerifyAccountScreen = lazy(() => import("@/pages/auth/VerifyAccountScreen.tsx"));
const ReviewerRegistrationPage = lazy(() => import("@/pages/auth/ReviewerRegistrationScreen.tsx"));

// Public pages
const HomePage = lazy(() => import("@/pages/public/HomePage.tsx"));
const AboutPage = lazy(() => import("@/pages/public/AboutPage.tsx"));
const IntroductionPage = lazy(() => import("@/pages/public/about/IntroductionPage.tsx"));
const HistoryPage = lazy(() => import("@/pages/public/about/HistoryPage.tsx"));
const VisionMissionPage = lazy(() => import("@/pages/public/about/VisionMissionPage.tsx"));
const ValuesPage = lazy(() => import("@/pages/public/about/ValuesPage.tsx"));
const ObjectivesPage = lazy(() => import("@/pages/public/about/ObjectivesPage.tsx"));
const ResponsibilitiesPage = lazy(() => import("@/pages/public/about/ResponsibilitiesPage.tsx"));
const FunctionsServicesPage = lazy(() => import("@/pages/public/about/FunctionsServicesPage.tsx"));
const DirectorMessagePage = lazy(() => import("@/pages/public/about/DirectorMessagePage.tsx"));
const TeamPage = lazy(() => import("@/pages/public/about/TeamPage.tsx"));
const OrganizationalStructurePage = lazy(() => import("@/pages/public/about/OrganizationalStructurePage.tsx"));

// Resources pages
const DownloadsPage = lazy(() => import("@/pages/public/resources/DownloadsPage.tsx"));
const ReportsPublicationsPage = lazy(() => import("@/pages/public/resources/ReportsPublicationsPage.tsx"));
const NewslettersPage = lazy(() => import("@/pages/public/resources/NewslettersPage.tsx"));

const StrategicObjectivesScreen = lazy(() => import("@/pages/public/home/StrategicObjectivesPage.tsx"));
const NewsUpdatesScreen = lazy(() => import("@/pages/public/home/NewsUpdatesPage.tsx"));
const MainBannerPage = lazy(() => import("@/pages/public/home/MainBannerPage.tsx"));
const PrivacyPolicy = lazy(() => import("@/pages/public/PrivacyPolicyPage.tsx"));
const ContactUsPage = lazy(() => import("@/pages/public/ContactUsPage.tsx"));
const GalleryPage = lazy(() => import("@/pages/public/GalleryPage.tsx"));

// Proposals
const Proposal = lazy(() => import("@/pages/user/proposals/ProposalPage.tsx"));
const MainPageScreen = lazy(() => import("@/pages/user/proposals/MainPage.tsx"));
const RelevantAvenuesScreen = lazy(() => import("@/pages/user/proposals/RelevantAvenuesPage.tsx"));
const InvestorApplicationScreen = lazy(() => import("@/pages/user/proposals/applications/InvestorApplicationPage.tsx"));
const ResearchInvestmentApplicationScreen = lazy(() => import("@/pages/user/proposals/applications/ResearchInvestmentApplicationPage.tsx"));
const ResearchProposalApplicationScreen = lazy(() => import("@/pages/user/proposals/applications/ResearchProposalApplicationPage.tsx"));
const CommercializationApplicationV2Screen = lazy(() => import("@/pages/user/proposals/applications/v2/CommercializationApplicationV2Page.tsx"));
const ResearchCommercializationApplicationV2Screen = lazy(() => import("@/pages/user/proposals/applications/v2/ResearchCommercializationApplicationV2Page.tsx"));
const InvestorMatchingV2Screen = lazy(() => import("@/pages/user/proposals/applications/v2/InvestorMatchingV2Page.tsx"));
const RndApplicationV2Screen = lazy(() => import("@/pages/user/proposals/applications/v2/RndApplicationV2Page.tsx"));
const ProblemSolvingApplicationScreen = lazy(() => import("@/pages/user/proposals/applications/v2/ProblemSolvingApplicationPage.tsx"));
const ProposalDetails = lazy(() => import("@/pages/proposals/ProposalDetailsPage.tsx"));
const NewProposalDetailsScreen = lazy(() => import("@/pages/admin/proposals/NewProposalDetailsPage.tsx"));
const ViewProposalsScreen = lazy(() => import("@/pages/admin/proposals/ViewProposalsPage.tsx"));
const ViewMyProposals = lazy(() => import("@/pages/user/proposals/my-proposals/ViewMyProposals.tsx"));

// Guidelines
const ResearchInvestmentGuidelines = lazy(() => import("@/pages/public/proposals/guidelines/ResearchInvestmentGuidelinesPage.tsx"));
const InvestorGuidelinesScreen = lazy(() => import("@/pages/public/proposals/guidelines/InvestorGuidelinesPage.tsx"));
const ResearchProposalGuidelines = lazy(() => import("@/pages/public/proposals/guidelines/ResearcherGuidelinesPage.tsx"));

// News / Announcements / Blogs
const NewsViewScreen = lazy(() => import("@/pages/public/news/NewsViewPage.tsx"));
const AllNewsScreen = lazy(() => import("@/pages/public/news/AllNewsPage.tsx"));
const AnnouncementScreen = lazy(() => import("@/pages/public/announcement/AnnouncementPage.tsx"));
const AnnouncementViewScreen = lazy(() => import("@/pages/public/announcement/AnnouncementViewPage.tsx"));
const BlogScreen = lazy(() => import("@/pages/public/blog/BlogPage.tsx"));
const BlogViewScreen = lazy(() => import("@/pages/public/blog/BlogViewPage.tsx"));

// Admin / Director (heavy chunks — lazy loaded)
const AdminContextScreen = lazy(() => import("@/pages/admin/AdminContextPage.tsx"));
const DirectorContextScreen = lazy(() => import("@/pages/director/DirectorContextPage.tsx"));
const ReviewerContextScreen = lazy(() => import("@/pages/reviewer/ReviewerContextPage.tsx"));
const CreateNewsScreen = lazy(() => import("@/pages/admin/news/CreateNewsPage.tsx"));
const CreateAnnouncementScreen = lazy(() => import("@/pages/admin/announcement/CreateAnnouncementPage.tsx"));
const CreateblogScreen = lazy(() => import("@/pages/admin/blog/CreateBlogPage.tsx"));
const NotFoundScreen = lazy(() => import("@/pages/public/NotFoundPage.tsx"));

import ProtectedRoute from "./ProtectedRoute";

// Loading fallback
const LoadingSpinner = () => (
    <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
    </div>
);


const isInternalApplicationPath = (pathname: string): boolean => {
    const clean = pathname.replace(/^\/(en|si|ta)(?=\/|$)/i, "") || "/";
    if (clean === "/reviewer-registration") return false;
    return (
        clean.startsWith("/admin") ||
        clean.startsWith("/director") ||
        clean.startsWith("/reviewer") ||
        clean === "/dashboard" ||
        clean.startsWith("/applications/") ||
        clean === "/main-page" ||
        clean === "/view-my-proposals" ||
        clean.startsWith("/my-proposal/") ||
        clean.startsWith("/investor-application/") ||
        clean.startsWith("/research-investment-application/") ||
        clean.startsWith("/research-proposal-application/") ||
        clean.startsWith("/proposal-details/") ||
        clean === "/view-proposals"
    );
};

const AppRouter = () => {
    const { userInfo } = useContext(UserContext);
    const { language } = useLanguage();
    const location = useLocation();
    const [loading, setLoading] = useState(true);

    const isAdminRoute = location.pathname.startsWith("/admin");
    const isDirectorRoute = location.pathname.startsWith("/director");
    const isReviewerRoute = location.pathname.startsWith("/reviewer") && location.pathname !== "/reviewer-registration";
    const isInternalRoute = isInternalApplicationPath(location.pathname);

    useEffect(() => {
        if (userInfo !== undefined) {
            setLoading(false);
        }
    }, [userInfo]);

    if (loading) {
        return <LoadingSpinner />;
    }

    const hideLayout = isAdminRoute || isDirectorRoute || isReviewerRoute;
    const usePublicShell = !hideLayout && !isInternalRoute;

    const routesElement = (
        <Suspense fallback={<LoadingSpinner />}>
            <Routes>
                            {/* Public Routes */}
                            <Route path="/" element={<HomePage />} />
                            <Route path="/research-investment-guidelines" element={<ResearchInvestmentGuidelines />} />
                            <Route path="/investor-guidelines" element={<InvestorGuidelinesScreen />} />
                            <Route path="/research-proposal-guidelines" element={<ResearchProposalGuidelines />} />
                            <Route path="/login" element={REVIEWER_FEATURES_ENABLED ? <LoginSelectScreen /> : <LoginScreen roleMode="user" />} />
                            <Route path="/login/user" element={<LoginScreen roleMode="user" />} />
                            {REVIEWER_FEATURES_ENABLED && (
                                <Route path="/login/reviewer" element={<LoginScreen roleMode="reviewer" />} />
                            )}
                            <Route path="/register" element={REVIEWER_FEATURES_ENABLED ? <RegisterSelectScreen /> : <SignUpPage />} />
                            <Route path="/register/user" element={<SignUpPage />} />
                            {REVIEWER_FEATURES_ENABLED && (
                                <>
                                    <Route path="/register/reviewer" element={<Navigate to="/reviewer-registration" replace />} />
                                    <Route path="/reviewer-registration" element={<ReviewerRegistrationPage />} />
                                </>
                            )}
                            <Route path="/mainbanner" element={<MainBannerPage />} />
                            <Route path="/about-us" element={<AboutPage />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/about-us/introduction" element={<IntroductionPage />} />
                            <Route path="/about-us/history" element={<HistoryPage />} />
                            <Route path="/about-us/vision-mission" element={<VisionMissionPage />} />
                            <Route path="/about-us/values" element={<ValuesPage />} />
                            <Route path="/about-us/objectives" element={<ObjectivesPage />} />
                            <Route path="/about-us/responsibilities" element={<ResponsibilitiesPage />} />
                            <Route path="/about-us/functions-services" element={<FunctionsServicesPage />} />
                            <Route path="/about-us/director-message" element={<DirectorMessagePage />} />
                            <Route path="/about-us/team" element={<TeamPage />} />
                            <Route path="/about-us/organizational-structure" element={<OrganizationalStructurePage />} />

                            <Route path="/resources/downloads" element={<DownloadsPage />} />
                            <Route path="/downloads" element={<Navigate to="/resources/downloads" replace />} />
                            <Route path="/resources/reports-publications" element={<ReportsPublicationsPage />} />
                            <Route path="/resources/newsletters" element={<NewslettersPage />} />
                            <Route path="/services" element={<FunctionsServicesPage />} />
                            <Route path="/gallery" element={<GalleryPage />} />
                            <Route path="/contact-us" element={<ContactUsPage />} />
                            <Route path="/contact" element={<Navigate to="/contact-us" replace />} />
                            <Route path="/contacts" element={<Navigate to="/contact-us" replace />} />
                            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                            <Route path="/strategic-objectives" element={<StrategicObjectivesScreen />} />
                            <Route path="/updates-news" element={<NewsUpdatesScreen />} />
                            <Route path="/all-news" element={<AllNewsScreen />} />
                            <Route path="/news-updates/:id" element={<NewsViewScreen />} />
                            <Route path="/resend-otp" element={<ResendOtpPage />} />
                            <Route path="/forgotten-password" element={<ForgottenPasswordPage />} />
                            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                            <Route path="/verify-email/:email?" element={<VerifyEmailPage />} />

                            <Route path="/security/verify-account/:email?" element={<VerifyAccountScreen />} />
                            <Route path="/force-change-password" element={<ForceChangePasswordScreen />} />
                            <Route path="/announcements" element={<AnnouncementScreen />} />
                            <Route path="/announcements/:id" element={<AnnouncementViewScreen />} />
                            <Route path="/blogs" element={<BlogScreen />} />
                            <Route path="/blogs/:id" element={<BlogViewScreen />} />

                            {/* Proposal Routes */}
                            <Route path="/proposal" element={<ProtectedRoute path="/proposal"><Proposal /></ProtectedRoute>} />
                            <Route path="/forgotten-password" element={<ForgottenPasswordPage />} />
                            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                            <Route path="/applications" element={<ProtectedRoute path="/applications"><MainPageScreen /></ProtectedRoute>} />
                            <Route path="/main-page" element={<Navigate to="/applications" replace />} />
                            <Route path="/relevant" element={<RelevantAvenuesScreen />} />

                            {/* V2 Step-by-Step User Applications */}
                            <Route path="/applications/commercialization" element={<ProtectedRoute requiredRole={[USER_ROLE.USER]}><CommercializationApplicationV2Screen /></ProtectedRoute>} />
                            <Route path="/applications/research-commercialization" element={<ProtectedRoute requiredRole={[USER_ROLE.USER]}><ResearchCommercializationApplicationV2Screen /></ProtectedRoute>} />
                            <Route path="/applications/investor-matching" element={<ProtectedRoute requiredRole={[USER_ROLE.USER]}><InvestorMatchingV2Screen /></ProtectedRoute>} />
                            <Route path="/applications/rnd" element={<ProtectedRoute requiredRole={[USER_ROLE.USER]}><RndApplicationV2Screen /></ProtectedRoute>} />
                            <Route path="/applications/problem-solving" element={<ProtectedRoute requiredRole={[USER_ROLE.USER]}><ProblemSolvingApplicationScreen /></ProtectedRoute>} />
                            <Route path="/view-my-proposals" element={<ProtectedRoute requiredRole={[USER_ROLE.USER]}><ViewMyProposals /></ProtectedRoute>} />
                            <Route path="/my-proposal/:type/:id" element={<ProtectedRoute requiredRole={[USER_ROLE.USER]}><NewProposalDetailsScreen isUserView /></ProtectedRoute>} />

                            {/* User-only Routes */}
                            {(userInfo?.role === USER_ROLE.USER) && (
                                <>
                                    <Route path="/investor-application/:title" element={<InvestorApplicationScreen />} />
                                    <Route path="/research-investment-application/:title" element={<ResearchInvestmentApplicationScreen />} />
                                    <Route path="/research-proposal-application/:title" element={<ResearchProposalApplicationScreen />} />
                                </>
                            )}

                            {/* Admin/Director/Reviewer Routes */}
                            {(userInfo?.role === USER_ROLE.ADMIN || userInfo?.role === USER_ROLE.DIRECTOR ||
                                userInfo?.role === USER_ROLE.SUPER_ADMIN || (REVIEWER_FEATURES_ENABLED && userInfo?.role === USER_ROLE.REVIEWER)) && (
                                <>
                                    <Route path="/dashboard" element={<Navigate to={(REVIEWER_FEATURES_ENABLED && userInfo?.role === USER_ROLE.REVIEWER) ? "/reviewer/dashboard" : "/admin/dashboard"} replace />} />
                                    <Route path="/admin/*" element={<ProtectedRoute path="/admin"><AdminContextScreen /></ProtectedRoute>} />
                                    {REVIEWER_FEATURES_ENABLED && (
                                        <Route path="/reviewer/*" element={<ProtectedRoute path="/reviewer"><ReviewerContextScreen /></ProtectedRoute>} />
                                    )}
                                </>
                            )}

                            {(userInfo?.role === USER_ROLE.DIRECTOR) && (
                                <>
                                    <Route path="/director/create-blog" element={<ProtectedRoute path="/director/create-blog"><CreateblogScreen /></ProtectedRoute>} />
                                    <Route path="/director/create-announcement" element={<ProtectedRoute path="/director/create-announcement"><CreateAnnouncementScreen /></ProtectedRoute>} />
                                    <Route path="/director/create-news" element={<ProtectedRoute path="/director/create-news"><CreateNewsScreen /></ProtectedRoute>} />
                                    <Route path="/director/proposal-details/:id" element={<ProtectedRoute path="/director/proposal-details/:id"><ProposalDetails /></ProtectedRoute>} />
                                    <Route path="/proposal-details/:id" element={<ProtectedRoute path="/proposal-details/:id"><ProposalDetails /></ProtectedRoute>} />
                                    <Route path="/view-proposals" element={<ProtectedRoute path="/view-proposals"><ViewProposalsScreen /></ProtectedRoute>} />
                                    <Route path="/director/*" element={<ProtectedRoute path="/director"><DirectorContextScreen /></ProtectedRoute>} />
                                </>
                            )}

                            <Route path="*" element={<NotFoundScreen />} />
                        </Routes>
        </Suspense>
    );

    if (usePublicShell) {
        return (
            <div className="nirdc-public flex flex-col min-h-screen" data-lang={language}>
                <PublicHeader />
                <div className="flex-grow flex flex-col overflow-x-clip">
                    {routesElement}
                </div>
                {location.pathname !== "/reviewer-registration" && <PublicFooter />}
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen">
            {/* Unified institutional top navbar on all non-dashboard pages (including form pages) */}
            {!hideLayout && (
                <div className="nirdc-public sticky top-0 z-50" data-lang={language}>
                    <PublicHeader />
                </div>
            )}

            <div className={`flex flex-auto flex-col ${hideLayout ? "min-h-[calc(100vh-64px)]" : ""}`}>
                <div className={`flex-grow flex flex-col relative z-20 ${isAdminRoute ? "overflow-x-clip" : "overflow-x-hidden"}`}>
                    {hideLayout && <TopRightCornerCircle />}
                    {routesElement}
                </div>

                {/* Unified institutional footer on all non-dashboard pages */}
                {(!hideLayout && location.pathname !== "/reviewer-registration") && (
                    <div className="nirdc-public" data-lang={language}>
                        <PublicFooter />
                    </div>
                )}
            </div>
        </div>
    );
};

export default AppRouter;
