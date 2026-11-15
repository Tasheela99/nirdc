import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ContactApi from "../../../../../api/ContactApi";
import {
  FormSectionCard,
  isValidEmail,
  MultiSelectCheckboxGroup,
  PlainTextField,
  StepWizardShell,
  WizardStepConfig,
} from "../../../../../components/forms/V2FormComponents";

const PROBLEM_CATEGORIES = [
  "ADMINISTRATION",
  "LEGAL",
  "REGULATORY",
  "IP_RIGHTS",
  "COMMERCIALIZATION",
  "OTHER",
] as const;

interface ProblemSolvingState {
  applicantName: string;
  institutionName: string;
  email: string;
  phone: string;
  projectTitle: string;
  investorName: string;
  categories: string[];
  subject: string;
  detailedDescription: string;
  requestedAssistance: string;
}

const createInitialState = (): ProblemSolvingState => ({
  applicantName: "",
  institutionName: "",
  email: "",
  phone: "",
  projectTitle: "",
  investorName: "",
  categories: [],
  subject: "",
  detailedDescription: "",
  requestedAssistance: "",
});

const ProblemSolvingApplicationPage: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<ProblemSolvingState>(createInitialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleReset = () => {
    setFormData(createInitialState());
    setServerError(null);
    setSubmittedRef(null);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const categoryLabels = formData.categories
        .map((c) => t(`formsV2.problemSolving.categories.${c}`))
        .join(", ");

      const formattedMessage = [
        `Institution / Enterprise: ${formData.institutionName.trim()}`,
        `Telephone: ${formData.phone.trim()}`,
        `Project Title: ${formData.projectTitle.trim()}`,
        formData.investorName.trim()
          ? `Engaged Investor / Partner: ${formData.investorName.trim()}`
          : null,
        `Problem Categories: ${categoryLabels}`,
        "",
        `Issue Description:\n${formData.detailedDescription.trim()}`,
        formData.requestedAssistance.trim()
          ? `\nRequested Assistance:\n${formData.requestedAssistance.trim()}`
          : null,
      ]
        .filter((line) => line !== null)
        .join("\n");

      const response = await ContactApi.submitInquiry({
        name: formData.applicantName.trim(),
        email: formData.email.trim(),
        subject: `[Problem Solving] ${formData.subject.trim()}`,
        message: formattedMessage,
        submissionMethod: "APP",
      });

      const recordId = response?.data?._id || response?.data?.id || "PS-SUBMITTED";
      setSubmittedRef(String(recordId).toUpperCase());
    } catch (err: any) {
      const apiMessage =
        err?.response?.data?.message || err?.message || t("formsV2.common.submissionFailed");
      setServerError(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const textareaClass =
    "w-full rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-[#0D050A] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-[#6B1D4A] focus:outline-none focus:ring-2 focus:ring-[#6B1D4A]/20";

  const steps: WizardStepConfig[] = [
    {
      id: "step-applicant-engagement",
      title: t("formsV2.problemSolving.steps.step1.title"),
      description: t("formsV2.problemSolving.steps.step1.description"),
      validate: () => {
        const errors: string[] = [];
        if (!formData.applicantName.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.problemSolving.fields.applicantName"),
            })
          );
        }
        if (!formData.institutionName.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.problemSolving.fields.institutionName"),
            })
          );
        }
        if (!isValidEmail(formData.email)) {
          errors.push(
            t("formsV2.common.validationEmail", {
              field: t("formsV2.problemSolving.fields.email"),
            })
          );
        }
        if (!formData.phone.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.problemSolving.fields.phone"),
            })
          );
        }
        if (!formData.projectTitle.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.problemSolving.fields.projectTitle"),
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.problemSolving.sections.applicantDetails")}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <PlainTextField
                label={t("formsV2.problemSolving.fields.applicantName")}
                value={formData.applicantName}
                onChange={(val) => setFormData((prev) => ({ ...prev, applicantName: val }))}
                required
              />
              <PlainTextField
                label={t("formsV2.problemSolving.fields.institutionName")}
                value={formData.institutionName}
                onChange={(val) => setFormData((prev) => ({ ...prev, institutionName: val }))}
                required
              />
              <PlainTextField
                label={t("formsV2.problemSolving.fields.email")}
                type="email"
                value={formData.email}
                onChange={(val) => setFormData((prev) => ({ ...prev, email: val }))}
                required
              />
              <PlainTextField
                label={t("formsV2.problemSolving.fields.phone")}
                type="tel"
                value={formData.phone}
                onChange={(val) => setFormData((prev) => ({ ...prev, phone: val }))}
                required
              />
            </div>
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.problemSolving.sections.engagementDetails")}>
            <PlainTextField
              label={t("formsV2.problemSolving.fields.projectTitle")}
              value={formData.projectTitle}
              onChange={(val) => setFormData((prev) => ({ ...prev, projectTitle: val }))}
              required
            />
            <PlainTextField
              label={t("formsV2.problemSolving.fields.investorName")}
              value={formData.investorName}
              onChange={(val) => setFormData((prev) => ({ ...prev, investorName: val }))}
            />
          </FormSectionCard>
        </>
      ),
    },
    {
      id: "step-problem-support",
      title: t("formsV2.problemSolving.steps.step2.title"),
      description: t("formsV2.problemSolving.steps.step2.description"),
      validate: () => {
        const errors: string[] = [];
        if (formData.categories.length === 0) {
          errors.push(
            t("formsV2.common.validationSelectAtLeastOne", {
              field: t("formsV2.problemSolving.fields.categories"),
            })
          );
        }
        if (!formData.subject.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.problemSolving.fields.subject"),
            })
          );
        }
        if (!formData.detailedDescription.trim()) {
          errors.push(
            t("formsV2.common.validationRequired", {
              field: t("formsV2.problemSolving.fields.detailedDescription"),
            })
          );
        }
        return errors;
      },
      content: (
        <>
          <FormSectionCard title={t("formsV2.problemSolving.sections.problemCategories")}>
            <MultiSelectCheckboxGroup
              label={t("formsV2.problemSolving.fields.categories")}
              selectedValues={formData.categories}
              onChange={(next) => setFormData((prev) => ({ ...prev, categories: next }))}
              options={PROBLEM_CATEGORIES.map((code) => ({
                value: code,
                label: t(`formsV2.problemSolving.categories.${code}`),
              }))}
              required
            />
          </FormSectionCard>

          <FormSectionCard title={t("formsV2.problemSolving.sections.issueDescription")}>
            <PlainTextField
              label={t("formsV2.problemSolving.fields.subject")}
              value={formData.subject}
              onChange={(val) => setFormData((prev) => ({ ...prev, subject: val }))}
              required
            />
            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                {t("formsV2.problemSolving.fields.detailedDescription")}
                <span className="text-red-600 ml-1">*</span>
              </label>
              <textarea
                rows={5}
                value={formData.detailedDescription}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, detailedDescription: e.target.value }))
                }
                className={textareaClass}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                {t("formsV2.problemSolving.fields.requestedAssistance")}
              </label>
              <textarea
                rows={3}
                value={formData.requestedAssistance}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, requestedAssistance: e.target.value }))
                }
                className={textareaClass}
              />
            </div>
          </FormSectionCard>
        </>
      ),
    },
  ];

  return (
    <StepWizardShell
      title={t("formsV2.problemSolving.pageTitle")}
      subtitle={t("formsV2.problemSolving.pageSubtitle")}
      steps={steps}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      serverError={serverError}
      submittedApplicationId={submittedRef}
      onResetForm={handleReset}
    />
  );
};

export default ProblemSolvingApplicationPage;

