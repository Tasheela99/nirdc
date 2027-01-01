import { Avatar, Drawer, MenuItem, Menu as MuiMenu, useMediaQuery } from "@mui/material";
import { createTheme, ThemeProvider, useTheme } from "@mui/material/styles";
import {
    BookOpen,
    Building,
    ChevronDown,
    DownloadCloud,
    ExternalLink,
    FileCheck2,
    FileText,
    LayoutDashboard,
    LayoutTemplate,
    Lock,
    LogOut,
    Megaphone,
    Menu,
    MessageSquare,
    Moon,
    Newspaper,
    PhoneCall,
    Settings,
    Sun,
    Tv,
    UserCheck,
    Users,
    X
} from "lucide-react";
import React, { useContext, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import ProtectedRoute from "../../ProtectedRoute";
import logo from "../../assets/NIRDC-logo-SVG.svg";
import ChangePasswordDialog from "../../components/common/ChangePasswordDialog";
import { REVIEWER_FEATURES_ENABLED, USER_ROLE } from "../../constants/AppConstants.tsx";
import UserContext from "../../store/UserContext.tsx";
import DarkModeContext from "../../store/DarkModeContext.tsx";
import ProposalDetails from "../proposals/ProposalDetailsPage.tsx";
import AdminDashboardScreen from "./AdminDashboardPage.tsx";
import "./AdminWorkspace.css";
import UserProfileScreen from "./UserProfilePage.tsx";
import AboutUsContentManagementScreen from "./about/AboutUsContentManagementPage.tsx";
import CreateAdScreen from "./ad/CreateAdPage.tsx";
import ManageAdsScreen from "./ad/ManageAdsPage.tsx";
import CreateAnnouncementScreen from "./announcement/CreateAnnouncementPage.tsx";
import ManageAnnouncementsScreen from "./announcement/ManageAnnouncementsPage.tsx";
import CreateblogScreen from "./blog/CreateBlogPage.tsx";
import ManageBlogScreen from "./blog/ManageBlogPage.tsx";
import ManageContactContentPage from "./contact/ManageContactContentPage.tsx";
import ManageDirectorsScreen from "./directors/ManageDirectorsPage.tsx";
import RegisterDirectorScreen from "./directors/RegisterDirectorPage.tsx";
import CreateDownloadPage from "./downloads/CreateDownloadPage.tsx";
import ManageDownloadsPage from "./downloads/ManageDownloadsPage.tsx";
import HomePageContentManagementScreen from "./home/HomePageContentManagementPage.tsx";
import CreateNewsScreen from "./news/CreateNewsPage.tsx";
import ManageNewsScreen from "./news/ManageNewsPage.tsx";
import NewProposalDetailsPage from "./proposals/NewProposalDetailsPage.tsx";
import NewProposalsPage from "./proposals/NewProposalsPage.tsx";
import ViewProposalsScreen from "./proposals/ViewProposalsPage.tsx";
import ReviewerSettingsPage from "./reviewer-settings/ReviewerSettingsPage.tsx";
import PendingReviewersPage from "./reviewers/PendingReviewersPage.tsx";
import ManageUsersPage from "./users/ManageUsersPage.tsx";

interface SidebarItem {
    path: string;
    label: string;
    icon: React.ReactNode;
    relatedPaths?: string[];
}

interface SidebarSection {
    category: string;
    items: SidebarItem[];
}

function AdminNavigation({
    sections, currentPath, activePath, onClose,
}: {
    sections: SidebarSection[];
    currentPath: string;
    activePath?: string;
    onClose?: () => void;
}) {
    return (
        <div className="admin-navigation">
            <div className="admin-navigation-brand">
                <Link to="/admin/dashboard" onClick={onClose} aria-label="NIRDC admin dashboard">
                    <img src={logo} alt="NIRDC" />
                </Link>
                {onClose && (
                    <button type="button" className="admin-icon-button" onClick={onClose} aria-label="Close navigation">
                        <X size={20} aria-hidden="true" />
                    </button>
                )}
            </div>
            <nav className="admin-navigation-links" aria-label="Admin navigation">
                {sections.map(({ category, items }) => (
                    <div className="admin-navigation-group" key={category}>
                        <p>{category}</p>
                        <ul>
                            {items.map(({ path, label, icon }) => (
                                <li key={path}>
                                    <Link
                                        to={path}
                                        onClick={onClose}
                                        data-active={activePath === path}
                                        aria-current={currentPath === path ? "page" : undefined}
                                    >
                                        <span aria-hidden="true">{icon}</span>
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>
            <div className="admin-navigation-footer">
                <a href="/" target="_blank" rel="noopener noreferrer" onClick={onClose}>
                    Visit website <ExternalLink size={16} aria-hidden="true" />
                </a>
            </div>
        </div>
    );
}

const AdminContextScreen = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const openMenu = Boolean(anchorEl);
    
    const {userInfo, isLoggedIn, resetUserInfo} = useContext(UserContext);
    const {isDark, toggleDarkMode} = useContext(DarkModeContext);
    const navigate = useNavigate();
    const location = useLocation();
    const isDesktop = useMediaQuery("(min-width: 48rem)");
    const baseTheme = useTheme();
    const adminTheme = useMemo(() => createTheme(baseTheme, {
        palette: {
            mode: isDark ? "dark" : "light",
            primary: isDark
                ? { main: "#b84b82", light: "#e082b2", dark: "#8c2963", contrastText: "#fff" }
                : { main: "#73194e", light: "#a83f7b", dark: "#561037", contrastText: "#fff" },
            background: isDark
                ? { default: "#0b1120", paper: "#111827" }
                : { default: "#f7f8fb", paper: "#fff" },
            text: isDark
                ? { primary: "#f1f5f9", secondary: "#94a3b8" }
                : { primary: "#17243a", secondary: "#526078" },
            divider: isDark ? "#334155" : "#dfe3eb",
        },
        components: {
            MuiButton: { defaultProps: { disableElevation: true } },
            MuiDialog: { styleOverrides: { paper: { borderRadius: 14 } } },
            MuiMenu: { styleOverrides: { paper: { border: `1px solid ${isDark ? "#334155" : "#dfe3eb"}`, borderRadius: 10 } } },
            MuiTableCell: {
                styleOverrides: {
                    root: { borderBottomColor: isDark ? "#334155" : "#dfe3eb" },
                    head: { backgroundColor: isDark ? "#1e293b" : "#f5f6f9", color: isDark ? "#94a3b8" : "#526078", fontWeight: 700 },
                },
            },
        },
    }), [baseTheme, isDark]);

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        resetUserInfo();
        navigate("/login", { replace: true });
    };

    const userManagementItems: SidebarItem[] = [
        ...(userInfo?.role !== USER_ROLE.DIRECTOR ? [{ path: "/admin/manage-directors", relatedPaths: ["/admin/add-director"], label: "Directors", icon: <Users size={17} /> }] : []),
        ...(userInfo?.role === USER_ROLE.SUPER_ADMIN || userInfo?.role === USER_ROLE.ADMIN ? [{ path: "/admin/manage-users", relatedPaths: ["/admin/user-profile"], label: "Users & Roles", icon: <UserCheck size={17} /> }] : []),
    ];

    const sidebarSections: SidebarSection[] = [
        {
            category: "Overview",
            items: [
                { path: "/admin/dashboard", label: "Dashboard", icon: <LayoutDashboard size={17} /> },
            ]
        },
        ...(userManagementItems.length > 0 ? [{
            category: "User management",
            items: userManagementItems
        }] : []),
        {
            category: "Proposals & review",
            items: [
                { path: "/admin/new-proposals", label: "Manage Manage New Proposals", icon: <FileCheck2 size={17} /> },
                { path: "/admin/view-proposals", relatedPaths: ["/admin/proposal-details"], label: "Project Proposals", icon: <FileText size={17} /> },
                ...(REVIEWER_FEATURES_ENABLED ? [
                    { path: "/admin/manage-reviewers", label: "Pending Reviewers", icon: <UserCheck size={17} /> },
                    { path: "/admin/reviewer-settings", label: "Reviewer Settings", icon: <Settings size={17} /> },
                ] : []),
            ]
        },
        {
            category: "Media & publications",
            items: [
                { path: "/admin/manage-news", relatedPaths: ["/admin/create-news"], label: "News & Updates", icon: <Newspaper size={17} /> },
                { path: "/admin/manage-announcements", relatedPaths: ["/admin/create-announcement"], label: "Announcements", icon: <Megaphone size={17} /> },
                { path: "/admin/manage-blog", relatedPaths: ["/admin/create-blog"], label: "Blogs & Articles", icon: <BookOpen size={17} /> },
                { path: "/admin/manage-downloads", relatedPaths: ["/admin/create-download"], label: "Downloads Library", icon: <DownloadCloud size={17} /> },
            ]
        },
        {
            category: "Website content",
            items: [
                { path: "/admin/home-content", label: "Home Page", icon: <LayoutTemplate size={17} /> },
                { path: "/admin/about-content", label: "About Page", icon: <Building size={17} /> },
                { path: "/admin/manage-ads", relatedPaths: ["/admin/create-ad"], label: "Advertisements", icon: <Tv size={17} /> },
                { path: "/admin/manage-inquiries", label: "Contact Inquiries", icon: <MessageSquare size={17} /> },
                { path: "/admin/manage-contact", label: "Contact Details", icon: <PhoneCall size={17} /> },
            ]
        }
    ];

    const currentPath = location.pathname.replace(/^\/(?:en|si|ta)(?=\/)/, "").replace(/\/$/, "");
    const isActive = (item: SidebarItem) => [item.path, ...(item.relatedPaths || [])].some(
        path => currentPath === path || currentPath.startsWith(path + "/")
    );
    const activeSection = sidebarSections.find(section => section.items.some(isActive));
    const activeItem = activeSection?.items.find(isActive);

    return (
        <ThemeProvider theme={adminTheme}>
            <div className="admin-workspace">
                <a className="admin-skip-link" href="#admin-content">Skip to content</a>
                <aside className="admin-sidebar">
                    <AdminNavigation sections={sidebarSections} currentPath={currentPath} activePath={activeItem?.path} />
                </aside>
                <Drawer
                    open={!isDesktop && mobileOpen}
                    onClose={() => setMobileOpen(false)}
                    PaperProps={{
                        id: "admin-mobile-navigation",
                        className: "admin-drawer",
                        role: "dialog",
                        "aria-modal": true,
                        "aria-label": "Admin navigation",
                    }}
                >
                    <AdminNavigation
                        sections={sidebarSections}
                        currentPath={currentPath}
                        activePath={activeItem?.path}
                        onClose={() => setMobileOpen(false)}
                    />
                </Drawer>
                <div className="admin-main">
                    <header className="admin-topbar">
                        <div className="admin-topbar-start">
                            <button
                                type="button"
                                className="admin-icon-button admin-menu-toggle"
                                aria-label="Open navigation"
                                aria-expanded={mobileOpen && !isDesktop}
                                aria-controls={mobileOpen && !isDesktop ? "admin-mobile-navigation" : undefined}
                                onClick={() => setMobileOpen(true)}
                            >
                                <Menu size={21} aria-hidden="true" />
                            </button>
                            <Link to="/admin/dashboard" className="admin-mobile-brand" aria-label="NIRDC admin dashboard">
                                <img src={logo} alt="NIRDC" />
                            </Link>
                            <nav className="admin-breadcrumb" aria-label="Current admin section">
                                <Link to="/admin/dashboard">Administration</Link>
                                {activeSection && (
                                    <>
                                        <span aria-hidden="true">/</span>
                                        {activeItem && activeItem.path !== currentPath
                                            ? <Link to={activeItem.path}>{activeItem.label}</Link>
                                            : <span>{activeSection.category}</span>}
                                    </>
                                )}
                            </nav>
                        </div>
                        <div className="admin-topbar-end">
                            <button
                                type="button"
                                className="admin-icon-button"
                                onClick={toggleDarkMode}
                                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                                title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                            >
                                {isDark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
                            </button>
                            {isLoggedIn && (
                                <>
                                    <button
                                        type="button"
                                        className="admin-account"
                                        id="admin-account-button"
                                        aria-label={`Account menu for ${userInfo?.userName || "Admin"}`}
                                        aria-haspopup="menu"
                                        aria-expanded={openMenu}
                                        aria-controls={openMenu ? "admin-account-menu" : undefined}
                                        onClick={handleMenuClick}
                                    >
                                        <Avatar className="admin-account-avatar">
                                            {(userInfo?.userName?.[0] || "A").toUpperCase()}
                                        </Avatar>
                                        <span className="admin-account-info">
                                            <strong>{userInfo?.userName || "Admin"}</strong>
                                            <span>{userInfo?.role?.replace(/_/g, " ") || "Admin"}</span>
                                        </span>
                                        <ChevronDown size={16} aria-hidden="true" className="admin-account-chevron" />
                                    </button>
                                    <MuiMenu
                                        id="admin-account-menu"
                                        anchorEl={anchorEl}
                                        open={openMenu}
                                        onClose={handleMenuClose}
                                        MenuListProps={{ "aria-labelledby": "admin-account-button" }}
                                        PaperProps={{ elevation: 2, sx: { mt: 1, minWidth: 200 } }}
                                        transformOrigin={{ horizontal: "right", vertical: "top" }}
                                        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                                    >
                                        <MenuItem onClick={() => { handleMenuClose(); setShowChangePassword(true); }} sx={{ gap: 1.5 }}>
                                            <Lock size={16} aria-hidden="true" /> Change Password
                                        </MenuItem>
                                        <MenuItem onClick={() => { handleMenuClose(); handleLogout(); }} sx={{ gap: 1.5, color: "error.main" }}>
                                            <LogOut size={16} aria-hidden="true" /> Logout
                                        </MenuItem>
                                    </MuiMenu>
                                </>
                            )}
                        </div>
                    </header>
                    <main className="admin-content" id="admin-content" tabIndex={-1}>

                        <Routes>
                            <Route path="/" element={<Navigate to="/admin/dashboard" />} />
                            <Route path="dashboard" element={<AdminDashboardScreen isAdminView />} />
                            {(userInfo?.role !== USER_ROLE.DIRECTOR) && (
                                <>
                                    <Route path="manage-directors" element={<ManageDirectorsScreen />} />
                                </>
                            )}
                            {(userInfo?.role === USER_ROLE.SUPER_ADMIN || userInfo?.role === USER_ROLE.ADMIN) && (
                                <Route path="manage-users" element={<ManageUsersPage />} />
                            )}
                            <Route path="add-director" element={<RegisterDirectorScreen />} />
                            <Route path="create-news" element={<CreateNewsScreen />} />
                            <Route path="manage-news" element={<ManageNewsScreen />} />
                            <Route path="new-proposals" element={<NewProposalsPage />} />
                            <Route path="new-proposals/:type/:id" element={<NewProposalDetailsPage />} />
                            <Route path="view-proposals" element={<ViewProposalsScreen />} />
                            {REVIEWER_FEATURES_ENABLED && (
                                <>
                                    <Route path="manage-reviewers" element={<PendingReviewersPage />} />
                                    <Route path="reviewer-settings" element={<ReviewerSettingsPage />} />
                                </>
                            )}
                            <Route path="proposal-details/:id" element={<ProposalDetails isAdminWorkspace />} />
                            <Route path="user-profile/:id" element={<UserProfileScreen />} />
                            <Route path="create-announcement" element={<ProtectedRoute><CreateAnnouncementScreen /></ProtectedRoute>} />
                            <Route path="manage-announcements" element={<ProtectedRoute><ManageAnnouncementsScreen /></ProtectedRoute>} />
                            <Route path="create-blog" element={<ProtectedRoute><CreateblogScreen /></ProtectedRoute>} />
                            <Route path="manage-blog" element={<ProtectedRoute><ManageBlogScreen /></ProtectedRoute>} />
                            <Route path="manage-ads" element={<ProtectedRoute><ManageAdsScreen /></ProtectedRoute>} />
                            <Route path="create-ad" element={<ProtectedRoute><CreateAdScreen /></ProtectedRoute>} />
                            <Route path="manage-banner" element={<Navigate to="/admin/home-content" replace />} />
                            <Route path="home-content" element={<ProtectedRoute><HomePageContentManagementScreen /></ProtectedRoute>} />
                            <Route path="about-content" element={<ProtectedRoute><AboutUsContentManagementScreen /></ProtectedRoute>} />
                            <Route path="manage-inquiries" element={<ProtectedRoute><ManageContactContentPage defaultTab="inquiries" /></ProtectedRoute>} />
                            <Route path="manage-contact" element={<ProtectedRoute><ManageContactContentPage defaultTab="general" /></ProtectedRoute>} />
                            <Route path="manage-downloads" element={<ProtectedRoute><ManageDownloadsPage /></ProtectedRoute>} />
                            <Route path="create-download" element={<ProtectedRoute><CreateDownloadPage /></ProtectedRoute>} />
                        </Routes>
                    </main>
                </div>
                <ChangePasswordDialog open={showChangePassword} onClose={() => setShowChangePassword(false)} />
            </div>
        </ThemeProvider>
    );
};

export default AdminContextScreen;
