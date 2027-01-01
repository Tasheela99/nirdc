import { Alert, CircularProgress } from "@mui/material";
import { ArrowRight, Bell, CalendarDays, Users, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import "../user/proposals/my-proposals/ViewMyProposals.css";
import "./AdminDashboardOverview.css";

type Metric = {
    label: string;
    count: number;
    Icon: LucideIcon;
    notificationCount: number;
    dismissNotification?: () => void;
};

type RecentUser = {
    _id: string;
    firstName?: string;
    lastName?: string;
    userName?: string;
    email?: string;
    designation?: string;
    createdAt?: string;
};

type DashboardProps = {
    greeting: string;
    date: string;
    metrics: Metric[];
    recentUsers: RecentUser[];
    usersLoading: boolean;
    usersError: string | null;
    countState: "loading" | "ready" | "error";
    quickActions: { Icon: LucideIcon; label: string; path: string }[];
};

const numberFormat = new Intl.NumberFormat("en");
const registrationDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric",
});

function ProposalDistribution({ metrics }: { metrics: Metric[] }) {
    const total = metrics.reduce((sum, metric) => sum + metric.count, 0);
    let offset = 0;

    return (
        <div className="admin-overview-distribution">
            <div className="admin-overview-donut">
                <svg viewBox="0 0 160 160" aria-hidden="true" focusable="false">
                    <circle cx="80" cy="80" r="67" className="admin-overview-track" />
                    {total > 0 && metrics.map(({ label, count }, index) => {
                        const length = count / total * 100;
                        const start = offset;
                        offset += length;
                        return count > 0 && (
                            <circle
                                key={label}
                                className="admin-overview-slice"
                                data-series={index}
                                cx="80"
                                cy="80"
                                r="67"
                                pathLength="100"
                                strokeDasharray={`${length} ${100 - length}`}
                                strokeDashoffset={-start}
                                transform="rotate(-90 80 80)"
                            />
                        );
                    })}
                </svg>
                <div className="admin-overview-donut-label">
                    <strong>{numberFormat.format(total)}</strong>
                    <span>Applications</span>
                </div>
            </div>
            <ul className="admin-overview-legend">
                {metrics.map(({ label, count }, index) => (
                    <li key={label} data-series={index}>
                        <span className="admin-overview-swatch" aria-hidden="true" />
                        <span>{label}</span>
                        <strong>{numberFormat.format(count)}</strong>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function RegistrationLink({ user }: { user: RecentUser }) {
    const name = [user.firstName, user.lastName].filter(Boolean).join(" ").trim()
        || user.userName || user.email || "Registered user";
    const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
    const date = user.createdAt ? new Date(user.createdAt) : null;

    const details = (
        <>
            <span className="admin-overview-avatar" aria-hidden="true">{initials}</span>
            <span className="admin-overview-person">
                <strong>{name}</strong>
                {user.email && user.email !== name && <span>{user.email}</span>}
            </span>
            <span className="admin-overview-registration-meta">
                {date && !Number.isNaN(date.getTime()) && (
                    <time dateTime={date.toISOString()}>{registrationDate.format(date)}</time>
                )}
                {user.designation && <span>{user.designation}</span>}
            </span>
        </>
    );

    return (
        <li>
            {user._id ? (
                <Link className="admin-overview-registration" to={`/admin/user-profile/${user._id}`} state={{ user }}>
                    {details}
                    <ArrowRight className="admin-overview-arrow" size={17} aria-hidden="true" />
                </Link>
            ) : <div className="admin-overview-registration">{details}</div>}
        </li>
    );
}

export default function AdminDashboardOverview({
    greeting,
    date,
    metrics,
    recentUsers,
    usersLoading,
    usersError,
    countState,
    quickActions,
}: DashboardProps) {
    return (
        <div className="vmp admin-overview">
            <header className="vmp-header admin-overview-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>{greeting}</p>
                </div>
                <p className="admin-overview-date"><CalendarDays size={17} aria-hidden="true" />{date}</p>
            </header>

            <ul className="admin-overview-metrics" aria-label="Dashboard metrics">
                {metrics.map(({ label, Icon, count, notificationCount, dismissNotification }, index) => {
                    const isUnavailable = index === 0 ? usersLoading || usersError : countState !== "ready";
                    return (
                        <li key={label} className="admin-overview-metric" data-series={index - 1}>
                            <div className="admin-overview-metric-top">
                                <span className="admin-overview-icon"><Icon size={20} aria-hidden="true" /></span>
                                {notificationCount > 0 && (
                                    <button
                                        type="button"
                                        className="admin-overview-notification"
                                        onClick={dismissNotification}
                                        aria-label={`Dismiss ${notificationCount} new notifications for ${label}`}
                                    >
                                        <Bell size={14} aria-hidden="true" />
                                        {numberFormat.format(notificationCount)}
                                    </button>
                                )}
                            </div>
                            <p className="admin-overview-metric-label">{label}</p>
                            <p className="admin-overview-metric-value">{isUnavailable ? "—" : numberFormat.format(count)}</p>
                        </li>
                    );
                })}
            </ul>

            <div className="admin-overview-panels">
                <section className="admin-overview-panel" aria-labelledby="admin-proposal-distribution">
                    <h2 id="admin-proposal-distribution">Proposal distribution</h2>
                    {countState === "ready" ? <ProposalDistribution metrics={metrics.slice(1)} /> : (
                        <p className="admin-overview-state" role="status">
                            {countState === "loading" && <CircularProgress color="inherit" size={18} aria-hidden="true" />}
                            {countState === "loading" ? "Loading application counts…" : "Application counts are currently unavailable."}
                        </p>
                    )}
                </section>
                <section className="admin-overview-panel" aria-labelledby="admin-shortcuts">
                    <h2 id="admin-shortcuts">Quick actions</h2>
                    <ul className="admin-overview-shortcuts">
                        {quickActions.map(({ Icon, label, path }) => (
                            <li key={path}>
                                <Link className="admin-overview-shortcut" to={path}>
                                    <span className="admin-overview-icon"><Icon size={17} aria-hidden="true" /></span>
                                    <span>{label}</span>
                                    <ArrowRight className="admin-overview-arrow" size={16} aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <section className="admin-overview-panel" aria-labelledby="admin-registrations">
                <h2 id="admin-registrations">Recent registrations</h2>
                {usersError ? (
                    <Alert severity="error">{usersError}</Alert>
                ) : usersLoading ? (
                    <p className="admin-overview-state" role="status">
                        <CircularProgress size={18} color="inherit" aria-hidden="true" />
                        Loading recent registrations…
                    </p>
                ) : recentUsers.length > 0 ? (
                    <ul className="admin-overview-registrations">
                        {recentUsers.map((user, index) => <RegistrationLink key={user._id || index} user={user} />)}
                    </ul>
                ) : (
                    <p className="admin-overview-state"><Users size={20} aria-hidden="true" /> No users registered yet.</p>
                )}
            </section>
        </div>
    );
}
