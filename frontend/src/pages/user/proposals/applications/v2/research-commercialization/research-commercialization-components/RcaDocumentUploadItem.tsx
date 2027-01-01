import React from "react";
import { useTranslation } from "react-i18next";
import {
  MultiFileUploadField,
  SingleFileUploadField,
  SwitchToggleRow,
} from "@/components/forms/V2FormComponents";
import type {
  RcaDocumentDescriptor,
  RcaDocumentHandlers,
  RcaDocumentUploadItemProps,
  RcaFieldErrors,
} from "../research-commercialization-types/ResearchCommercializationV2Types";
import {
  BADGE_CLASSES,
  DEFAULT_ACCEPT,
} from "../research-commercialization-utils/ResearchCommercializationV2Utils";

export type { RcaDocumentDescriptor };

/** Renders a single Annexure II supporting document card with switch toggle, primary upload, and multi-file upload. */
export const RcaDocumentUploadItem: React.FC<RcaDocumentUploadItemProps> = ({
  label,
  badgeText,
  badgeTone,
  isProvided,
  primaryFile,
  additionalFiles,
  accept = DEFAULT_ACCEPT,
  error,
  onToggleProvided,
  onPrimaryFileChange,
  onAdditionalFilesChange,
}) => {
  const { t } = useTranslation();

  return (
    <div
      data-field-error={error ? "true" : undefined}
      className={`rounded-xl border ${
        error
          ? "border-red-500 dark:border-red-500"
          : "border-slate-200 dark:border-white/10"
      } bg-white dark:bg-[#0B1120] p-4 sm:p-5 space-y-4`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
          {label}
        </p>
        <span
          className={`self-start sm:self-auto shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${BADGE_CLASSES[badgeTone]}`}
        >
          {badgeText}
        </span>
      </div>

      <SwitchToggleRow
        label={t("formsV2.researchCommercialization.fields.documentProvidedToggle")}
        checked={isProvided}
        onChange={onToggleProvided}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SingleFileUploadField
          label={t("formsV2.researchCommercialization.fields.primaryDocument")}
          file={primaryFile}
          accept={accept}
          helperText={t("formsV2.researchCommercialization.fields.chooseOrUploadHelp")}
          onChange={onPrimaryFileChange}
        />

        <MultiFileUploadField
          label={t("formsV2.researchCommercialization.fields.additionalDocuments")}
          files={additionalFiles}
          accept={accept}
          onChange={onAdditionalFilesChange}
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};

interface RcaBoundDocumentListProps {
  items: RcaDocumentDescriptor[];
  docHandlers: RcaDocumentHandlers;
  fieldErrors?: RcaFieldErrors;
}

/** Binds a list of document descriptors to RcaDocumentUploadItem rows using shared form handlers. */
export const RcaBoundDocumentList: React.FC<RcaBoundDocumentListProps> = ({
  items,
  docHandlers,
  fieldErrors,
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <RcaDocumentUploadItem
          key={item.fieldPath}
          label={t(item.labelKey)}
          badgeText={t(`formsV2.researchCommercialization.badges.${item.badgeTone}`)}
          badgeTone={item.badgeTone}
          isProvided={docHandlers.isDocumentProvided(item.fieldPath)}
          primaryFile={docHandlers.primaryFiles[item.fieldPath] || null}
          additionalFiles={docHandlers.additionalFiles[item.fieldPath] || []}
          accept={item.accept}
          error={fieldErrors?.[item.fieldPath]}
          onToggleProvided={(checked) => docHandlers.setDocumentProvided(item.fieldPath, checked)}
          onPrimaryFileChange={(file) => docHandlers.handlePrimaryFileChange(item.fieldPath, file)}
          onAdditionalFilesChange={(files) =>
            docHandlers.handleAdditionalFilesChange(item.fieldPath, files)
          }
        />
      ))}
    </div>
  );
};

export default RcaDocumentUploadItem;
