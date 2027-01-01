import {
  Alert,
  CircularProgress,
  Tooltip,
  Snackbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  TextField,
  InputAdornment,
  Button,
} from '@mui/material';
import {
  FileText, Building2, Download, Trash2, Search,
  ClipboardList, Clock, CheckCircle2, XCircle, LayoutGrid, Table2,
  RefreshCw, PlusCircle, Eye
} from 'lucide-react';
import { useEffect, useState, useContext } from 'react';
import proposalApi from "../../../../api/ProposalApi.ts";
import ApplicationV2Api from "../../../../api/ApplicationV2Api.ts";
import UserContext from "../../../../store/UserContext.tsx";
import { downloadUserProposalPDF } from '@/components/pdf/DownloadUserProposalPDF.tsx';
import { ProposalType } from '@/components/pdf/UserProposalPDF.tsx';
import { useNavigate } from 'react-router-dom';
import './ViewMyProposals.css';

interface Proposal {
    _id: string;
    userId: { firstName?: string; lastName?: string };
    department: string;
    applicationId: string;
    applicationStatus: string;
    createdAt: string;
    updatedAt: string;
    title?: string;
    projectTitle?: string;
    isV2?: boolean;
    v2Type?: 'commercialization' | 'investor-matching' | 'rnd' | 'problem-solving';
    [key: string]: any;
}

const statusLabels: Record<string, string> = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    UNDER_REVIEW: 'Under review',
};

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
});

const formatDate = (value: string) => {
    const date = new Date(value);
    return value && !Number.isNaN(date.getTime()) ? dateFormatter.format(date) : '—';
};

const ProposalStatus = ({ status }: { status: string }) => {
    const normalized = status?.toUpperCase();
    return (
        <span className="vmp-status" data-status={normalized}>
            {statusLabels[normalized] || status?.replace(/_/g, ' ') || 'Unknown'}
        </span>
    );
};

const pickLocalizedText = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'string') return val.trim();
    if (typeof val === 'object') {
        const obj = val as Record<string, unknown>;
        for (const key of ['en', 'si', 'ta']) {
            if (typeof obj[key] === 'string' && (obj[key] as string).trim()) {
                return (obj[key] as string).trim();
            }
        }
    }
    return '';
};

const normalizeV2Proposal = (
    item: any,
    v2Type: 'commercialization' | 'investor-matching' | 'rnd' | 'problem-solving',
    categoryLabel: string,
    rawTitle: unknown
): Proposal => ({
    ...item,
    isV2: true,
    v2Type,
    department: categoryLabel,
    title: pickLocalizedText(rawTitle) || categoryLabel,
    applicationId: item.applicationId || item._id || '',
    applicationStatus: item.applicationStatus || 'PENDING',
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: item.updatedAt || item.createdAt || new Date().toISOString(),
    userId: item.userId || {},
});

