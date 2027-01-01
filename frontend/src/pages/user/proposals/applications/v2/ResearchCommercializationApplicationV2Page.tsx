import React from "react";
import { useTranslation } from "react-i18next";
import {
  StepWizardShell,
  WizardStepConfig,
} from "@/components/forms/V2FormComponents";
import SectionAProjectInfoStep from "./research-commercialization/research-commercialization-components/SectionAProjectInfoStep";
import SectionBMinimumEligibilityStep from "./research-commercialization/research-commercialization-components/SectionBMinimumEligibilityStep";
import SectionCTechnicalDocsStep from "./research-commercialization/research-commercialization-components/SectionCTechnicalDocsStep";
import SectionDFinancialProvisionsStep from "./research-commercialization/research-commercialization-components/SectionDFinancialProvisionsStep";
import SectionEFinancialMarketingDocsStep from "./research-commercialization/research-commercialization-components/SectionEFinancialMarketingDocsStep";
import { useResearchCommercializationV2Form } from "./research-commercialization/research-commercialization-hooks/useResearchCommercializationV2Form";

const ResearchCommercializationApplicationV2Page: React.FC = () => {
  const { t } = useTranslation();
  const {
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
  } = useResearchCommercializationV2Form();

  const commonStepProps = {
    formData,
    setFormData,
    fieldErrors,
    clearFieldError,
  };

  const steps: WizardStepConfig[] = [
    {
      id: "step-project-info",
      title: t("formsV2.researchCommercialization.steps.step1.title"),
      description: t("formsV2.researchCommercialization.steps.step1.description"),
      validate: validateStep1,
      content: <SectionAProjectInfoStep {...commonStepProps} />,
    },
    {
      id: "step-minimum-eligibility",
      title: t("formsV2.researchCommercialization.steps.step2.title"),
      description: t("formsV2.researchCommercialization.steps.step2.description"),
      validate: validateStep2,
      content: <SectionBMinimumEligibilityStep {...commonStepProps} />,
    },
    {
      id: "step-technical-docs",
      title: t("formsV2.researchCommercialization.steps.step3.title"),
      description: t("formsV2.researchCommercialization.steps.step3.description"),
      validate: validateStep3,
      content: <SectionCTechnicalDocsStep {...commonStepProps} docHandlers={docHandlers} />,
    },
    {
      id: "step-financial-provisions",
      title: t("formsV2.researchCommercialization.steps.step4.title"),
      description: t("formsV2.researchCommercialization.steps.step4.description"),
      validate: validateStep4,
      content: <SectionDFinancialProvisionsStep {...commonStepProps} />,
    },
    {
      id: "step-financial-marketing-docs",
      title: t("formsV2.researchCommercialization.steps.step5.title"),
      description: t("formsV2.researchCommercialization.steps.step5.description"),
      validate: validateStep5,
      content: (
        <SectionEFinancialMarketingDocsStep {...commonStepProps} docHandlers={docHandlers} />
      ),
    },
  ];

  return (
    <StepWizardShell
      title={t("formsV2.researchCommercialization.pageTitle")}
      subtitle={t("formsV2.researchCommercialization.pageSubtitle")}
      steps={steps}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      serverError={serverError}
      submittedApplicationId={submittedAppId}
      onResetForm={handleReset}
      hideTopErrorBox={true}
    />
  );
};

export default ResearchCommercializationApplicationV2Page;
