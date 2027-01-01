import type React from "react";
import type {
  RcaV2ApplicableDocumentFieldState,
  RcaV2BusinessRegistrationType,
  RcaV2DocumentFieldState,
  RcaV2InstitutionNature,
  RcaV2ProjectCategory,
  RcaV2PrototypeOrPilotStatus,
  RcaV2SystematicRDStatus,
  ResearchCommercializationV2Payload,
  ResearchCommercializationV2UploadFiles,
} from "@/api/ApplicationV2Api";

export type {
  RcaV2ApplicableDocumentFieldState,
  RcaV2BusinessRegistrationType,
  RcaV2DocumentFieldState,
  RcaV2InstitutionNature,
  RcaV2ProjectCategory,
  RcaV2PrototypeOrPilotStatus,
  RcaV2SystematicRDStatus,
  ResearchCommercializationV2Payload,
  ResearchCommercializationV2UploadFiles,
};

export type BadgeTone =
  | "mandatory"
  | "whereApplicable"
  | "atLeastOne"
  | "ifAvailable"
  | "existingBusinessOnly";

export type RcaFieldErrors = Record<string, string>;

export interface RcaSelectOption {
  value: string;
  label: string;
}

export interface RcaDocumentDescriptor {
  fieldPath: string;
  labelKey: string;
  badgeTone: BadgeTone;
  accept?: string;
}

export interface RcaDocumentUploadItemProps {
  label: string;
  badgeText: string;
  badgeTone: BadgeTone;
  isProvided: boolean;
  primaryFile: File | null;
  additionalFiles: File[];
  accept?: string;
  error?: string;
  onToggleProvided: (checked: boolean) => void;
  onPrimaryFileChange: (file: File | null) => void;
  onAdditionalFilesChange: (files: File[]) => void;
}

export interface RcaStepCommonProps {
  formData: ResearchCommercializationV2Payload;
  setFormData: React.Dispatch<React.SetStateAction<ResearchCommercializationV2Payload>>;
  fieldErrors: RcaFieldErrors;
  clearFieldError: (key: string) => void;
}

export interface RcaDocumentHandlers {
  primaryFiles: Record<string, File | null>;
  additionalFiles: Record<string, File[]>;
  isDocumentProvided: (fieldPath: string) => boolean;
  setDocumentProvided: (fieldPath: string, isProvided: boolean) => void;
  handlePrimaryFileChange: (fieldPath: string, file: File | null) => void;
  handleAdditionalFilesChange: (fieldPath: string, files: File[]) => void;
}

export interface RcaDocStepProps extends RcaStepCommonProps {
  docHandlers: RcaDocumentHandlers;
}

export interface RcaFinancialSummary {
  totalCostNum: number;
  nirdcNum: number;
  otherNum: number;
  ownNum: number;
  declaredSum: number;
  nirdcSharePct: string;
}
