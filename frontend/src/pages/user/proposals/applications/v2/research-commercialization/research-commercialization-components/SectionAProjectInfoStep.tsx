import React from "react";
import { useTranslation } from "react-i18next";
import {
  emptyMultiLang,
  FormSectionCard,
  MultiLangField,
  PlainTextField,
  SelectField,
  SwitchToggleRow,
} from "@/components/forms/V2FormComponents";
import type {
  RcaStepCommonProps,
  RcaV2InstitutionNature,
  RcaV2ProjectCategory,
} from "../research-commercialization-types/ResearchCommercializationV2Types";
import {
  getInstitutionNatureOptions,
  getProjectCategoryOptions,
} from "../research-commercialization-utils/ResearchCommercializationV2Utils";

/** Step 1 (Section A): Renders Annexure II instructions, project overview, institution details, PI, and coordinating officer fields. */
export const SectionAProjectInfoStep: React.FC<RcaStepCommonProps> = ({
  formData,
  setFormData,
  fieldErrors,
  clearFieldError,
}) => {
  const { t } = useTranslation();
  const { projectInformation } = formData;
  const projectCategoryOptions = getProjectCategoryOptions(t);
  const institutionNatureOptions = getInstitutionNatureOptions(t);

  return (
    <>
      <div className="rounded-xl border border-[#6B1D4A]/20 dark:border-[#E082B2]/20 bg-gradient-to-br from-[#6B1D4A]/5 to-[#B84B82]/5 p-5 space-y-2.5">
        <h3 className="text-base font-bold text-[#6B1D4A] dark:text-[#F09BC5]">
          {t("formsV2.researchCommercialization.instructions.title")}
        </h3>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {t("formsV2.researchCommercialization.instructions.intro")}
        </p>
        <ul className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-1.5 list-disc pl-5">
          <li>{t("formsV2.researchCommercialization.instructions.category01")}</li>
          <li>{t("formsV2.researchCommercialization.instructions.category02")}</li>
          <li>{t("formsV2.researchCommercialization.instructions.prototypeNote")}</li>
          <li>{t("formsV2.researchCommercialization.instructions.categorySelectionNote")}</li>
        </ul>
      </div>

      <FormSectionCard title={t("formsV2.researchCommercialization.sections.projectOverview")}>
        <MultiLangField
          label={t("formsV2.researchCommercialization.fields.projectName")}
          value={projectInformation.projectName}
          error={fieldErrors.projectName}
          onChange={(val) => {
            clearFieldError("projectName");
            setFormData((prev) => ({
              ...prev,
              projectInformation: { ...prev.projectInformation, projectName: val },
            }));
          }}
          required
        />

        <MultiLangField
          label={t("formsV2.researchCommercialization.fields.briefIntroduction")}
          value={projectInformation.briefIntroduction}
          helperText={t("formsV2.researchCommercialization.fields.briefIntroductionHelp")}
          error={fieldErrors.briefIntroduction}
          onChange={(val) => {
            clearFieldError("briefIntroduction");
            setFormData((prev) => ({
              ...prev,
              projectInformation: { ...prev.projectInformation, briefIntroduction: val },
            }));
          }}
          multiline
          rows={4}
          required
        />
      </FormSectionCard>

      <FormSectionCard title={t("formsV2.researchCommercialization.sections.institutionDetails")}>
        <MultiLangField
          label={t("formsV2.researchCommercialization.fields.applyingInstitutionName")}
          value={projectInformation.applyingInstitutionName}
          error={fieldErrors.applyingInstitutionName}
          onChange={(val) => {
            clearFieldError("applyingInstitutionName");
            setFormData((prev) => ({
              ...prev,
              projectInformation: {
                ...prev.projectInformation,
                applyingInstitutionName: val,
              },
            }));
          }}
          required
        />

        <MultiLangField
          label={t("formsV2.researchCommercialization.fields.institutionAddress")}
          value={projectInformation.institutionAddress}
          error={fieldErrors.institutionAddress}
          onChange={(val) => {
            clearFieldError("institutionAddress");
            setFormData((prev) => ({
              ...prev,
              projectInformation: { ...prev.projectInformation, institutionAddress: val },
            }));
          }}
          multiline
          rows={2}
          required
        />

        <SelectField
          label={t("formsV2.researchCommercialization.fields.institutionNature")}
          value={projectInformation.institutionNature}
          placeholder={t("formsV2.common.selectOption")}
          options={institutionNatureOptions}
          error={fieldErrors.institutionNature}
          onChange={(val) => {
            clearFieldError("institutionNature");
            setFormData((prev) => ({
              ...prev,
              projectInformation: {
                ...prev.projectInformation,
                institutionNature: val as RcaV2InstitutionNature,
              },
            }));
          }}
          required
        />

        {projectInformation.institutionNature === "OTHER" && (
          <MultiLangField
            label={t("formsV2.researchCommercialization.fields.otherInstitutionNature")}
            value={projectInformation.otherInstitutionNature || emptyMultiLang()}
            error={fieldErrors.otherInstitutionNature}
            onChange={(val) => {
              clearFieldError("otherInstitutionNature");
              setFormData((prev) => ({
                ...prev,
                projectInformation: {
                  ...prev.projectInformation,
                  otherInstitutionNature: val,
                },
              }));
            }}
            required
          />
        )}

        <SelectField
          label={t("formsV2.researchCommercialization.fields.projectCategory")}
          value={projectInformation.projectCategory}
          placeholder={t("formsV2.common.selectOption")}
          options={projectCategoryOptions}
          error={fieldErrors.projectCategory}
          onChange={(val) => {
            clearFieldError("projectCategory");
            setFormData((prev) => ({
              ...prev,
              projectInformation: {
                ...prev.projectInformation,
                projectCategory: val as RcaV2ProjectCategory,
              },
            }));
          }}
          required
        />

        <SwitchToggleRow
          label={t("formsV2.researchCommercialization.fields.isExistingBusinessEntity")}
          checked={projectInformation.isExistingBusinessEntity}
          onChange={(checked) =>
            setFormData((prev) => ({
              ...prev,
              projectInformation: {
                ...prev.projectInformation,
                isExistingBusinessEntity: checked,
              },
            }))
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <PlainTextField
            label={t("formsV2.researchCommercialization.fields.businessRegistrationNumber")}
            value={projectInformation.businessRegistrationNumber || ""}
            onChange={(val) =>
              setFormData((prev) => ({
                ...prev,
                projectInformation: {
                  ...prev.projectInformation,
                  businessRegistrationNumber: val,
                },
              }))
            }
          />
          <PlainTextField
            label={t("formsV2.researchCommercialization.fields.taxIdentificationNumber")}
            value={projectInformation.taxIdentificationNumber || ""}
            onChange={(val) =>
              setFormData((prev) => ({
                ...prev,
                projectInformation: {
                  ...prev.projectInformation,
                  taxIdentificationNumber: val,
                },
              }))
            }
          />
        </div>
      </FormSectionCard>

      <FormSectionCard
        title={t("formsV2.researchCommercialization.sections.principalInvestigator")}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <MultiLangField
            label={t("formsV2.researchCommercialization.fields.officerName")}
            value={projectInformation.principalInvestigator.name}
            error={fieldErrors.piName}
            onChange={(val) => {
              clearFieldError("piName");
              setFormData((prev) => ({
                ...prev,
                projectInformation: {
                  ...prev.projectInformation,
                  principalInvestigator: {
                    ...prev.projectInformation.principalInvestigator,
                    name: val,
                  },
                },
              }));
            }}
            required
          />
          <MultiLangField
            label={t("formsV2.researchCommercialization.fields.officerDesignation")}
            value={projectInformation.principalInvestigator.designation}
            error={fieldErrors.piDesignation}
            onChange={(val) => {
              clearFieldError("piDesignation");
              setFormData((prev) => ({
                ...prev,
                projectInformation: {
                  ...prev.projectInformation,
                  principalInvestigator: {
                    ...prev.projectInformation.principalInvestigator,
                    designation: val,
                  },
                },
              }));
            }}
            required
          />
          <PlainTextField
            label={t("formsV2.researchCommercialization.fields.telephoneNumber")}
            type="tel"
            value={projectInformation.principalInvestigator.telephoneNumber || ""}
            error={fieldErrors.piTelephone}
            onChange={(val) => {
              clearFieldError("piTelephone");
              setFormData((prev) => ({
                ...prev,
                projectInformation: {
                  ...prev.projectInformation,
                  principalInvestigator: {
                    ...prev.projectInformation.principalInvestigator,
                    telephoneNumber: val,
                  },
                },
              }));
            }}
            required
          />
          <PlainTextField
            label={t("formsV2.researchCommercialization.fields.email")}
            type="email"
            value={projectInformation.principalInvestigator.email || ""}
            error={fieldErrors.piEmail}
            onChange={(val) => {
              clearFieldError("piEmail");
              setFormData((prev) => ({
                ...prev,
                projectInformation: {
                  ...prev.projectInformation,
                  principalInvestigator: {
                    ...prev.projectInformation.principalInvestigator,
                    email: val,
                  },
                },
              }));
            }}
            required
          />
        </div>
      </FormSectionCard>

      <FormSectionCard
        title={t("formsV2.researchCommercialization.sections.coordinatingOfficer")}
        description={t("formsV2.researchCommercialization.fields.coordinatingOfficerNote")}
      >
        <SwitchToggleRow
          label={t("formsV2.researchCommercialization.fields.sameAsPI")}
          checked={projectInformation.applicationCoordinatingOfficer.isSameAsPrincipalInvestigator}
          onChange={(checked) => {
            clearFieldError("coordEmail");
            setFormData((prev) => ({
              ...prev,
              projectInformation: {
                ...prev.projectInformation,
                applicationCoordinatingOfficer: {
                  ...prev.projectInformation.applicationCoordinatingOfficer,
                  isSameAsPrincipalInvestigator: checked,
                },
              },
            }));
          }}
        />

        {!projectInformation.applicationCoordinatingOfficer.isSameAsPrincipalInvestigator && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <MultiLangField
              label={t("formsV2.researchCommercialization.fields.officerName")}
              value={projectInformation.applicationCoordinatingOfficer.name}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectInformation: {
                    ...prev.projectInformation,
                    applicationCoordinatingOfficer: {
                      ...prev.projectInformation.applicationCoordinatingOfficer,
                      name: val,
                    },
                  },
                }))
              }
            />
            <MultiLangField
              label={t("formsV2.researchCommercialization.fields.officerDesignation")}
              value={projectInformation.applicationCoordinatingOfficer.designation}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectInformation: {
                    ...prev.projectInformation,
                    applicationCoordinatingOfficer: {
                      ...prev.projectInformation.applicationCoordinatingOfficer,
                      designation: val,
                    },
                  },
                }))
              }
            />
            <PlainTextField
              label={t("formsV2.researchCommercialization.fields.telephoneNumber")}
              type="tel"
              value={projectInformation.applicationCoordinatingOfficer.telephoneNumber || ""}
              onChange={(val) =>
                setFormData((prev) => ({
                  ...prev,
                  projectInformation: {
                    ...prev.projectInformation,
                    applicationCoordinatingOfficer: {
                      ...prev.projectInformation.applicationCoordinatingOfficer,
                      telephoneNumber: val,
                    },
                  },
                }))
              }
            />
            <PlainTextField
              label={t("formsV2.researchCommercialization.fields.email")}
              type="email"
              value={projectInformation.applicationCoordinatingOfficer.email || ""}
              error={fieldErrors.coordEmail}
              onChange={(val) => {
                clearFieldError("coordEmail");
                setFormData((prev) => ({
                  ...prev,
                  projectInformation: {
                    ...prev.projectInformation,
                    applicationCoordinatingOfficer: {
                      ...prev.projectInformation.applicationCoordinatingOfficer,
                      email: val,
                    },
                  },
                }));
              }}
            />
          </div>
        )}
      </FormSectionCard>

      <section className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02] p-5 sm:p-6">
        <MultiLangField
          label={t("formsV2.researchCommercialization.fields.projectImplementingLocation")}
          value={projectInformation.projectImplementingLocation}
          error={fieldErrors.projectImplementingLocation}
          onChange={(val) => {
            clearFieldError("projectImplementingLocation");
            setFormData((prev) => ({
              ...prev,
              projectInformation: {
                ...prev.projectInformation,
                projectImplementingLocation: val,
              },
            }));
          }}
          required
        />
      </section>
    </>
  );
};

export default SectionAProjectInfoStep;
