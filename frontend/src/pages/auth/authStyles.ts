export const authInputSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#ffffff",
    borderRadius: "4px",
    color: "#0F172A",
    fontSize: "0.925rem",
    transition: "border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease",
    "& fieldset": {
      borderColor: "#D1D5DB",
    },
    "&:hover fieldset": {
      borderColor: "#94A3B8",
    },
    "&.Mui-focused": {
      backgroundColor: "#ffffff",
      "& fieldset": {
        borderColor: "#7B1E4A",
        borderWidth: "1.5px",
      },
    },
    "&.Mui-error": {
      backgroundColor: "#FFFDFD",
      "& fieldset": {
        borderColor: "#DC2626 !important",
        borderWidth: "1.5px",
      },
    },
    ".dark &": {
      backgroundColor: "#0F172A",
      color: "#F8FAFC",
      "& fieldset": {
        borderColor: "#475569",
      },
      "&:hover fieldset": {
        borderColor: "#94A3B8",
      },
      "&.Mui-focused": {
        backgroundColor: "#0F172A",
        "& fieldset": {
          borderColor: "#E082B2",
          borderWidth: "1.5px",
        },
      },
      "&.Mui-error": {
        backgroundColor: "rgba(239, 68, 68, 0.08)",
        "& fieldset": {
          borderColor: "#F87171 !important",
          borderWidth: "1.5px",
        },
      },
    },
  },
  "& .MuiInputLabel-root": {
    color: "#64748B",
    fontSize: "0.9rem",
    "&.Mui-focused": {
      color: "#7B1E4A",
      fontWeight: 600,
    },
    "&.Mui-error": {
      color: "#DC2626 !important",
      fontWeight: 500,
    },
    ".dark &": {
      color: "#CBD5E1",
      "&.Mui-focused": {
        color: "#F09BC5",
        fontWeight: 600,
      },
      "&.Mui-error": {
        color: "#F87171 !important",
        fontWeight: 500,
      },
    },
  },
  "& .MuiInputBase-input": {
    color: "#0F172A",
    "&::placeholder": {
      color: "#94A3B8",
      opacity: 1,
    },
    ".dark &": {
      color: "#F8FAFC",
      caretColor: "#F09BC5",
      "&::placeholder": {
        color: "#94A3B8",
        opacity: 1,
      },
    },
  },
  "& .MuiSelect-icon": {
    ".dark &": {
      color: "#CBD5E1",
    },
  },
  "& .MuiFormHelperText-root": {
    fontSize: "0.775rem",
    marginTop: "5px",
    marginLeft: "2px",
    lineHeight: 1.35,
    "&.Mui-error": {
      color: "#DC2626 !important",
      fontWeight: 500,
    },
    ".dark &": {
      color: "#CBD5E1",
      "&.Mui-error": {
        color: "#F87171 !important",
        fontWeight: 500,
      },
    },
  },
};

export const authAutocompleteSlotProps = {
  paper: {
    sx: {
      mt: 0.75,
      borderRadius: "4px",
      backgroundColor: "#ffffff",
      color: "#0F172A",
      border: "1px solid #E5E7EB",
      boxShadow: "0 12px 28px -4px rgba(15, 23, 42, 0.14)",
      ".dark &": {
        backgroundColor: "#111827",
        color: "#F8FAFC",
        border: "1px solid #334155",
        boxShadow: "0 16px 32px -4px rgba(0, 0, 0, 0.55)",
      },
      "& .MuiAutocomplete-listbox": {
        padding: "4px",
        maxHeight: "260px",
        "& .MuiAutocomplete-option": {
          borderRadius: "4px",
          fontSize: "0.9rem",
          padding: "9px 12px",
          transition: "background-color 140ms ease, color 140ms ease",
          "&:hover, &.Mui-focused": {
            backgroundColor: "#FDF2F7",
            color: "#7B1E4A",
          },
          '&[aria-selected="true"]': {
            backgroundColor: "#7B1E4A !important",
            color: "#ffffff !important",
            fontWeight: 600,
          },
          ".dark &": {
            color: "#E2E8F0",
            "&:hover, &.Mui-focused": {
              backgroundColor: "rgba(184, 75, 130, 0.22)",
              color: "#FBCFE8",
            },
            '&[aria-selected="true"]': {
              backgroundColor: "#8C2963 !important",
              color: "#ffffff !important",
            },
          },
        },
      },
      "& .MuiAutocomplete-noOptions": {
        fontSize: "0.875rem",
        color: "#64748B",
        ".dark &": {
          color: "#94A3B8",
        },
      },
    },
  },
};

