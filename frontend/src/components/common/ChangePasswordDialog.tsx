import React, { useContext, useState } from "react";
import {
  Dialog,
  DialogContent,
  TextField,
  CircularProgress,
  IconButton,
  InputAdornment,
} from "@mui/material";
import {
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  X,
  KeyRound,
  CheckCircle2,
} from "lucide-react";
import { useAlert } from "./AlertContextScreen";
import axios from "../../config/AxiosInstance";
import DarkModeContext from "../../store/DarkModeContext";

interface ChangePasswordDialogProps {
  open: boolean;
  onClose: () => void;
}

const getFieldSx = (isDark: boolean) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    borderRadius: "8px",
    color: isDark ? "#f8fafc" : "#17243a",
    fontSize: "0.925rem",
    transition: "border-color 0.18s ease, box-shadow 0.18s ease",
    "& fieldset": {
      borderColor: isDark ? "#475569" : "#dfe3eb",
    },
    "&:hover fieldset": {
      borderColor: isDark ? "#94a3b8" : "#94a3b8",
    },
    "&.Mui-focused": {
      backgroundColor: isDark ? "#0f172a" : "#ffffff",
      "& fieldset": {
        borderColor: isDark ? "#e082b2" : "#73194e",
        borderWidth: "1.5px",
      },
    },
    "&.Mui-error": {
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.08)" : "#fffdfd",
      "& fieldset": {
        borderColor: isDark ? "#f87171 !important" : "#af293b !important",
        borderWidth: "1.5px",
      },
    },
  },
  "& .MuiInputLabel-root": {
    color: isDark ? "#cbd5e1" : "#526078",
    fontSize: "0.9rem",
    "&.Mui-focused": {
      color: isDark ? "#f09bc5" : "#73194e",
      fontWeight: 600,
    },
    "&.Mui-error": {
      color: isDark ? "#f87171 !important" : "#af293b !important",
      fontWeight: 500,
    },
  },
  "& .MuiInputBase-input": {
    color: isDark ? "#f8fafc" : "#17243a",
    "&::placeholder": {
      color: "#94a3b8",
      opacity: 1,
    },
  },
  "& .MuiFormHelperText-root": {
    color: isDark ? "#94a3b8" : "#526078",
    fontSize: "0.775rem",
    marginTop: "5px",
    marginLeft: "2px",
    lineHeight: 1.35,
    "&.Mui-error": {
      color: isDark ? "#f87171 !important" : "#af293b !important",
      fontWeight: 500,
    },
  },
});

