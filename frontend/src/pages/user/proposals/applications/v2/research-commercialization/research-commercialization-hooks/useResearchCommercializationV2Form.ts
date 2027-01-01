import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ApplicationV2Api from "@/api/ApplicationV2Api";
import type {
  RcaDocumentHandlers,
  RcaFieldErrors,
  ResearchCommercializationV2Payload,
} from "../research-commercialization-types/ResearchCommercializationV2Types";
import {
  createInitialPayload,
  getNestedValue,
  setNestedValue,
  validateStep1ProjectInfo,
  validateStep2MinimumEligibility,
  validateStep4FinancialProvisions,
  validateStep5FinancialMarketingDocs,
} from "../research-commercialization-utils/ResearchCommercializationV2Utils";

/** Manages state, document upload handlers, validation, and submission for Annexure II V2 form. */
export const useResearchCommercializationV2Form = () => {
  const { t } = useTranslation();
  const [formData, setFormData] =
    useState<ResearchCommercializationV2Payload>(createInitialPayload);
  const [primaryFiles, setPrimaryFiles] = useState<Record<string, File | null>>({});
  const [additionalFiles, setAdditionalFiles] = useState<Record<string, File[]>>({});
  const [fieldErrors, setFieldErrors] = useState<RcaFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const isDocumentProvided = (fieldPath: string): boolean =>
    Boolean(getNestedValue(formData, fieldPath)?.isProvided);

  const setDocumentProvided = (fieldPath: string, isProvided: boolean) => {
    setFormData((prev) =>
      setNestedValue(prev, fieldPath, (cur) => ({ ...(cur || {}), isProvided }))
    );
  };

  const handlePrimaryFileChange = (fieldPath: string, file: File | null) => {
    setPrimaryFiles((prev) => ({ ...prev, [fieldPath]: file }));
    if (file) {
      setDocumentProvided(fieldPath, true);
      clearFieldError(fieldPath);
    } else if (!(additionalFiles[fieldPath]?.length > 0)) {
      setDocumentProvided(fieldPath, false);
    }
  };

  const handleAdditionalFilesChange = (fieldPath: string, files: File[]) => {
    setAdditionalFiles((prev) => ({ ...prev, [fieldPath]: files }));
    if (files.length > 0) {
      setDocumentProvided(fieldPath, true);
      clearFieldError(fieldPath);
    } else if (!primaryFiles[fieldPath]) {
      setDocumentProvided(fieldPath, false);
    }
  };

  const docHandlers: RcaDocumentHandlers = {
    primaryFiles,
    additionalFiles,
    isDocumentProvided,
    setDocumentProvided,
    handlePrimaryFileChange,
    handleAdditionalFilesChange,
  };

  const validateStep1 = (): string[] => {
    const errors = validateStep1ProjectInfo(formData, t);
    setFieldErrors(errors);
    return Object.values(errors);
  };

  const validateStep2 = (): string[] => {
    const errors = validateStep2MinimumEligibility(formData, t);
    setFieldErrors(errors);
    return Object.values(errors);
  };

  const validateStep3 = (): string[] => {
    setFieldErrors({});
    return [];
  };

  const validateStep4 = (): string[] => {
    const errors = validateStep4FinancialProvisions(formData, t);
    setFieldErrors(errors);
    return Object.values(errors);
  };

  const validateStep5 = (): string[] => {
    const errors = validateStep5FinancialMarketingDocs(
      formData,
      primaryFiles,
      additionalFiles,
      t
    );
    setFieldErrors(errors);
    return Object.values(errors);
  };

  const handleReset = () => {
    setFormData(createInitialPayload());
    setPrimaryFiles({});
    setAdditionalFiles({});
    setFieldErrors({});
    setServerError(null);
    setSubmittedAppId(null);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const response = await ApplicationV2Api.submitResearchCommercializationApplication(
        formData,
        { primaryFiles, additionalFiles }
      );
      setSubmittedAppId(response.data?.applicationId || "RCAV2-SUBMITTED");
    } catch (err: any) {
      const apiErrors = err?.response?.data?.errors;
      const apiMessage =
        Array.isArray(apiErrors) && apiErrors.length > 0
          ? apiErrors.map((e: any) => `${e.field}: ${e.message}`).join(" | ")
          : err?.response?.data?.message || err?.message || t("formsV2.common.submissionFailed");
      setServerError(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    setFormData,
    fieldErrors,
    clearFieldError,
    docHandlers,
    isSubmitting,
    serverError,
    submittedAppId,
    validateStep1,
    validateStep2,
    validateStep3,
    validateStep4,
    validateStep5,
    handleReset,
    handleSubmit,
  };
};
