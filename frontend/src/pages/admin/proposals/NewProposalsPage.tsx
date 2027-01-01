import {
    Alert,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    MenuItem,
    Select,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    Tabs,
    Typography,
} from "@mui/material";
import { Eye, RefreshCw, Search, Trash2 } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ApplicationV2Api from "../../../api/ApplicationV2Api";
import ContactApi from "../../../api/ContactApi";
import { useAlert } from "../../../components/common/AlertContextScreen";

export type V2ProposalTabType =
  | "commercialization"
  | "research-commercialization"
  | "investor-matching"
  | "problem-solving";

interface TabMeta {
  type: V2ProposalTabType;
  label: string;
  statuses: readonly string[];
}

const TAB_CONFIGS: readonly TabMeta[] = [
  {
    type: "commercialization",
    label: "Commercialization (500M LKR)",
    statuses: ["PENDING", "APPROVED", "REJECTED"],
  },
  {
    type: "research-commercialization",
    label: "Research Commercialization (50M LKR)",
    statuses: ["DRAFT", "PENDING", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"],
  },
  {
    type: "investor-matching",
    label: "Investor Matching",
    statuses: ["PENDING", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"],
  },
  {
    type: "problem-solving",
    label: "Problem Solving",
    statuses: ["PENDING", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"],
  },
];

const STATUS_BADGE_MAP: Record<string, { bg: string; color: string; label: string }> = {
  DRAFT: { bg: "#F1F5F9", color: "#475569", label: "Draft" },
  PENDING: { bg: "#FEF3C7", color: "#B45309", label: "Pending" },
  SUBMITTED: { bg: "#E0E7FF", color: "#3730A3", label: "Submitted" },
  UNDER_REVIEW: { bg: "#DBEAFE", color: "#1D4ED8", label: "Under Review" },
  REVIEWED: { bg: "#DBEAFE", color: "#1D4ED8", label: "Reviewed" },
  APPROVED: { bg: "#D1FAE5", color: "#047857", label: "Approved" },
  RESPONDED: { bg: "#D1FAE5", color: "#047857", label: "Responded" },
  REJECTED: { bg: "#FEE2E2", color: "#B91C1C", label: "Rejected" },
};

const pickMultiLang = (val: any, fallback = "—"): string => {
  if (!val) return fallback;
  if (typeof val === "string") return val.trim() || fallback;
  return val.en?.trim() || val.si?.trim() || val.ta?.trim() || fallback;
};

const formatLkr = (val: unknown): string => {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return "—";
  return `LKR ${num.toLocaleString("en-US")}`;
};

interface NormalizedRow {
  _id: string;
  referenceId: string;
  title: string;
  institution: string;
  applicantName: string;
  applicantEmail: string;
  fundingOrMeta: string;
  status: string;
  isOpened: boolean;
  createdAt: string;
  raw: any;
}

const normalizeRow = (type: V2ProposalTabType, item: any): NormalizedRow => {
  const userName =
    item?.userId?.userName ||
    [item?.userId?.firstName, item?.userId?.lastName].filter(Boolean).join(" ") ||
    item?.name ||
    "—";
  const userEmail = item?.userId?.email || item?.email || "";

  if (type === "research-commercialization") {
    const project = item.projectInformation;
    return {
      _id: item._id,
      referenceId: item.applicationId || item._id,
      title: pickMultiLang(project?.projectName, "Untitled Research Commercialization Project"),
      institution: pickMultiLang(project?.applyingInstitutionName),
      applicantName: pickMultiLang(project?.principalInvestigator?.name, userName),
      applicantEmail: project?.principalInvestigator?.email || userEmail,
      fundingOrMeta: formatLkr(item.financialProvisions?.expectedFundingFromNIRDC),
      status: item.applicationStatus || "PENDING",
      isOpened: Boolean(item.isOpenedByAdmin),
      createdAt: item.createdAt || "",
      raw: item,
    };
  }

  if (type === "commercialization") {
    const a1 = item?.sectionA1_projectDetails || {};
    const requested = item?.sectionD_financialProvisionsSummary?.expectedFinancialProvisionFromNIRDC;
    return {
      _id: item._id,
      referenceId: item.applicationId || item._id,
      title: pickMultiLang(a1.projectName, "Untitled Project"),
      institution: pickMultiLang(a1.applyingInstitutionName),
      applicantName: pickMultiLang(a1.principalInvestigator?.name, userName),
      applicantEmail: a1.principalInvestigator?.emailAddress || userEmail,
      fundingOrMeta: formatLkr(requested),
      status: item.applicationStatus || "PENDING",
      isOpened: Boolean(item.isOpenedByAdmin),
      createdAt: item.createdAt || "",
      raw: item,
    };
  }

  if (type === "investor-matching") {
    const cap = item?.investmentProposal?.capitalRequirement || {};
    const currency = cap.requestedCapitalCurrency || "LKR";
    const amountNum = Number(cap.requestedCapitalAmount);
    const capDisplay =
      Number.isFinite(amountNum) && amountNum > 0
        ? `${currency} ${amountNum.toLocaleString("en-US")}`
        : "—";
    return {
      _id: item._id,
      referenceId: item.applicationId || item._id,
      title: pickMultiLang(item?.technologyOverview?.rdTechnologyName, "Untitled Venture"),
      institution: pickMultiLang(item?.applicantProfile?.enterpriseName),
      applicantName: pickMultiLang(
        item?.applicantProfile?.keyContactPersonNameAndDesignation,
        userName
      ),
      applicantEmail: item?.applicantProfile?.emailAndPhone || userEmail,
      fundingOrMeta: capDisplay,
      status: item.applicationStatus || "PENDING",
      isOpened: Boolean(item.isOpenedByAdmin),
      createdAt: item.createdAt || "",
      raw: item,
    };
  }

  if (type === "problem-solving") {
    const val = item?.socioEconomicImpact?.expectedImportSubstitutionValue;
    const curr = item?.socioEconomicImpact?.expectedImportSubstitutionCurrency || "LKR";
    const valNum = Number(val);
    const metaDisplay =
      Number.isFinite(valNum) && valNum > 0
        ? `Sub: ${curr} ${valNum.toLocaleString("en-US")}`
        : "Expediting Issues";

    return {
      _id: item._id,
      referenceId: item.applicationId || item._id,
      title: pickMultiLang(item?.projectOverview?.projectName, "Untitled Problem Solving Project"),
      institution: pickMultiLang(item?.applicantDetails?.organizationName),
      applicantName: pickMultiLang(
        item?.applicantDetails?.contactPersonNameAndDesignation,
        userName
      ),
      applicantEmail: item?.applicantDetails?.email || item?.applicantDetails?.phone || userEmail,
      fundingOrMeta: metaDisplay,
      status: item.applicationStatus || "PENDING",
      isOpened: Boolean(item.isOpenedByAdmin),
      createdAt: item.createdAt || "",
      raw: item,
    };
  }

  // fallback
  return {
    _id: item._id,
    referenceId: `REF-${String(item._id || "").slice(-6).toUpperCase()}`,
    title: "Application Request",
    institution: "Researcher / Partner",
    applicantName: item?.name || "—",
    applicantEmail: item?.email || "",
    fundingOrMeta: "Support",
    status: item?.status || "PENDING",
    isOpened: item?.status !== "PENDING",
    createdAt: item?.createdAt || "",
    raw: item,
  };
};

const NewProposalsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showAlert } = useAlert();

  const initialTabIdx = useMemo(() => {
    const param = searchParams.get("tab") as V2ProposalTabType | null;
    const found = TAB_CONFIGS.findIndex((t) => t.type === param);
    return found >= 0 ? found : 0;
  }, [searchParams]);

  const [tabIndex, setTabIndex] = useState<number>(initialTabIdx);
  const [rowsByTab, setRowsByTab] = useState<Record<V2ProposalTabType, any[]>>({
    commercialization: [],
    "research-commercialization": [],
    "investor-matching": [],
    "problem-solving": [],
  });
  const [fetchedTabs, setFetchedTabs] = useState<Record<V2ProposalTabType, boolean>>({
    commercialization: false,
    "research-commercialization": false,
    "investor-matching": false,
    "problem-solving": false,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<NormalizedRow | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  // Problem solving detail modal
  const [inquiryModalItem, setInquiryModalItem] = useState<NormalizedRow | null>(null);

  const activeConfig = TAB_CONFIGS[tabIndex];
  const activeType = activeConfig.type;

  const fetchTabData = useCallback(async (type: V2ProposalTabType) => {
    setLoading(true);
    setError("");
    try {
      let data: any[] = [];
      if (type === "research-commercialization") {
        const res = await ApplicationV2Api.getAllResearchCommercializationApplications();
        data = Array.isArray(res?.data) ? res.data : [];
      } else if (type === "commercialization") {
        const res = await ApplicationV2Api.getAllCommercializationApplications();
        data = Array.isArray(res?.data) ? res.data : [];
      } else if (type === "investor-matching") {
        const res = await ApplicationV2Api.getAllInvestorMatchingApplications();
        data = Array.isArray(res?.data) ? res.data : [];
      } else if (type === "problem-solving") {
        const res = await ApplicationV2Api.getAllProblemSolvingApplications();
        data = Array.isArray(res?.data) ? res.data : [];
      } else {
        const res = await ContactApi.getInquiries();
        const allInquiries = Array.isArray(res?.data) ? res.data : [];
        data = allInquiries.filter((inq: any) =>
          String(inq?.subject || "").toLowerCase().includes("[problem solving]")
        );
      }

      setRowsByTab((prev) => ({ ...prev, [type]: data }));
      setFetchedTabs((prev) => ({ ...prev, [type]: true }));
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Failed to load proposals.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!fetchedTabs[activeType]) {
      fetchTabData(activeType);
    }
  }, [activeType, fetchedTabs, fetchTabData]);

  const handleTabChange = (_: React.SyntheticEvent, nextIdx: number) => {
    setTabIndex(nextIdx);
    setPage(0);
    setStatusFilter("ALL");
    setSearchTerm("");
    setError("");
    setSearchParams({ tab: TAB_CONFIGS[nextIdx].type }, { replace: true });
  };

  const normalizedRows = useMemo(
    () => (rowsByTab[activeType] || []).map((item) => normalizeRow(activeType, item)),
    [rowsByTab, activeType]
  );

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return normalizedRows.filter((row) => {
      if (statusFilter !== "ALL" && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.referenceId.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q) ||
        row.institution.toLowerCase().includes(q) ||
        row.applicantName.toLowerCase().includes(q) ||
        row.applicantEmail.toLowerCase().includes(q)
      );
    });
  }, [normalizedRows, searchTerm, statusFilter]);

  const paginatedRows = useMemo(
    () => filteredRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filteredRows, page, rowsPerPage]
  );

  const handleStatusChange = async (rowId: string, nextStatus: string) => {
    setUpdatingId(rowId);
    try {
      if (activeType === "research-commercialization") {
        await ApplicationV2Api.updateResearchCommercializationStatus(rowId, nextStatus);
      } else if (activeType === "commercialization") {
        await ApplicationV2Api.updateCommercializationStatus(rowId, nextStatus);
      } else if (activeType === "investor-matching") {
        await ApplicationV2Api.updateInvestorMatchingStatus(rowId, nextStatus);
      } else if (activeType === "problem-solving") {
        await ApplicationV2Api.updateProblemSolvingStatus(rowId, nextStatus);
      } else {
        await ContactApi.updateInquiryStatus(rowId, nextStatus as any);
      }

      setRowsByTab((prev) => ({
        ...prev,
        [activeType]: prev[activeType].map((item) =>
          item._id === rowId
            ? activeType === "problem-solving"
              ? { ...item, status: nextStatus }
              : { ...item, applicationStatus: nextStatus }
            : item
        ),
      }));

      if (inquiryModalItem?._id === rowId) {
        setInquiryModalItem((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }

      showAlert(`Status updated to ${nextStatus}`, "success");
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Failed to update status.";
      showAlert(msg, "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (activeType === "research-commercialization") {
        await ApplicationV2Api.deleteResearchCommercializationApplication(deleteTarget._id);
      } else if (activeType === "commercialization") {
        await ApplicationV2Api.deleteCommercializationApplication(deleteTarget._id);
      } else if (activeType === "investor-matching") {
        await ApplicationV2Api.deleteInvestorMatchingApplication(deleteTarget._id);
      } else if (activeType === "problem-solving") {
        await ApplicationV2Api.deleteProblemSolvingApplication(deleteTarget._id);
      } else {
        await ContactApi.deleteInquiry(deleteTarget._id);
      }

      setRowsByTab((prev) => ({
        ...prev,
        [activeType]: prev[activeType].filter((item) => item._id !== deleteTarget._id),
      }));
      showAlert("Application deleted successfully.", "success");
      setDeleteTarget(null);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Failed to delete application.";
      showAlert(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const unreadCount = normalizedRows.filter((r) => !r.isOpened).length;
  const pendingCount = normalizedRows.filter((r) => r.status === "PENDING").length;
  const approvedCount = normalizedRows.filter(
    (r) => r.status === "APPROVED" || r.status === "RESPONDED"
  ).length;
  const rejectedCount = normalizedRows.filter((r) => r.status === "REJECTED").length;

  return (
    <Box sx={{ maxWidth: 1500, mx: "auto" }}>
      {/* Header */}
      <Box
        className="admin-page-heading"
        mb={2.5}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
      >
        <Box>
          <Typography component="h1" className="admin-page-title" variant="h4" fontWeight={700} color="#003893" sx={{ mb: 0.4 }}>
            Manage Manage New Proposals
          </Typography>
          <Typography className="admin-page-subtitle" variant="body2" color="text.secondary">
            Review submitted applications by programme.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RefreshCw size={15} />}
          onClick={() => fetchTabData(activeType)}
          disabled={loading}
          sx={{
            borderColor: "#003893",
            color: "#003893",
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          Refresh
        </Button>
      </Box>

      {/* Tabs + Filters */}
      <Box
        mb={2.5}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tabs
          value={tabIndex}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
          sx={{
            "& .MuiTab-root": { textTransform: "none", fontWeight: 600, fontSize: "0.9rem" },
          }}
        >
          {TAB_CONFIGS.map((cfg) => (
            <Tab key={cfg.type} label={cfg.label} />
          ))}
        </Tabs>

        <div className="flex flex-wrap items-center gap-2.5 pb-1.5">
          <Select
            size="small"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            sx={{ minWidth: 150, fontSize: "0.85rem", bgcolor: "white" }}
          >
            <MenuItem value="ALL">All Statuses</MenuItem>
            {activeConfig.statuses.map((st) => (
              <MenuItem key={st} value={st}>
                {STATUS_BADGE_MAP[st]?.label || st}
              </MenuItem>
            ))}
          </Select>

          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search ID, title, applicant..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0);
              }}
              className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#003893]/20 focus:border-[#003893]"
              style={{ minWidth: 240 }}
            />
          </div>
        </div>
      </Box>

      {/* Summary Stats */}
      <Box mb={2.5} display="flex" gap={1.5} flexWrap="wrap">
        {[
          { label: "Total", count: normalizedRows.length, color: "#003893", bg: "rgba(0,56,147,0.06)" },
          { label: "Unread / New", count: unreadCount, color: "#7C3AED", bg: "rgba(124,58,237,0.07)" },
          { label: "Pending", count: pendingCount, color: "#D97706", bg: "rgba(217,119,6,0.08)" },
          {
            label: activeType === "problem-solving" ? "Responded" : "Approved",
            count: approvedCount,
            color: "#059669",
            bg: "rgba(5,150,105,0.08)",
          },
          ...(activeType !== "problem-solving"
            ? [{ label: "Rejected", count: rejectedCount, color: "#DC2626", bg: "rgba(220,38,38,0.08)" }]
            : []),
        ].map((stat) => (
          <Box
            key={stat.label}
            sx={{
              flex: "1 1 130px",
              background: stat.bg,
              border: `1px solid ${stat.color}22`,
              borderRadius: "10px",
              px: 2,
              py: 1.2,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: stat.color,
                flexShrink: 0,
              }}
            />
            <Box>
              <Typography
                sx={{
                  fontSize: "0.68rem",
                  color: "text.secondary",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                {stat.label}
              </Typography>
              <Typography
                sx={{ fontSize: "1.15rem", fontWeight: 700, color: stat.color, lineHeight: 1.2 }}
              >
                {stat.count}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {/* Table Card */}
      <Card
        elevation={0}
        sx={{ border: "1px solid #E5E7EB", borderRadius: 2, overflow: "hidden" }}
      >
        {loading ? (
          <Box py={10} textAlign="center">
            <CircularProgress size={42} sx={{ color: "#003893" }} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Loading applications...
            </Typography>
          </Box>
        ) : error ? (
          <Box p={4}>
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
            <Button variant="contained" onClick={() => fetchTabData(activeType)}>
              Retry
            </Button>
          </Box>
        ) : filteredRows.length === 0 ? (
          <Box py={10} textAlign="center">
            <Typography variant="h6" color="text.secondary" fontWeight={600}>
              No proposals found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {searchTerm || statusFilter !== "ALL"
                ? "Try clearing your search or status filter."
                : "Submitted applications for this category will appear here."}
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                    <TableCell sx={{ fontWeight: 700, py: 1.5 }}>Application ID</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Project / Venture / Subject</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Applicant & Institution</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Funding / Info</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Submitted</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedRows.map((row) => {
                    const badge = STATUS_BADGE_MAP[row.status] || {
                      bg: "#F3F4F6",
                      color: "#374151",
                      label: row.status,
                    };
                    return (
                      <TableRow
                        key={row._id}
                        hover
                        sx={{
                          bgcolor: !row.isOpened ? "rgba(0, 56, 147, 0.02)" : "inherit",
                        }}
                      >
                        <TableCell sx={{ py: 1.5 }}>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#003893]">
                              {row.referenceId}
                            </span>
                            {!row.isOpened && (
                              <Chip
                                label="New"
                                size="small"
                                sx={{
                                  height: 18,
                                  fontSize: "0.65rem",
                                  fontWeight: 700,
                                  bgcolor: "#EDE9FE",
                                  color: "#6D28D9",
                                }}
                              />
                            )}
                          </div>
                        </TableCell>

                        <TableCell sx={{ maxWidth: 280 }}>
                          <Typography variant="body2" fontWeight={600} noWrap title={row.title}>
                            {row.title}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ maxWidth: 250 }}>
                          <Typography variant="body2" fontWeight={500} noWrap>
                            {row.applicantName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap display="block">
                            {row.institution}
                            {row.applicantEmail ? ` • ${row.applicantEmail}` : ""}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" fontWeight={600} color="text.primary">
                            {row.fundingOrMeta}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="caption" color="text.secondary">
                            {row.createdAt
                              ? new Date(row.createdAt).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })
                              : "—"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Select
                            size="small"
                            value={row.status}
                            disabled={updatingId === row._id}
                            onChange={(e) => handleStatusChange(row._id, e.target.value)}
                            sx={{
                              minWidth: 138,
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              bgcolor: badge.bg,
                              color: badge.color,
                              borderRadius: "8px",
                              "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "transparent",
                              },
                              "& .MuiSelect-select": {
                                py: 0.6,
                                px: 1.5,
                              },
                            }}
                          >
                            {activeConfig.statuses.map((st) => (
                              <MenuItem key={st} value={st} sx={{ fontSize: "0.8rem" }}>
                                {STATUS_BADGE_MAP[st]?.label || st}
                              </MenuItem>
                            ))}
                          </Select>
                        </TableCell>

                        <TableCell align="right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Eye size={14} />}
                              onClick={() => {
                                navigate(`/admin/new-proposals/${activeType}/${row._id}`);
                              }}
                              sx={{
                                textTransform: "none",
                                fontSize: "0.75rem",
                                fontWeight: 600,
                                borderColor: "#D1D5DB",
                                color: "#111827",
                              }}
                            >
                              View
                            </Button>

                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => setDeleteTarget(row)}
                              sx={{
                                minWidth: 34,
                                px: 1,
                              }}
                              title="Delete application"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={filteredRows.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
            />
          </>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <DialogTitle>Delete Proposal?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete{" "}
            <strong>{deleteTarget?.referenceId}</strong> ({deleteTarget?.title})? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained" disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Problem Solving Detail Modal */}
      <Dialog
        open={Boolean(inquiryModalItem)}
        onClose={() => setInquiryModalItem(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#003893" }}>
          {inquiryModalItem?.title} ({inquiryModalItem?.referenceId})
        </DialogTitle>
        <DialogContent dividers>
          {inquiryModalItem && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-gray-50 p-3 rounded-lg">
                <div>
                  <span className="text-gray-500 block text-xs">Applicant</span>
                  <strong>{inquiryModalItem.applicantName}</strong>
                </div>
                <div>
                  <span className="text-gray-500 block text-xs">Email</span>
                  <strong>{inquiryModalItem.applicantEmail}</strong>
                </div>
              </div>
              <div>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  SUBMISSION DETAILS
                </Typography>
                <pre className="mt-1.5 whitespace-pre-wrap font-sans text-sm text-gray-800 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  {inquiryModalItem.raw?.message}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInquiryModalItem(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NewProposalsPage;