const ChangePasswordDialog: React.FC<ChangePasswordDialogProps> = ({ open, onClose }) => {
  const { isDark } = useContext(DarkModeContext);
  const fieldSx = getFieldSx(isDark);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { showAlert } = useAlert();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmNewPassword) {
      showAlert("All fields are required.", "error");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showAlert("New passwords do not match.", "error");
      return;
    }
    setLoading(true);

    try {
      const response = await axios.post("/users/user/change-password", {
        oldPassword,
        newPassword,
        confirmNewPassword,
      });
      if (response.data.status) {
        showAlert("Password changed successfully.", "success");
        setOldPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        onClose();
      } else {
        showAlert(response.data.message || "Failed to change password.", "error");
      }
    } catch (error: any) {
      console.error("Change password error:", error);

      let errorMessage = "Failed to change password.";

      if (error.response?.status === 401) {
        errorMessage = "Authentication failed. Please log in again.";
        setTimeout(() => {
          localStorage.removeItem("token");
          localStorage.removeItem("userInfo");
          axios
            .post("/users/sign-out")
            .catch(() => {})
            .finally(() => {
              window.location.href = "/login";
            });
        }, 2000);
      } else if (error.response?.status === 403) {
        errorMessage = "Access denied. You don't have permission to change password.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      showAlert(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;
    setOldPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    onClose();
  };

  const passwordsMismatch =
    confirmNewPassword !== "" && newPassword !== confirmNewPassword;
  const passwordsMatch =
    confirmNewPassword !== "" && newPassword === confirmNewPassword;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: isDark ? "#111827" : "#ffffff",
          color: isDark ? "#f1f5f9" : "#17243a",
          borderRadius: "14px",
          border: `1px solid ${isDark ? "#334155" : "#dfe3eb"}`,
          boxShadow: isDark
            ? "0 20px 48px rgba(0, 0, 0, 0.55)"
            : "0 20px 48px rgba(23, 36, 58, 0.16)",
          overflow: "hidden",
          m: { xs: 2, sm: 3 },
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: isDark ? "rgba(5, 10, 20, 0.7)" : "rgba(23, 36, 58, 0.45)",
            backdropFilter: "blur(2px)",
          },
        },
      }}
    >
      {/* Header matching Admin & Reviewer workspace */}
      <div className="bg-white dark:bg-[#111827] border-t-[3px] border-t-[#73194e] dark:border-t-[#b84b82] border-b border-b-[#dfe3eb] dark:border-b-[#334155] px-6 py-4 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-[10px] bg-[#f7eaf1] dark:bg-[#b84b82]/15 text-[#73194e] dark:text-[#f09bc5] flex items-center justify-center shrink-0">
            <ShieldCheck size={20} strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[1.05rem] font-bold tracking-tight text-[#17243a] dark:text-[#f1f5f9] leading-snug">
              Change Password
            </h2>
            <p className="text-xs sm:text-[0.82rem] text-[#526078] dark:text-[#94a3b8] mt-0.5 leading-relaxed">
              Update your account password securely
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClose}
          disabled={loading}
          aria-label="Close dialog"
          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#526078] dark:text-[#94a3b8] hover:text-[#17243a] dark:hover:text-[#f1f5f9] hover:bg-[#f5f6f9] dark:hover:bg-[#1e293b] transition-colors shrink-0 cursor-pointer disabled:opacity-50"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: { xs: 2.5, sm: 3 }, bgcolor: isDark ? "#111827" : "#ffffff" }}>
          <p className="text-xs sm:text-sm text-[#526078] dark:text-[#94a3b8] leading-relaxed mb-5">
            For your security, please confirm your current password and enter a new one.
          </p>

          <div className="space-y-4">
            <TextField
              label="Current Password"
              type={showOldPassword ? "text" : "password"}
              fullWidth
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
              autoComplete="current-password"
              sx={fieldSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock size={16} className="text-[#526078]" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      edge="end"
                      size="small"
                      aria-label={
                        showOldPassword ? "Hide current password" : "Show current password"
                      }
                    >
                      {showOldPassword ? (
                        <EyeOff size={16} className="text-[#73194e]" />
                      ) : (
                        <Eye size={16} className="text-[#526078]" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <div className="border-t border-[#dfe3eb] dark:border-[#334158] my-1" />

            <TextField
              label="New Password"
              type={showNewPassword ? "text" : "password"}
              fullWidth
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              autoComplete="new-password"
              helperText="Password must be at least 8 characters long"
              sx={fieldSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <KeyRound size={16} className="text-[#526078]" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      edge="end"
                      size="small"
                      aria-label={
                        showNewPassword ? "Hide new password" : "Show new password"
                      }
                    >
                      {showNewPassword ? (
                        <EyeOff size={16} className="text-[#73194e]" />
                      ) : (
                        <Eye size={16} className="text-[#526078]" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Confirm New Password"
              type={showConfirmPassword ? "text" : "password"}
              fullWidth
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
              autoComplete="new-password"
              error={passwordsMismatch}
              helperText={
                passwordsMismatch
                  ? "Passwords do not match"
                  : passwordsMatch
                  ? "Passwords match"
                  : "Re-enter your new password"
              }
              sx={{
                ...fieldSx,
                ...(passwordsMatch
                  ? {
                      "& .MuiFormHelperText-root": {
                        color: "#116346",
                        fontSize: "0.775rem",
                        marginTop: "5px",
                        marginLeft: "2px",
                        fontWeight: 500,
                      },
                    }
                  : {}),
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CheckCircle2
                      size={16}
                      className={passwordsMatch ? "text-[#116346]" : "text-[#526078]"}
                    />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                      size="small"
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={16} className="text-[#73194e]" />
                      ) : (
                        <Eye size={16} className="text-[#526078]" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </div>
        </DialogContent>

        <div className="px-6 py-4 bg-[#f5f6f9] dark:bg-[#0b1120] border-t border-[#dfe3eb] dark:border-[#334155] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2.5 min-h-[40px] rounded-lg border border-[#dfe3eb] dark:border-[#334155] bg-white dark:bg-[#111827] hover:bg-[#f7eaf1] dark:hover:bg-[#1e293b] hover:border-[#73194e]/30 dark:hover:border-[#b84b82]/50 text-[#17243a] dark:text-[#f1f5f9] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={
              loading ||
              newPassword !== confirmNewPassword ||
              !oldPassword ||
              !newPassword ||
              !confirmNewPassword
            }
            className="w-full sm:w-auto px-5 py-2.5 min-h-[40px] rounded-lg bg-[#73194e] hover:bg-[#561037] dark:bg-[#8c2963] dark:hover:bg-[#a63469] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <CircularProgress size={16} color="inherit" />
                <span>Changing...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Change Password</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default ChangePasswordDialog;
