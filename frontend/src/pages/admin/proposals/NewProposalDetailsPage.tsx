import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    MenuItem,
    Select,
    Typography,
} from "@mui/material";
import { ArrowLeft, CheckCircle2, ExternalLink, FileText, Trash2, XCircle } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ApplicationV2Api from "../../../api/ApplicationV2Api";
import { useAlert } from "../../../components/common/AlertContextScreen";
import "../../user/proposals/my-proposals/ViewMyProposals.css";
import "./UserProposalDetails.css";

const STATUS_OPTIONS_BY_TYPE: Record<string, string[]> = {
  commercialization: ["PENDING", "APPROVED", "REJECTED"],
  "research-commercialization": ["DRAFT", "PENDING", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"],
  rnd: ["PENDING", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"],
  "investor-matching": ["PENDING", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"],
  "problem-solving": ["PENDING", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"],
};

const TYPE_TITLE: Record<string, string> = {
  commercialization: "Commercialization Application (Up to 500M LKR)",
  "research-commercialization": "Research Commercialization Application",
  rnd: "R&D Financial Assistance Application (Up to 50M LKR)",
  "investor-matching": "Investor-Researcher Matching Application",
  "problem-solving": "Problem Solving & Expediting Issues Application",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

const formatMultiLang = (val: any): string => {
  if (!val) return "—";
  if (typeof val === "string") return val.trim() || "—";
  const parts = [
    val.en?.trim() ? val.en.trim() : null,
    val.si?.trim() && val.si.trim() !== val.en?.trim() ? `SI: ${val.si.trim()}` : null,
    val.ta?.trim() && val.ta.trim() !== val.en?.trim() ? `TA: ${val.ta.trim()}` : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" | ") : "—";
};

const formatNumber = (val: any, prefix = "LKR"): string => {
  if (val === undefined || val === null || val === "") return "—";
  const n = Number(val);
  if (!Number.isFinite(n)) return String(val);
  return prefix ? `${prefix} ${n.toLocaleString("en-US")}` : n.toLocaleString("en-US");
};

const formatDate = (val: any): string => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const humanizeKey = (key: string): string =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const InfoItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <dl className="vmp-detail-field bg-slate-50 rounded-lg p-3 border border-slate-100">
    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">{label}</dt>
    <dd className="text-sm font-medium text-slate-900 break-words">{value ?? "—"}</dd>
  </dl>
);

const BooleanRow: React.FC<{ label: string; checked?: boolean }> = ({ label, checked }) => (
  <div className="vmp-detail-check flex items-center justify-between gap-3 py-2 px-3 rounded-lg border border-slate-100 bg-white">
    <span className="vmp-detail-muted text-xs sm:text-sm text-slate-700">{label}</span>
    {checked ? (
      <span className="vmp-detail-yes inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
        <CheckCircle2 size={13} /> Yes
      </span>
    ) : (
      <span className="vmp-detail-no inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
        <XCircle size={13} /> No
      </span>
    )}
  </div>
);

const FileLinkCard: React.FC<{ label: string; url?: string | null; isProvided?: boolean }> = ({
  label,
  url,
  isProvided,
}) => (
  <div className="vmp-detail-file flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-white">
    <div className="flex items-center gap-2.5 min-w-0">
      <FileText size={16} aria-hidden="true" className="vmp-detail-file-icon text-[#003893] shrink-0" />
      <div className="min-w-0">
        <p className="vmp-detail-file-name text-xs sm:text-sm font-semibold text-slate-800 truncate">{label}</p>
        <p className="text-[11px] text-slate-500">
          {url ? "File uploaded" : isProvided ? "Marked as provided (no file)" : "Not provided"}
        </p>
      </div>
    </div>
    {url && (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${label} in a new tab`}
        className="vmp-detail-file-link inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#003893] hover:bg-[#00286b] text-white text-xs font-semibold shrink-0 transition-colors"
      >
        Open <ExternalLink size={12} />
      </a>
    )}
  </div>
);

const SectionBlock: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <Card component="section" className="vmp-detail-section" elevation={0} sx={{ border: "1px solid #E5E7EB", borderRadius: 2.5, mb: 3 }}>
    <CardContent className="vmp-detail-section-content" sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Typography component="h2" className="vmp-detail-section-title" variant="h6" fontWeight={700} color="#003893" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Divider sx={{ mb: 2.5 }} />
      {children}
    </CardContent>
  </Card>
);

const UserProposalLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="vmp vmp-detail">
    <div className="vmp-container">{children}</div>
  </div>
);

const researchCommercializationSections = [
  ["projectInformation", "Project information"],
  ["minimumEligibility", "Minimum eligibility"],
  ["technicalEvaluationDocuments", "Technical evaluation documents"],
  ["financialProvisions", "Financial provisions"],
  ["financialMarketingDocuments", "Financial and marketing documents"],
] as const;

const ResearchCommercializationFields = ({
  fields,
  currency,
}: {
  fields: Record<string, unknown>;
  currency: boolean;
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
    {Object.entries(fields).map(([key, value]) => {
      const label = humanizeKey(key);
      if (typeof value === "boolean") {
        return <BooleanRow key={key} label={label} checked={value} />;
      }
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const field = value as Record<string, unknown>;
        if ("isProvided" in field || "fileUrl" in field || "additionalFileUrls" in field) {
          const urls = [field.fileUrl, ...(Array.isArray(field.additionalFileUrls) ? field.additionalFileUrls : [])]
            .filter((url): url is string => typeof url === "string" && /^(https?:\/\/|\/(?!\/))/i.test(url));
          return (
            <div key={key} className="space-y-2">
              <FileLinkCard
                label={label}
                url={urls[0]}
                isProvided={field.isProvided === true}
              />
              {field.isApplicable === false && <p className="vmp-detail-muted text-sm">Not applicable</p>}
              {urls.slice(1).map((url, index) => (
                <FileLinkCard key={index} label={`${label} · additional file ${index + 1}`} url={url} />
              ))}
            </div>
          );
        }
        if (["en", "si", "ta"].some(language => language in field) || Object.keys(field).length === 0) {
          return <InfoItem key={key} label={label} value={formatMultiLang(field)} />;
        }
        return (
          <div key={key} className="md:col-span-2 vmp-detail-group rounded-lg border p-3 space-y-2">
            <h3 className="vmp-detail-subheading font-bold">{label}</h3>
            <ResearchCommercializationFields fields={field} currency={currency} />
          </div>
        );
      }
      const display = currency ? formatNumber(value)
        : typeof value === "string" && /^[A-Z0-9]+(?:_[A-Z0-9]+)+$/.test(value)
          ? humanizeKey(value.toLowerCase())
          : typeof value === "string" || typeof value === "number" ? value : "—";
      return <InfoItem key={key} label={label} value={display || "—"} />;
    })}
  </div>
);

interface NewProposalDetailsPageProps {
  isUserView?: boolean;
}

const NewProposalDetailsPage: React.FC<NewProposalDetailsPageProps> = ({ isUserView = false }) => {
  const { type = "", id = "" } = useParams<{ type: string; id: string }>();
  const navigate = useNavigate();
  const { showAlert } = useAlert();
  const backPath = isUserView ? "/view-my-proposals" : `/admin/new-proposals?tab=${type}`;
  const backLabel = isUserView ? "Back to My Proposals" : "Back to Manage Manage New Proposals";
  const userBackButton = (
    <button type="button" className="vmp-detail-back" onClick={() => navigate(backPath)}>
      <ArrowLeft size={17} aria-hidden="true" /> Back to My Proposals
    </button>
  );

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);

  const loadProposal = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let res: any;
      if (type === "research-commercialization") {
        res = await ApplicationV2Api.getResearchCommercializationApplicationById(id);
      } else if (type === "commercialization") {
        res = await ApplicationV2Api.getCommercializationApplicationById(id);
      } else if (type === "rnd") {
        res = await ApplicationV2Api.getRndApplicationById(id);
      } else if (type === "investor-matching") {
        res = await ApplicationV2Api.getInvestorMatchingApplicationById(id);
      } else if (type === "problem-solving") {
        res = await ApplicationV2Api.getProblemSolvingApplicationById(id);
      } else {
        throw new Error("Unsupported proposal type.");
      }
      setData(res?.data || null);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to load proposal details.");
    } finally {
      setLoading(false);
    }
  }, [type, id]);

  useEffect(() => {
    loadProposal();
  }, [loadProposal]);

  const handleStatusUpdate = async (nextStatus: string) => {
    setUpdatingStatus(true);
    try {
      if (type === "research-commercialization") {
        await ApplicationV2Api.updateResearchCommercializationStatus(id, nextStatus);
      } else if (type === "commercialization") {
        await ApplicationV2Api.updateCommercializationStatus(id, nextStatus);
      } else if (type === "rnd") {
        await ApplicationV2Api.updateRndStatus(id, nextStatus);
      } else if (type === "investor-matching") {
        await ApplicationV2Api.updateInvestorMatchingStatus(id, nextStatus);
      } else if (type === "problem-solving") {
        await ApplicationV2Api.updateProblemSolvingStatus(id, nextStatus);
      }
      setData((prev: any) => (prev ? { ...prev, applicationStatus: nextStatus } : prev));
      showAlert(`Application status updated to ${nextStatus}`, "success");
    } catch (err: any) {
      showAlert(err?.response?.data?.message || "Failed to update status", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (type === "research-commercialization") {
        await ApplicationV2Api.deleteResearchCommercializationApplication(id);
      } else if (type === "commercialization") {
        await ApplicationV2Api.deleteCommercializationApplication(id);
      } else if (type === "rnd") {
        await ApplicationV2Api.deleteRndApplication(id);
      } else if (type === "investor-matching") {
        await ApplicationV2Api.deleteInvestorMatchingApplication(id);
      } else if (type === "problem-solving") {
        await ApplicationV2Api.deleteProblemSolvingApplication(id);
      }
      showAlert("Application deleted successfully.", "success");
      navigate(`/admin/new-proposals?tab=${type}`, { replace: true });
    } catch (err: any) {
      showAlert(err?.response?.data?.message || "Failed to delete application", "error");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    if (isUserView) {
      return (
        <UserProposalLayout>
          {userBackButton}
          <div className="vmp-detail-state" role="status">
            <CircularProgress size={32} color="inherit" aria-hidden="true" />
            <p>Loading proposal details…</p>
          </div>
        </UserProposalLayout>
      );
    }
    return (
      <Box py={12} textAlign="center">
        <CircularProgress size={44} sx={{ color: "#003893" }} />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Loading proposal details...
        </Typography>
      </Box>
    );
  }

  if (error || !data) {
    if (isUserView) {
      return (
        <UserProposalLayout>
          {userBackButton}
          <div className="vmp-detail-state">
            <h1>Proposal details unavailable</h1>
            <Alert severity="error">{error || "Proposal not found."}</Alert>
          </div>
        </UserProposalLayout>
      );
    }
    return (
      <Box p={4} maxWidth={700} mx="auto">
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || "Proposal not found."}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate(backPath)}
        >
          {backLabel}
        </Button>
      </Box>
    );
  }

  const statusOptions = STATUS_OPTIONS_BY_TYPE[type] || ["PENDING", "APPROVED", "REJECTED"];
  const status = data.applicationStatus || "PENDING";
  const userObj = data.userId || {};
  const accountDetails = (
    <>
      <InfoItem label="Account Holder" value={userObj.userName || `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim() || "—"} />
      <InfoItem label="Account Email" value={userObj.email || "—"} />
      <InfoItem label="Mobile" value={userObj.mobile || "—"} />
      <InfoItem label="Submitted Date" value={formatDate(data.createdAt)} />
    </>
  );

  const content = (
    <>
      {isUserView ? (
        <>
          {userBackButton}
          <header className="vmp-header vmp-detail-header">
            <div>
              <h1>{TYPE_TITLE[type] || "Proposal details"}</h1>
              {data.applicationId && <p className="vmp-proposal-id">{data.applicationId}</p>}
            </div>
            <span className="vmp-status" data-status={status}>
              <span className="sr-only">Status: </span>
              {STATUS_LABELS[status] || humanizeKey(status)}
            </span>
          </header>
          <section className="vmp-detail-summary" aria-labelledby="proposal-summary-heading">
            <h2 id="proposal-summary-heading">Submission summary</h2>
            <div className="vmp-detail-summary-fields">{accountDetails}</div>
          </section>
        </>
      ) : (
        <>
          <header className="admin-page-heading admin-detail-heading">
            <h1 className="admin-page-title">{TYPE_TITLE[type] || "Proposal details"}</h1>
            {data.applicationId && <p className="admin-page-subtitle">{data.applicationId}</p>}
          </header>
          {/* Top Action Bar */}
          <Box
            mb={3}
            display="flex"
            flexWrap="wrap"
            justifyContent="space-between"
            alignItems="center"
            gap={2}
          >
            <Button
              variant="outlined"
              size="small"
              startIcon={<ArrowLeft size={16} />}
              onClick={() => navigate(backPath)}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {backLabel}
            </Button>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-gray-500">Status:</span>
                <Select
                  size="small"
                  value={status}
                  disabled={updatingStatus}
                  onChange={(e) => handleStatusUpdate(e.target.value)}
                  sx={{ minWidth: 155, bgcolor: "white", fontWeight: 600, fontSize: "0.85rem" }}
                >
                  {statusOptions.map((st) => (
                    <MenuItem key={st} value={st}>
                      {st}
                    </MenuItem>
                  ))}
                </Select>
              </div>

              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<Trash2 size={15} />}
                onClick={() => setDeleteDialogOpen(true)}
                sx={{ textTransform: "none", fontWeight: 600 }}
              >
                Delete
              </Button>
            </div>
          </Box>

          {/* Header Summary Card */}
          <section className="vmp-detail-summary" aria-labelledby="admin-proposal-summary">
            <h2 id="admin-proposal-summary">Submission summary</h2>
            <div className="vmp-detail-summary-fields">{accountDetails}</div>
          </section>
        </>
      )}

      {type === "research-commercialization" && researchCommercializationSections.map(([key, title]) => (
        <SectionBlock key={key} title={title}>
          {data[key] && Object.keys(data[key]).length ? (
            <ResearchCommercializationFields fields={data[key]} currency={key === "financialProvisions"} />
          ) : <p className="vmp-detail-muted text-sm">No information provided.</p>}
        </SectionBlock>
      ))}

      {/* TYPE 1: COMMERCIALIZATION (500M) */}
      {type === "commercialization" && (
        <>
          <SectionBlock title="Section A1 - Project & Institution Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <InfoItem label="Project Name" value={formatMultiLang(data.sectionA1_projectDetails?.projectName)} />
              <InfoItem label="Applying Institution" value={formatMultiLang(data.sectionA1_projectDetails?.applyingInstitutionName)} />
              <InfoItem label="Brief Description" value={formatMultiLang(data.sectionA1_projectDetails?.briefDescriptionOfInnovation)} />
              <InfoItem label="Institution Address" value={formatMultiLang(data.sectionA1_projectDetails?.institutionAddress)} />
              <InfoItem label="Implementation Location" value={formatMultiLang(data.sectionA1_projectDetails?.projectImplementationLocation)} />
              <InfoItem
                label="Institution Nature"
                value={
                  Object.entries(data.sectionA1_projectDetails?.institutionNature || {})
                    .filter(([k, v]) => v === true && k.startsWith("is"))
                    .map(([k]) => humanizeKey(k.replace(/^is/, "")))
                    .join(", ") || "—"
                }
              />
              <InfoItem label="Business Reg No" value={data.sectionA1_projectDetails?.businessRegistrationNumber || "—"} />
              <InfoItem label="TIN" value={data.sectionA1_projectDetails?.taxIdentificationNumber || "—"} />
              <InfoItem label="Guidelines Confirmed" value={data.isReadGuidelines ? "Yes" : "No"} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 bg-white space-y-2">
                <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Principal Investigator</p>
                <p className="text-sm"><strong>Name:</strong> {formatMultiLang(data.sectionA1_projectDetails?.principalInvestigator?.name)}</p>
                <p className="text-sm"><strong>Designation:</strong> {formatMultiLang(data.sectionA1_projectDetails?.principalInvestigator?.designation)}</p>
                <p className="text-sm"><strong>Tel:</strong> {data.sectionA1_projectDetails?.principalInvestigator?.telephoneNumber || "—"}</p>
                <p className="text-sm"><strong>Email:</strong> {data.sectionA1_projectDetails?.principalInvestigator?.emailAddress || "—"}</p>
              </div>
              <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 bg-white space-y-2">
                <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Coordinating Officer</p>
                <p className="text-sm"><strong>Name:</strong> {formatMultiLang(data.sectionA1_projectDetails?.applicationCoordinatingOfficer?.name)}</p>
                <p className="text-sm"><strong>Designation:</strong> {formatMultiLang(data.sectionA1_projectDetails?.applicationCoordinatingOfficer?.designation)}</p>
                <p className="text-sm"><strong>Tel:</strong> {data.sectionA1_projectDetails?.applicationCoordinatingOfficer?.telephoneNumber || "—"}</p>
                <p className="text-sm"><strong>Email:</strong> {data.sectionA1_projectDetails?.applicationCoordinatingOfficer?.emailAddress || "—"}</p>
              </div>
            </div>
          </SectionBlock>

          <SectionBlock title="Section B & C - TRL Qualifications & Documents Checklist">
            <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">TRL & Minimum Qualifications</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-5">
              {Object.entries(data.sectionB_trlAndMinimumQualifications || {}).map(([k, v]) => (
                <BooleanRow key={k} label={humanizeKey(k)} checked={Boolean(v)} />
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(data.sectionC_documentsChecklist || {}).map(([groupKey, items]: [string, any]) => (
                <div key={groupKey} className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                  <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase mb-2">{humanizeKey(groupKey)}</p>
                  {Object.entries(items || {}).map(([itemKey, itemVal]) => (
                    <BooleanRow key={itemKey} label={humanizeKey(itemKey)} checked={Boolean(itemVal)} />
                  ))}
                </div>
              ))}
            </div>
          </SectionBlock>

          <SectionBlock title="Section D & E - Financial Summary & Milestone Disbursement Plan">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">
              <InfoItem label="Total Estimated Cost" value={formatNumber(data.sectionD_financialProvisionsSummary?.totalEstimatedProjectCost)} />
              <InfoItem label="Requested from NIRDC" value={formatNumber(data.sectionD_financialProvisionsSummary?.expectedFinancialProvisionFromNIRDC)} />
              <InfoItem label="Other Sources" value={formatNumber(data.sectionD_financialProvisionsSummary?.provisionsFromOtherSources)} />
              <InfoItem label="Applicant Contribution" value={formatNumber(data.sectionD_financialProvisionsSummary?.applicantInstitutionContribution)} />
            </div>

            <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">Milestone Tranches</p>
            <div className="space-y-2.5">
              {(data.sectionE_milestoneDisbursementPlan || []).map((t: any, idx: number) => (
                <div key={idx} className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                  <div className="flex flex-wrap justify-between gap-2 mb-1.5">
                    <span className="vmp-detail-subheading text-sm font-bold text-[#003893]">{formatMultiLang(t.trancheNumber)}</span>
                    <span className="vmp-detail-muted text-xs font-bold text-slate-700">
                      {t.expectedFundPercentage ?? 0}% • {formatNumber(t.maximumAmount)}
                    </span>
                  </div>
                  <p className="vmp-detail-muted text-xs sm:text-sm text-slate-700">{formatMultiLang(t.milestonesAndExpectedKPIs)}</p>
                </div>
              ))}
            </div>
          </SectionBlock>

          <SectionBlock title="Section F - Declarations & Uploaded Supporting Documents">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 space-y-1.5">
                <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Principal Investigator Declaration</p>
                <p className="text-sm"><strong>Name:</strong> {formatMultiLang(data.sectionF_declarationsAndSignatures?.principalInvestigatorDeclaration?.name)}</p>
                <p className="text-sm"><strong>Designation:</strong> {formatMultiLang(data.sectionF_declarationsAndSignatures?.principalInvestigatorDeclaration?.designation)}</p>
                <p className="text-sm"><strong>Signed:</strong> {data.sectionF_declarationsAndSignatures?.principalInvestigatorDeclaration?.isSigned ? "Confirmed" : "No"}</p>
                <p className="text-sm"><strong>Date:</strong> {formatDate(data.sectionF_declarationsAndSignatures?.principalInvestigatorDeclaration?.dateSigned)}</p>
              </div>
              <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 space-y-1.5">
                <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Head of Institution Approval</p>
                <p className="text-sm"><strong>Name:</strong> {formatMultiLang(data.sectionF_declarationsAndSignatures?.headOfInstitutionApproval?.name)}</p>
                <p className="text-sm"><strong>Designation:</strong> {formatMultiLang(data.sectionF_declarationsAndSignatures?.headOfInstitutionApproval?.designation)}</p>
                <p className="text-sm"><strong>Signed & Sealed:</strong> {data.sectionF_declarationsAndSignatures?.headOfInstitutionApproval?.isSignedAndSealed ? "Confirmed" : "No"}</p>
                <p className="text-sm"><strong>Date:</strong> {formatDate(data.sectionF_declarationsAndSignatures?.headOfInstitutionApproval?.dateSigned)}</p>
              </div>
            </div>

            <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">Uploaded Documents</p>
            {(data.requiredDocuments || []).length === 0 ? (
              <p className="vmp-detail-muted text-sm text-slate-500">No documents uploaded.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.requiredDocuments.map((doc: any, idx: number) => (
                  <FileLinkCard
                    key={idx}
                    label={formatMultiLang(doc.documentType)}
                    url={doc.fileUrl}
                    isProvided
                  />
                ))}
              </div>
            )}
          </SectionBlock>
        </>
      )}

      {/* TYPE 2: R&D APPLICATION (50M) */}
      {type === "rnd" && (
        <>
          <SectionBlock title="Project Details & Personnel">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <InfoItem label="Project Category" value={data.projectDetails?.projectCategory || "—"} />
              <InfoItem label="Project Name" value={formatMultiLang(data.projectDetails?.projectName)} />
              <InfoItem label="Innovation Description" value={formatMultiLang(data.projectDetails?.innovationDescription)} />
              <InfoItem label="Institution Type" value={data.projectDetails?.institutionType || "—"} />
              <InfoItem label="Institution Name" value={formatMultiLang(data.projectDetails?.institutionName)} />
              <InfoItem label="Institution Address" value={formatMultiLang(data.projectDetails?.institutionAddress)} />
              <InfoItem label="Implementation Location" value={formatMultiLang(data.projectDetails?.implementationLocation)} />
              <InfoItem label="Business Reg / TIN" value={`${data.projectDetails?.businessRegistrationNumber || "—"} / ${data.projectDetails?.taxIdentificationNumber || "—"}`} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 space-y-1.5">
                <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Principal Investigator</p>
                <p className="text-sm"><strong>Name:</strong> {formatMultiLang(data.personnel?.principalInvestigator?.name)}</p>
                <p className="text-sm"><strong>Designation:</strong> {formatMultiLang(data.personnel?.principalInvestigator?.designation)}</p>
                <p className="text-sm"><strong>Phone:</strong> {data.personnel?.principalInvestigator?.phone || "—"}</p>
                <p className="text-sm"><strong>Email:</strong> {data.personnel?.principalInvestigator?.email || "—"}</p>
              </div>
              <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 space-y-1.5">
                <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Coordinating Officer</p>
                <p className="text-sm"><strong>Name:</strong> {formatMultiLang(data.personnel?.coordinatingOfficer?.name)}</p>
                <p className="text-sm"><strong>Designation:</strong> {formatMultiLang(data.personnel?.coordinatingOfficer?.designation)}</p>
                <p className="text-sm"><strong>Phone:</strong> {data.personnel?.coordinatingOfficer?.phone || "—"}</p>
                <p className="text-sm"><strong>Email:</strong> {data.personnel?.coordinatingOfficer?.email || "—"}</p>
              </div>
            </div>
          </SectionBlock>

          <SectionBlock title="Technical & Financial Documents">
            <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">Technical Documents</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-5">
              {Object.entries(data.documents?.technical || {}).map(([key, doc]: [string, any]) => {
                if (key === "prototypesMedia") {
                  return (doc?.fileUrls || []).map((url: string, idx: number) => (
                    <FileLinkCard
                      key={`${key}-${idx}`}
                      label={`Prototypes Media #${idx + 1}`}
                      url={url}
                      isProvided={doc.isProvided}
                    />
                  ));
                }
                return (
                  <FileLinkCard
                    key={key}
                    label={humanizeKey(key)}
                    url={doc?.fileUrl}
                    isProvided={doc?.isProvided}
                  />
                );
              })}
            </div>

            <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">Financial & Marketing Documents</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {Object.entries(data.documents?.financialAndMarketing || {}).map(([key, doc]: [string, any]) => (
                <FileLinkCard
                  key={key}
                  label={humanizeKey(key)}
                  url={doc?.fileUrl}
                  isProvided={doc?.isProvided}
                />
              ))}
            </div>
          </SectionBlock>

          <SectionBlock title="Financial Summary & Declarations">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">
              <InfoItem label="Total Estimated Cost" value={formatNumber(data.financialSummary?.totalEstimatedCost)} />
              <InfoItem label="Requested NIRDC Fund" value={formatNumber(data.financialSummary?.requestedFundNIRDC)} />
              <InfoItem label="Other Sources" value={formatNumber(data.financialSummary?.fundsFromOtherSources)} />
              <InfoItem label="Applicant Contribution" value={formatNumber(data.financialSummary?.applicantContribution)} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 space-y-2">
                <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">PI Signer</p>
                <p className="text-sm"><strong>Name:</strong> {data.declarations?.piSignerName || "—"}</p>
                <p className="text-sm"><strong>Date:</strong> {formatDate(data.declarations?.piSignatureDate)}</p>
                <FileLinkCard label="PI Signature File" url={data.declarations?.piSignatureUrl} />
              </div>
              <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 space-y-2">
                <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Head of Institute</p>
                <p className="text-sm"><strong>Name:</strong> {data.declarations?.headOfInstituteSignerName || "—"}</p>
                <p className="text-sm"><strong>Date:</strong> {formatDate(data.declarations?.headOfInstituteSignatureDate)}</p>
                <FileLinkCard label="Head of Institute Signature File" url={data.declarations?.headOfInstituteSignatureUrl} />
              </div>
            </div>
          </SectionBlock>
        </>
      )}

      {/* TYPE 3: INVESTOR MATCHING V2 */}
      {type === "investor-matching" && (
        <>
          <SectionBlock title="Applicant Profile & Technology Overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <InfoItem label="Enterprise Name" value={formatMultiLang(data.applicantProfile?.enterpriseName)} />
              <InfoItem label="Enterprise Type" value={humanizeKey(data.applicantProfile?.enterpriseType || "—")} />
              <InfoItem label="Incorporation Date" value={formatDate(data.applicantProfile?.incorporationDate)} />
              <InfoItem label="Business Reg No" value={data.applicantProfile?.businessRegistrationNumber || "—"} />
              <InfoItem label="Key Contact" value={formatMultiLang(data.applicantProfile?.keyContactPersonNameAndDesignation)} />
              <InfoItem label="Email & Phone" value={data.applicantProfile?.emailAndPhone || "—"} />
              <InfoItem label="Official Address" value={formatMultiLang(data.applicantProfile?.officialAddress)} />
              <InfoItem label="R&D Technology Name" value={formatMultiLang(data.technologyOverview?.rdTechnologyName)} />
              <InfoItem label="Target Sector" value={humanizeKey(data.technologyOverview?.targetSectorIndustry || "—")} />
              <InfoItem label="Tech Readiness Level" value={humanizeKey(data.technologyOverview?.currentTechReadinessLevel || "—")} />
              <InfoItem label="IP Status" value={humanizeKey(data.technologyOverview?.intellectualPropertyStatus || "—")} />
              <InfoItem label="IP Details" value={formatMultiLang(data.technologyOverview?.ipRegistrationDetails)} />
            </div>

            {(data.applicantProfile?.keyFoundersTechLeadsProfile || []).length > 0 && (
              <div>
                <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">Founders & Tech Leads</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {data.applicantProfile.keyFoundersTechLeadsProfile.map((f: any, idx: number) => (
                    <div key={idx} className="vmp-detail-group p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm">
                      <p><strong>Name:</strong> {formatMultiLang(f.name)}</p>
                      <p><strong>Role:</strong> {formatMultiLang(f.designation)}</p>
                      <p><strong>Qualifications:</strong> {formatMultiLang(f.qualifications)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </SectionBlock>

          <SectionBlock title="Investment Proposal & Market Opportunity">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <InfoItem
                label="Requested Capital"
                value={formatNumber(
                  data.investmentProposal?.capitalRequirement?.requestedCapitalAmount,
                  data.investmentProposal?.capitalRequirement?.requestedCapitalCurrency || "LKR"
                )}
              />
              <InfoItem
                label="Equity / Valuation"
                value={`${data.investmentProposal?.capitalRequirement?.valuationEquityOfferingPercentage ?? "—"}% (${formatNumber(
                  data.investmentProposal?.capitalRequirement?.valuationEquityOfferingAmount,
                  data.investmentProposal?.capitalRequirement?.valuationEquityOfferingCurrency || "LKR"
                )})`}
              />
              <InfoItem
                label="Target Investors"
                value={(data.investmentProposal?.targetInvestorProfile || []).map(humanizeKey).join(", ") || "—"}
              />
              <InfoItem
                label="Investment Structure"
                value={(data.investmentProposal?.proposedInvestmentStructure || []).map(humanizeKey).join(", ") || "—"}
              />
              <InfoItem
                label="Target Markets"
                value={(data.marketOpportunity?.marketPotentialAndProjections?.targetGeographicMarket || []).map(humanizeKey).join(", ") || "—"}
              />
              <InfoItem
                label="TAM / SAM Size (USD)"
                value={formatNumber(data.marketOpportunity?.marketPotentialAndProjections?.tamSamMarketSizeUSD, "USD")}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InfoItem
                label="Core Value Proposition"
                value={formatMultiLang(data.marketOpportunity?.coreValuePrepositionAndCompetitiveAdvantage)}
              />
              <InfoItem
                label="Current Traction & Validation"
                value={formatMultiLang(data.marketOpportunity?.currentTractionAndCommercialValidation)}
              />
            </div>
          </SectionBlock>

          <SectionBlock title="Attachments & Declaration">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-5">
              {Object.entries(data.attachments || {}).map(([key, doc]: [string, any]) => (
                <FileLinkCard
                  key={key}
                  label={humanizeKey(key)}
                  url={doc?.fileUrl}
                  isProvided={doc?.isProvided}
                />
              ))}
            </div>

            <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 space-y-2">
              <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Authorized Signatory</p>
              <p className="text-sm"><strong>Name:</strong> {formatMultiLang(data.declaration?.authorizedSignatoryName)}</p>
              <p className="text-sm"><strong>Designation:</strong> {formatMultiLang(data.declaration?.authorizedSignatoryDesignation)}</p>
              <p className="text-sm"><strong>Date:</strong> {formatDate(data.declaration?.signatureDate)}</p>
              <p className="text-sm"><strong>Agreed to Terms:</strong> {data.declaration?.agreedToTerms ? "Yes" : "No"}</p>
              <FileLinkCard label="Signatory Signature" url={data.declaration?.authorizedSignatorySignatureUrl} />
            </div>
          </SectionBlock>
        </>
      )}

      {/* TYPE 4: PROBLEM SOLVING V2 */}
      {type === "problem-solving" && (
        <>
          <SectionBlock title="Section 1: Applicant & Institution Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <InfoItem label="Organization Name" value={formatMultiLang(data.applicantDetails?.organizationName)} />
              <InfoItem label="Organization Type" value={humanizeKey(data.applicantDetails?.organizationType || "—")} />
              <InfoItem label="Contact Person" value={formatMultiLang(data.applicantDetails?.contactPersonNameAndDesignation)} />
              <InfoItem label="Designation / Department" value={formatMultiLang(data.applicantDetails?.designationDepartment)} />
              <InfoItem label="Official Address" value={formatMultiLang(data.applicantDetails?.officialAddress)} />
              <InfoItem label="Email" value={data.applicantDetails?.email || "—"} />
              <InfoItem label="Telephone" value={data.applicantDetails?.phone || "—"} />
              <InfoItem label="Business Reg / BRN" value={data.applicantDetails?.businessRegistrationNumber || "—"} />
            </div>
          </SectionBlock>

          <SectionBlock title="Section 2: R&D Project & Technology Overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <InfoItem label="R&D Project / Innovation Name" value={formatMultiLang(data.projectOverview?.projectName)} />
              <InfoItem label="Target Sector / Industry" value={humanizeKey(data.projectOverview?.sectorIndustry || "—")} />
              {data.projectOverview?.sectorIndustry === "OTHER" && (
                <InfoItem label="Other Sector Details" value={formatMultiLang(data.projectOverview?.otherSectorIndustryDetails)} />
              )}
              <InfoItem label="Tech Readiness Level (TRL)" value={humanizeKey(data.projectOverview?.techReadinessLevel || "—")} />
              <InfoItem label="Intellectual Property Status" value={humanizeKey(data.projectOverview?.ipStatus || "—")} />
            </div>
          </SectionBlock>

          <SectionBlock title="Section 3: Regulatory & Compliance Bottleneck Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <InfoItem
                label="Regulatory Authorities Involved"
                value={(data.bottleneckDetails?.regulatoryAuthorities || []).map(humanizeKey).join(", ") || "—"}
              />
              {data.bottleneckDetails?.otherAuthorityDetails && (
                <InfoItem label="Other Authorities Details" value={formatMultiLang(data.bottleneckDetails?.otherAuthorityDetails)} />
              )}
              <InfoItem
                label="Nature of Challenges"
                value={(data.bottleneckDetails?.natureOfChallenges || []).map(humanizeKey).join(", ") || "—"}
              />
              {data.bottleneckDetails?.otherChallengeDetails && (
                <InfoItem label="Other Challenges Details" value={formatMultiLang(data.bottleneckDetails?.otherChallengeDetails)} />
              )}
            </div>

            <div className="mb-4">
              <InfoItem label="Detailed Description of Bottleneck" value={formatMultiLang(data.bottleneckDetails?.detailedDescription)} />
            </div>

            {(data.bottleneckDetails?.communicationHistory || []).length > 0 && (
              <div>
                <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">Previous Communication History</p>
                <div className="space-y-2">
                  {data.bottleneckDetails.communicationHistory.map((h: any, idx: number) => (
                    <div key={idx} className="vmp-detail-group p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm grid grid-cols-1 md:grid-cols-3 gap-2">
                      <p><strong>Date:</strong> {formatDate(h.date)}</p>
                      <p><strong>Authority Contacted:</strong> {formatMultiLang(h.authorityContacted)}</p>
                      <p><strong>Summary of Response:</strong> {formatMultiLang(h.summaryOfResponse)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </SectionBlock>

          <SectionBlock title="Section 4 & 5: Socio-Economic Impact & Requested Intervention">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <InfoItem
                label="Target Commercialization Date"
                value={formatDate(data.socioEconomicImpact?.expectedCommercializationDate)}
              />
              <InfoItem
                label="Expected Import Substitution Value"
                value={formatNumber(
                  data.socioEconomicImpact?.expectedImportSubstitutionValue,
                  data.socioEconomicImpact?.expectedImportSubstitutionCurrency || "LKR"
                )}
              />
              <InfoItem
                label="Export Potential & Target Markets"
                value={formatMultiLang(data.socioEconomicImpact?.exportPotentialAndTargetMarkets)}
              />
              <InfoItem
                label="National Strategic Importance"
                value={formatMultiLang(data.socioEconomicImpact?.nationalStrategicImportance)}
              />
              <InfoItem
                label="Direct Impact of Delay"
                value={formatMultiLang(data.socioEconomicImpact?.directImpactOfDelay)}
              />
              <InfoItem
                label="Requested NIRDC Interventions"
                value={(data.requestedIntervention?.interventions || []).map(humanizeKey).join(", ") || "—"}
              />
              {data.requestedIntervention?.otherInterventionDetails && (
                <InfoItem label="Other Intervention Details" value={formatMultiLang(data.requestedIntervention?.otherInterventionDetails)} />
              )}
            </div>
          </SectionBlock>

          <SectionBlock title="Section 6: Checklist, Attachments & Declaration">
            <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">Document Checklist</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-5">
              <BooleanRow
                label="Business Registration / Individual Identity Proof"
                checked={Boolean(data.checklist?.businessRegistrationOrId?.isProvided)}
              />
              <BooleanRow
                label="Formal Applications or Regulatory Files Submitted"
                checked={Boolean(data.checklist?.applicationsOrFilesSubmitted?.isProvided)}
              />
              <BooleanRow
                label="Executive Summary of Technology / Product"
                checked={Boolean(data.checklist?.productTechExecutiveSummary?.isProvided)}
              />
              <BooleanRow
                label="Financial Summary / Project Budget"
                checked={Boolean(data.checklist?.financialBudgetSummary?.isProvided)}
              />
              <BooleanRow
                label="Relevant Test Reports, Certificates, Provisional Letters"
                checked={Boolean(data.checklist?.testReportsCertificatesProvisionalLetters?.isProvided)}
              />
            </div>

            <p className="vmp-detail-subheading text-xs font-bold uppercase text-slate-500 mb-2">Uploaded Supporting Documents</p>
            {(data.requiredDocuments || []).length === 0 ? (
              <p className="vmp-detail-muted text-sm text-slate-500 mb-5">No documents uploaded.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
                {data.requiredDocuments.map((doc: any, idx: number) => (
                  <FileLinkCard
                    key={idx}
                    label={formatMultiLang(doc.documentType) || `Document #${idx + 1}`}
                    url={doc.fileUrl}
                    isProvided
                  />
                ))}
              </div>
            )}

            <div className="vmp-detail-group p-3.5 rounded-lg border border-slate-200 space-y-2">
              <p className="vmp-detail-subheading text-xs font-bold text-[#003893] uppercase">Authorized Signatory Declaration</p>
              <p className="text-sm"><strong>Name:</strong> {formatMultiLang(data.declaration?.authorizedSignatoryName)}</p>
              <p className="text-sm"><strong>Designation:</strong> {formatMultiLang(data.declaration?.authorizedSignatoryDesignation)}</p>
              <p className="text-sm"><strong>Date:</strong> {formatDate(data.declaration?.signatureDate)}</p>
              <p className="text-sm"><strong>Agreed to Terms:</strong> {data.declaration?.agreedToTerms ? "Yes" : "No"}</p>
            </div>
          </SectionBlock>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      {!isUserView && <Dialog open={deleteDialogOpen} onClose={() => !deleting && setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Application?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete <strong>{data.applicationId}</strong>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained" disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>}
    </>
  );

  return isUserView ? (
    <UserProposalLayout>{content}</UserProposalLayout>
  ) : (
    <Box className="vmp-detail" sx={{ maxWidth: 1280, mx: "auto" }}>{content}</Box>
  );
};

export default NewProposalDetailsPage;