const ViewMyProposals = () => {
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [sortBy, setSortBy] = useState('newest');
    const [view, setView] = useState<'cards' | 'table'>('cards');
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; proposalId: string; proposalTitle: string }>({ open: false, proposalId: '', proposalTitle: '' });
    const [deletePassword, setDeletePassword] = useState('');
    const [deleteLoading, setDeleteLoading] = useState(false);
    const { userInfo } = useContext(UserContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                if (!userInfo || !userInfo.id) {
                    setError('User not authenticated');
                    return;
                }

                const [legacyRes, commRes, invRes, rndRes, psolRes] = await Promise.allSettled([
                    proposalApi.getUserProposals(userInfo.id),
                    ApplicationV2Api.getMyCommercializationApplications(),
                    ApplicationV2Api.getMyInvestorMatchingApplications(),
                    ApplicationV2Api.getMyRndApplications(),
                    ApplicationV2Api.getMyProblemSolvingApplications(),
                ]);

                const combined: Proposal[] = [];

                if (legacyRes.status === 'fulfilled' && (legacyRes.value as any)?.data) {
                    const { investorApplications = [], researchProposals = [], researchInvestments = [] } =
                        (legacyRes.value as any).data;
                    combined.push(
                        ...investorApplications,
                        ...researchProposals,
                        ...researchInvestments,
                    );
                }

                if (commRes.status === 'fulfilled' && Array.isArray(commRes.value?.data)) {
                    combined.push(
                        ...commRes.value.data.map((item: any) =>
                            normalizeV2Proposal(
                                item,
                                'commercialization',
                                'Commercialization Grant',
                                item?.sectionA1_projectDetails?.projectName
                            )
                        )
                    );
                }

                if (invRes.status === 'fulfilled' && Array.isArray(invRes.value?.data)) {
                    combined.push(
                        ...invRes.value.data.map((item: any) =>
                            normalizeV2Proposal(
                                item,
                                'investor-matching',
                                'Investor Matching',
                                item?.technologyOverview?.rdTechnologyName ||
                                    item?.applicantProfile?.enterpriseName
                            )
                        )
                    );
                }

                if (rndRes.status === 'fulfilled' && Array.isArray(rndRes.value?.data)) {
                    combined.push(
                        ...rndRes.value.data.map((item: any) =>
                            normalizeV2Proposal(
                                item,
                                'rnd',
                                'R&D Grant',
                                item?.projectDetails?.projectName
                            )
                        )
                    );
                }

                if (psolRes.status === 'fulfilled' && Array.isArray(psolRes.value?.data)) {
                    combined.push(
                        ...psolRes.value.data.map((item: any) =>
                            normalizeV2Proposal(
                                item,
                                'problem-solving',
                                'Problem Solving',
                                item?.projectOverview?.projectName ||
                                    item?.applicantDetails?.organizationName
                            )
                        )
                    );
                }

                if (
                    legacyRes.status === 'rejected' &&
                    commRes.status === 'rejected' &&
                    invRes.status === 'rejected' &&
                    rndRes.status === 'rejected' &&
                    psolRes.status === 'rejected'
                ) {
                    setError('Failed to fetch proposals');
                    return;
                }

                setProposals(combined);
            } catch (err) {
                console.error("Error during proposal fetching:", err);
                setError('Failed to fetch proposals');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [userInfo]);

    // ── Stats ──
    const stats = {
        total: proposals.length,
        pending: proposals.filter(p => p.applicationStatus === 'PENDING').length,
        approved: proposals.filter(p => p.applicationStatus === 'APPROVED').length,
        rejected: proposals.filter(p => p.applicationStatus === 'REJECTED').length,
    };

    // ── Helpers ──
    const getProposalTitle = (p: Proposal) =>
        p.title || p.projectTitle || p.department || 'Untitled Proposal';

    const getProposalType = (p: Proposal): ProposalType => {
        if (p.title) return 'research';
        if (p.projectTitle) return 'researchInvestment';
        return 'investment';
    };

    // ── Delete handlers ──
    const handleDeleteProposal = (proposalId: string, proposalTitle: string) => {
        setDeleteDialog({ open: true, proposalId, proposalTitle });
        setDeletePassword('');
    };

    const confirmDeleteProposal = async () => {
        if (!deleteDialog.proposalId || !userInfo?.id || !deletePassword) return;
        try {
            setDeleteLoading(true);
            await proposalApi.deleteUserProposal(userInfo.id, deleteDialog.proposalId, deletePassword);
            setProposals(prev => prev.filter(p => p._id !== deleteDialog.proposalId));
            setSnackbar({ open: true, message: 'Proposal deleted successfully', severity: 'success' });
            setDeleteDialog({ open: false, proposalId: '', proposalTitle: '' });
        } catch (error: any) {
            const msg = error.response?.data?.message || error.message || 'Failed to delete proposal';
            setSnackbar({ open: true, message: msg, severity: 'error' });
            setDeleteDialog({ open: false, proposalId: '', proposalTitle: '' });
        } finally {
            setDeleteLoading(false);
        }
    };

    // ── Filter & sort ──
    const filtered = proposals.filter(p => {
        const q = searchTerm.toLowerCase();
        const matchSearch = (p.applicationId || '').toLowerCase().includes(q) ||
                            (p.department || '').toLowerCase().includes(q) ||
                            (p.title || '').toLowerCase().includes(q) ||
                            (p.projectTitle || '').toLowerCase().includes(q);
        const matchStatus = statusFilter === 'ALL' || p.applicationStatus === statusFilter;
        return matchSearch && matchStatus;
    });

    const sorted = [...filtered].sort((a, b) => {
        switch (sortBy) {
            case 'newest': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            case 'status': return (a.applicationStatus || '').localeCompare(b.applicationStatus || '');
            case 'department': return (a.department || '').localeCompare(b.department || '');
            default: return 0;
        }
    });

    const renderActions = (proposal: Proposal) => {
        const canOpen = proposal.isV2 && proposal.v2Type;
        const actionLabel = canOpen ? 'View application' : 'Download PDF';
        const title = getProposalTitle(proposal);

        return (
            <div className="vmp-actions">
                <Tooltip title={actionLabel}>
                    <IconButton
                        className="vmp-action"
                        size="small"
                        aria-label={`${actionLabel} for ${title}`}
                        onClick={() => canOpen
                            ? navigate(`/my-proposal/${proposal.v2Type}/${proposal._id}`)
                            : downloadUserProposalPDF(proposal, getProposalType(proposal))}
                    >
                        {canOpen ? <Eye size={17} /> : <Download size={17} />}
                    </IconButton>
                </Tooltip>
                <Tooltip title="Delete proposal">
                    <IconButton
                        className="vmp-action vmp-action-delete"
                        size="small"
                        aria-label={`Delete proposal ${title}`}
                        onClick={() => handleDeleteProposal(proposal._id, proposal.applicationId)}
                    >
                        <Trash2 size={17} />
                    </IconButton>
                </Tooltip>
            </div>
        );
    };

    // ── Loading ──
    if (loading) {
        return (
            <div className="vmp flex items-center justify-center">
                <div className="text-center">
                    <CircularProgress size={56} sx={{ color: '#003893' }} />
                    <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg font-medium">Loading your proposals…</p>
                </div>
            </div>
        );
    }

    // ── Error ──
    if (error) {
        return (
            <div className="vmp flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white dark:bg-dark-card rounded-2xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-4">
                        <XCircle size={32} className="text-red-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Something went wrong</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold py-2.5 px-6 rounded-xl transition-all"
                    >
                        <RefreshCw size={16} /> Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="vmp">
            <div className="vmp-container">
                <header className="vmp-header">
                    <div>
                        <h1>My Proposals</h1>
                        <p>Track and manage your research and investment proposals.</p>
                    </div>
                    <button type="button" className="vmp-primary" onClick={() => navigate('/proposal')}>
                        <PlusCircle size={18} aria-hidden="true" />
                        Submit new proposal
                    </button>
                </header>

                <dl className="vmp-summary" aria-label="Proposal summary">
                    {[
                        { label: 'Total proposals', count: stats.total, icon: ClipboardList, tone: 'total' },
                        { label: 'Pending', count: stats.pending, icon: Clock, tone: 'pending' },
                        { label: 'Approved', count: stats.approved, icon: CheckCircle2, tone: 'approved' },
                        { label: 'Rejected', count: stats.rejected, icon: XCircle, tone: 'rejected' },
                    ].map(({ label, count, icon: Icon, tone }) => (
                        <div className="vmp-stat" key={label}>
                            <span className="vmp-stat-icon" data-tone={tone}><Icon size={20} aria-hidden="true" /></span>
                            <div>
                                <dt>{label}</dt>
                                <dd>{count}</dd>
                            </div>
                        </div>
                    ))}
                </dl>

                <section className="vmp-results" aria-labelledby="vmp-results-heading">
                    <div className="vmp-results-header">
                        <div>
                            <h2 id="vmp-results-heading">Your submissions</h2>
                            <p className="vmp-count" role="status">
                                {sorted.length === proposals.length
                                    ? `${sorted.length} ${sorted.length === 1 ? 'proposal' : 'proposals'}`
                                    : `${sorted.length} of ${proposals.length} proposals`}
                            </p>
                        </div>
                        <div className="vmp-view-switch" role="group" aria-label="Proposal view">
                            <button type="button" aria-pressed={view === 'cards'} onClick={() => setView('cards')}>
                                <LayoutGrid size={16} aria-hidden="true" /> Cards
                            </button>
                            <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')}>
                                <Table2 size={16} aria-hidden="true" /> Table
                            </button>
                        </div>
                    </div>

                    <div className="vmp-toolbar">
                        <label className="vmp-field vmp-search">
                            <span>Search</span>
                            <span className="vmp-search-input">
                                <Search size={17} aria-hidden="true" />
                                <input
                                    type="search"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    placeholder="Search by title, ID or category"
                                />
                            </span>
                        </label>
                        <label className="vmp-field">
                            <span>Status</span>
                            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                                <option value="ALL">All statuses</option>
                                {Object.entries(statusLabels).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </label>
                        <label className="vmp-field">
                            <span>Sort by</span>
                            <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                                <option value="status">Status</option>
                                <option value="department">Category</option>
                            </select>
                        </label>
                    </div>

                    {sorted.length === 0 ? (
                        <div className="vmp-empty">
                            <span className="vmp-stat-icon" data-tone="total"><FileText size={22} aria-hidden="true" /></span>
                            {searchTerm || statusFilter !== 'ALL' ? (
                                <>
                                    <h3>No matching proposals</h3>
                                    <p>Try a different search or status.</p>
                                    <button
                                        type="button"
                                        className="vmp-primary"
                                        onClick={() => {
                                            setSearchTerm('');
                                            setStatusFilter('ALL');
                                        }}
                                    >
                                        Clear filters
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h3>No proposals yet</h3>
                                    <p>Your proposals will appear here after you submit them.</p>
                                </>
                            )}
                        </div>
                    ) : view === 'table' ? (
                        <div className="vmp-table-scroll" role="region" aria-label="Proposals table" tabIndex={0}>
                            <table className="vmp-table" aria-labelledby="vmp-results-heading">
                                <thead>
                                    <tr>
                                        <th scope="col">Proposal</th>
                                        <th scope="col">Category</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Submitted</th>
                                        <th scope="col">Last updated</th>
                                        <th scope="col">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sorted.map(proposal => (
                                        <tr key={proposal._id}>
                                            <th scope="row">
                                                <span className="vmp-proposal-title">{getProposalTitle(proposal)}</span>
                                                <span className="vmp-proposal-id">{proposal.applicationId}</span>
                                            </th>
                                            <td>{proposal.department || '—'}</td>
                                            <td><ProposalStatus status={proposal.applicationStatus} /></td>
                                            <td className="vmp-table-date">{formatDate(proposal.createdAt)}</td>
                                            <td className="vmp-table-date">{formatDate(proposal.updatedAt)}</td>
                                            <td>{renderActions(proposal)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="vmp-grid">
                            {sorted.map(proposal => (
                                <article key={proposal._id} className="vmp-card">
                                    <div className="vmp-card-top">
                                        <ProposalStatus status={proposal.applicationStatus} />
                                        {renderActions(proposal)}
                                    </div>
                                    <h3 className="vmp-proposal-title">{getProposalTitle(proposal)}</h3>
                                    <p className="vmp-proposal-id">{proposal.applicationId}</p>
                                    {proposal.department && (
                                        <p className="vmp-category">
                                            <Building2 size={16} aria-hidden="true" />
                                            {proposal.department}
                                        </p>
                                    )}
                                    <dl className="vmp-card-dates">
                                        <div>
                                            <dt>Submitted</dt>
                                            <dd>{formatDate(proposal.createdAt)}</dd>
                                        </div>
                                        <div>
                                            <dt>Last updated</dt>
                                            <dd>{formatDate(proposal.updatedAt)}</dd>
                                        </div>
                                    </dl>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>


            {/* ── Snackbar ── */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>

            {/* ── Delete Confirmation Dialog ── */}
            <Dialog
                open={deleteDialog.open}
                onClose={() => !deleteLoading && setDeleteDialog({ open: false, proposalId: '', proposalTitle: '' })}
                maxWidth="xs"
                fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                <DialogTitle sx={{ background: 'linear-gradient(135deg, #003893, #1B4F72)', color: 'white', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Trash2 size={20} />
                    Delete Proposal
                </DialogTitle>
                <DialogContent sx={{ pt: 3, pb: 1 }}>
                    <DialogContentText sx={{ mb: 2 }}>
                        Are you sure you want to delete <strong>"{deleteDialog.proposalTitle}"</strong>? This action cannot be undone.
                    </DialogContentText>
                    <TextField
                        label="Enter your password to confirm"
                        type="password"
                        fullWidth
                        size="small"
                        value={deletePassword}
                        onChange={e => setDeletePassword(e.target.value)}
                        autoFocus
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Eye size={16} className="text-gray-400" />
                                </InputAdornment>
                            ),
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2, gap: 1 }}>
                    <Button
                        onClick={() => setDeleteDialog({ open: false, proposalId: '', proposalTitle: '' })}
                        disabled={deleteLoading}
                        sx={{ borderRadius: 2, textTransform: 'none' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={confirmDeleteProposal}
                        color="error"
                        variant="contained"
                        disabled={deleteLoading || !deletePassword}
                        startIcon={deleteLoading ? <CircularProgress size={16} /> : <Trash2 size={16} />}
                        sx={{ borderRadius: 2, textTransform: 'none' }}
                    >
                        {deleteLoading ? 'Deleting…' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default ViewMyProposals;
