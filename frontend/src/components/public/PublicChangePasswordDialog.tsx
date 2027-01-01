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
import { useAlert } from "../common/AlertContextScreen";
import axios from "../../config/AxiosInstance";
import { authInputSx } from "../../pages/auth/authStyles";
import DarkModeContext from "../../store/DarkModeContext";

interface PublicChangePasswordDialogProps {
  open: boolean;
  onClose: () => void;
}

const PublicChangePasswordDialog: React.FC<PublicChangePasswordDialogProps> = ({
  open,
  onClose,
}) => {
  const { isDark } = useContext(DarkModeContext);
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
          bgcolor: isDark ? "#111827" : "#FFFFFF",
          color: isDark ? "#f1f5f9" : "#0F172A",
          borderRadius: "4px",
          border: `1px solid ${isDark ? "#334155" : "#E5E7EB"}`,
          boxShadow: isDark
            ? "0 20px 50px rgba(0, 0, 0, 0.55)"
            : "0 20px 50px rgba(15, 23, 42, 0.22)",
          overflow: "hidden",
          m: { xs: 2, sm: 3 },
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(2px)",
          },
        },
      }}
    >
      {/* Institutional Navy Header with Burgundy Accent Rule */}
      <div className="bg-[#0F172A] text-white border-t-[3px] border-t-[#7B1E4A] px-6 py-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-[4px] bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-[#F3D6E4]">
            <ShieldCheck size={20} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold tracking-tight text-white leading-snug">
              Change Password
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5 leading-relaxed">
              Update your account password securely
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClose}
          disabled={loading}
          aria-label="Close"
          className="w-8 h-8 rounded-[4px] inline-flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: { xs: 2.5, sm: 3.5 }, bgcolor: isDark ? "#111827" : "#FFFFFF" }}>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed mb-5">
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
              sx={authInputSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock size={16} className="text-[#94A3B8]" />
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
                        <EyeOff size={16} className="text-[#7B1E4A]" />
                      ) : (
                        <Eye size={16} className="text-[#94A3B8]" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <div className="border-t border-[#E5E7EB] dark:border-slate-700 my-1" />

            <TextField
              label="New Password"
              type={showNewPassword ? "text" : "password"}
              fullWidth
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              autoComplete="new-password"
              helperText="Password must be at least 8 characters long"
              sx={authInputSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <KeyRound size={16} className="text-[#94A3B8]" />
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
                        <EyeOff size={16} className="text-[#7B1E4A]" />
                      ) : (
                        <Eye size={16} className="text-[#94A3B8]" />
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
                  : "Re-enter your new password"
              }
              sx={authInputSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CheckCircle2
                      size={16}
                      className={passwordsMatch ? "text-emerald-600" : "text-[#94A3B8]"}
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
                        <EyeOff size={16} className="text-[#7B1E4A]" />
                      ) : (
                        <Eye size={16} className="text-[#94A3B8]" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </div>
        </DialogContent>

        <div className="px-5 sm:px-7 py-4 bg-[#F8FAFC] dark:bg-[#0b1120] border-t border-[#E5E7EB] dark:border-slate-700 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2.5 min-h-[42px] rounded-[4px] border border-[#D1D5DB] dark:border-slate-600 bg-white dark:bg-[#1e293b] hover:bg-[#F1F5F9] dark:hover:bg-slate-700 hover:border-[#94A3B8] text-[#334155] dark:text-slate-100 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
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
            className="w-full sm:w-auto px-6 py-2.5 min-h-[42px] rounded-[4px] bg-[#7B1E4A] hover:bg-[#63173B] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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

export default PublicChangePasswordDialog;
