import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// --- Types ---
export type ProposalType = 'investment' | 'research' | 'researchInvestment' | 'commercialization';
export interface UserId { firstName?: string; lastName?: string; }
export interface CommercializationProposal {
  userId?: UserId;
  department?: string;
  applicationId?: string;
  applicationStatus?: string;
  createdAt?: string;
  sectionA1_projectDetails?: any;
  sectionB_trlAndMinimumQualifications?: any;
  sectionC_documentsChecklist?: any;
  sectionD_financialProvisionsSummary?: any;
  sectionE_milestoneDisbursementPlan?: any[];
  sectionF_declarationsAndSignatures?: any;
  [key: string]: any;
}
export interface InvestmentProposal {
  userId?: UserId;
  department?: string;
  applicationId?: string;
  applicationStatus?: string;
  createdAt?: string;
  investmentObjectives?: string;
  marketDemand?: string;
  totalProjectInvestment?: string;
  expectedROI?: string;
  riskAndAssumptions?: string;
  [key: string]: any;
}
export interface ResearchProposal {
  userId?: UserId;
  department?: string;
  applicationId?: string;
  applicationStatus?: string;
  createdAt?: string;
  title?: string;
  objectives?: string;
  researchGaps?: string;
  marketDemand?: string;
  innovation?: string;
  budget?: string | number;
  research_place?: string;
  [key: string]: any;
}
export interface ResearchInvestmentProposal {
  userId?: UserId;
  department?: string;
  applicationId?: string;
  applicationStatus?: string;
  createdAt?: string;
  projectTitle?: string;
  investmentObjectives?: string;
  marketDemand?: string;
  budget?: string | number;
  milestone_budget?: string;
  researchPlace?: string;
  [key: string]: any;
}

// Table-like styles for the PDF
const styles = StyleSheet.create({
  footer: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 16,
    fontSize: 10,
    color: '#888',
    textAlign: 'right',
  },
  page: { padding: 24, fontSize: 10, fontFamily: 'Helvetica' },
  section: { marginBottom: 12 },
  heading: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#8f296f' },
  sectionHeaderRow: {
    backgroundColor: '#8f296f',
    padding: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  sectionHeaderText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  table: {
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableCellLabel: {
    flex: 1.2,
    borderRightWidth: 1,
    borderRightColor: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    padding: 5,
    fontWeight: 'bold',
    textAlign: 'left',
    backgroundColor: '#f8f8f8',
    fontSize: 9,
  },
  tableCellValue: {
    flex: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    padding: 5,
    textAlign: 'left',
    fontSize: 9,
  },
});

// Helper to render a table row
const Row: React.FC<{ label: string; value?: string | number | null }> = ({ label, value }) => (
  <View style={styles.tableRow}>
    <Text style={styles.tableCellLabel}>{label}</Text>
    <Text style={styles.tableCellValue}>{value !== undefined && value !== null && value !== '' ? String(value) : '-'}</Text>
  </View>
);

// Helper for section banner
const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <View style={styles.sectionHeaderRow}>
    <Text style={styles.sectionHeaderText}>{title}</Text>
  </View>
);

// Main PDF component for a proposal (investment, research, or research investment)
export const UserProposalPDF: React.FC<{
  proposal: InvestmentProposal | ResearchProposal | ResearchInvestmentProposal | CommercializationProposal;
  type: ProposalType;
}> = ({ proposal, type }) => {
  // Format date/time for footer
  const now = new Date();
  const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return (
    <Document>
      <Page size="A4" style={styles.page} wrap>
        <Text style={styles.heading}>
          {type === 'investment' && 'Investment Proposal'}
          {type === 'research' && 'Research Proposal'}
          {type === 'researchInvestment' && 'Research Investment'}
          {type === 'commercialization' && 'Commercialization Application'}
        </Text>

        <View style={styles.section}>
          <View style={styles.table}>
            <Row label="Applicant" value={proposal.userId?.firstName + ' ' + proposal.userId?.lastName} />
            <Row label="Department" value={proposal.department} />
            <Row label="Application ID" value={proposal.applicationId} />
            {/* <Row label="Status" value={proposal.applicationStatus} /> */}
            <Row label="Created At" value={proposal.createdAt?.slice(0, 10)} />
          </View>
        </View>
        {/* Investment Proposal fields */}
        {type === 'investment' && (
          <View style={styles.section}>
            <View style={styles.table}>
              <Row label="Objectives" value={proposal.investmentObjectives} />
              <Row label="Market Demand" value={proposal.marketDemand} />
              <Row label="Total Investment" value={proposal.totalProjectInvestment} />
              <Row label="Expected ROI" value={proposal.expectedROI} />
              <Row label="Risk & Assumptions" value={proposal.riskAndAssumptions} />
              {/* Significance */}
              {proposal.significance && (
                <>
                  <Row label="Significance" value="" />
                  {proposal.significance.socialImpact && <Row label="Social Impact" value={proposal.significance.socialImpact} />}
                  {proposal.significance.environmentalImpact && <Row label="Environmental Impact" value={proposal.significance.environmentalImpact} />}
                  {proposal.significance.exportPotential !== undefined && <Row label="Export Potential" value={proposal.significance.exportPotential ? 'Yes' : 'No'} />}
                  {proposal.significance.importSubstitution !== undefined && <Row label="Import Substitution" value={proposal.significance.importSubstitution ? 'Yes' : 'No'} />}
                  {proposal.significance.other && <Row label="Other" value={proposal.significance.other} />}
                </>
              )}
              {/* Existing Resources */}
              {proposal.existingResources && (
                <>
                  <Row label="Existing Resources" value="" />
                  {proposal.existingResources.local !== undefined && <Row label="Local" value={proposal.existingResources.local ? 'Yes' : 'No'} />}
                  {proposal.existingResources.international !== undefined && <Row label="International" value={proposal.existingResources.international ? 'Yes' : 'No'} />}
                </>
              )}
              {/* Required Assistance From Government */}
              {proposal.requiredAssistanceFromGovernment && (
                <>
                  <Row label="Required Assistance From Government" value="" />
                  {Object.entries(proposal.requiredAssistanceFromGovernment)
                  .filter((entry) => {
                    const value = entry[1];
                    return typeof value === 'boolean' || typeof value === 'string' || typeof value === 'number';
                  })
                    .map(([key, value]) => {
                      if (!value) return null;
                      return (
                        <Row
                          key={key}
                          label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          value={typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                        />
                      );
                    })}
                </>
              )}
            </View>
          </View>
        )}

        {/* Research Proposal fields */}
        {type === 'research' && (
          <View style={styles.section}>
            <View style={styles.table}>
              <Row label="Title" value={proposal.title} />
              <Row label="Objectives" value={proposal.objectives} />
              <Row label="Research Gaps" value={proposal.researchGaps} />
              <Row label="Market Demand" value={proposal.marketDemand} />
              <Row label="Innovation" value={proposal.innovation} />
              <Row label="Research Place" value={proposal.research_place} />
              {/* Significance */}
              {proposal.significance && (
                <>
                  <Row label="Significance" value="" />
                  {proposal.significance.socialImpact && <Row label="Social Impact" value={proposal.significance.socialImpact} />}
                  {proposal.significance.environmentalImpact && <Row label="Environmental Impact" value={proposal.significance.environmentalImpact} />}
                  {proposal.significance.economicImpact && <Row label="Economic Impact" value={proposal.significance.economicImpact} />}
                  {proposal.significance.other && <Row label="Other" value={proposal.significance.other} />}
                </>
              )}
              {/* Intellectual Property */}
              {proposal.intellectualProperty && (
                <>
                  <Row label="Intellectual Property" value="" />
                  {proposal.intellectualProperty.patentNumber && <Row label="Patent Number" value={proposal.intellectualProperty.patentNumber} />}
                  {proposal.intellectualProperty.receivedDate && <Row label="Received Date" value={proposal.intellectualProperty.receivedDate} />}
                  {proposal.intellectualProperty.localOrInternational && <Row label="Local/International" value={proposal.intellectualProperty.localOrInternational} />}
                  {proposal.intellectualProperty.status && <Row label="Status" value={proposal.intellectualProperty.status} />}
                </>
              )}
              {/* Technology Readiness Level */}
              {proposal.technologyReadinessLevel && <Row label="Technology Readiness Level" value={proposal.technologyReadinessLevel} />}
              {/* Publications */}
              {proposal.publications && <Row label="Publications" value={proposal.publications} />}
              {/* Research Plan */}
              {proposal.researchPlan && <Row label="Research Plan" value={proposal.researchPlan} />}

              {/* Currency, Value, Expenditure, Milestone Budget, Resources */}
              {/* {proposal.currency && <Row label="Currency" value={proposal.currency} />} */}
              {proposal.budget !== undefined && proposal.budget !== null && <Row label="Budget" value={`${proposal.currency} ${proposal.budget}`.trim()} />}
              {proposal.currencyValue !== undefined && proposal.currencyValue !== null && <Row label="Currency Value" value={`${proposal.currency} ${proposal.currencyValue}`.trim()} />}
              {proposal.expenditure !== undefined && proposal.expenditure !== null && <Row label="Expenditure" value={`${proposal.currency} ${proposal.expenditure}`.trim()} />}
              {proposal.milestone_budget && <Row label="Milestone Budget" value={proposal.milestone_budget} />}
              {proposal.resources && <Row label="Resources" value={proposal.resources} />}
            </View>
          </View>
        )}

        {/* Research Investment fields */}
        {type === 'researchInvestment' && (
          <View style={styles.section}>
            <View style={styles.table}>
              <Row label="Project Title" value={proposal.projectTitle} />
              <Row label="Objectives" value={proposal.investmentObjectives} />
              <Row label="Market Demand" value={proposal.marketDemand} />
              {proposal.researchGaps && <Row label="Research Gaps (Q5.a)" value={proposal.researchGaps} />}
              {proposal.researchObjectives && <Row label="Research Objectives (Q5.b)" value={proposal.researchObjectives} />}
              <Row label="Research Place" value={proposal.researchPlace} />
              {/* Significance */}
              {proposal.significance && (
                <>
                  <Row label="Significance" value="" />
                  {proposal.significance.socialImpact && <Row label="Social Impact" value={proposal.significance.socialImpact} />}
                  {proposal.significance.environmentalImpact && <Row label="Environmental Impact" value={proposal.significance.environmentalImpact} />}
                  {proposal.significance.economicImpact && <Row label="Economic Impact" value={proposal.significance.economicImpact} />}
                  {proposal.significance.other && <Row label="Other" value={proposal.significance.other} />}
                </>
              )}
              {/* Intellectual Property */}
              {proposal.intellectualProperty && (
                <>
                  <Row label="Intellectual Property" value="" />
                  {proposal.intellectualProperty.patentNumber && <Row label="Patent Number" value={proposal.intellectualProperty.patentNumber} />}
                  {proposal.intellectualProperty.receivedDate && <Row label="Received Date" value={proposal.intellectualProperty.receivedDate} />}
                  {proposal.intellectualProperty.localOrInternational && <Row label="Local/International" value={proposal.intellectualProperty.localOrInternational} />}
                  {proposal.intellectualProperty.status && <Row label="Status" value={proposal.intellectualProperty.status} />}
                </>
              )}
              {/* TRL */}
              {proposal.trl && <Row label="TRL" value={proposal.trl} />}
              {/* Publications */}
              {proposal.publications && <Row label="Publications" value={proposal.publications} />}
              {/* Research Plan */}
              {proposal.researchPlan && <Row label="Research Plan" value={proposal.researchPlan} />}
              {/* Required Assistance From Government */}
              {proposal.requiredAssistanceFromGovernment && (
                <>
                  <Row label="Required Assistance From Government" value="" />
                  {Object.entries(proposal.requiredAssistanceFromGovernment)
                  .filter((entry) => {
                    const value = entry[1];
                    return typeof value === 'boolean' || typeof value === 'string' || typeof value === 'number';
                  })
                    .map(([key, value]) => {
                      if (!value) return null;
                      return (
                        <Row
                          key={key}
                          label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          value={typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                        />
                      );
                    })}
                </>
              )}
              {/* Total Investment, ROI, Project Cost, Expenditure, Budget, Resources Collaborations, Risk Assumptions */}
              {proposal.totalInvestment && <Row label="Total Investment" value={proposal.totalInvestment} />}
              {proposal.roi && <Row label="ROI" value={proposal.roi} />}

              {proposal.projectCost && <Row label="Project Cost" value={`${proposal.currencyValue} ${proposal.projectCost}`} />}
              {proposal.expenditure && <Row label="Expenditure" value={`${proposal.currencyValue} ${proposal.expenditure}`} />}
              {proposal.budget && <Row label="Budget" value={`${proposal.currencyValue} ${proposal.budget}`} />}
              {proposal.milestone_budget && <Row label="Milestone Budget (Q5.d.4)" value={proposal.milestone_budget} />}
              {proposal.resourcesCollaborations && <Row label="Resources/Collaborations" value={proposal.resourcesCollaborations} />}
              {proposal.riskAssumptions && <Row label="Risk & Assumptions" value={proposal.riskAssumptions} />}
            </View>
          </View>
        )}
        {/* Commercialization Application fields */}
        {type === 'commercialization' && (() => {
          const secA = proposal.sectionA1_projectDetails;
          const secB = proposal.sectionB_trlAndMinimumQualifications;
          const secC = proposal.sectionC_documentsChecklist;
          const secD = proposal.sectionD_financialProvisionsSummary;
          const secE = proposal.sectionE_milestoneDisbursementPlan;
          const secF = proposal.sectionF_declarationsAndSignatures;
          const docs = proposal.requiredDocuments;

          // Compute selected institution nature
          const nature = secA?.institutionNature;
          const institutionNatures = nature ? [
            nature.isGovernmentInstitution && 'Government Institution',
            nature.isUniversityOrHigherEd && 'University / Higher Ed',
            nature.isResearchInstitution && 'Research Institution',
            nature.isPrivateCompany && 'Private Company',
            nature.isStartup && 'Startup / SME',
            nature.isOther && (nature.otherDescription?.en ? `Other (${nature.otherDescription.en})` : 'Other')
          ].filter(Boolean).join(', ') : '-';

          return (
            <View>
              {/* Section A.1 */}
              <View style={styles.section}>
                <View style={styles.table}>
                  <SectionHeader title="Section A.1 - Project & Institution Details" />
                  <Row label="Project Name (English)" value={secA?.projectName?.en} />
                  {secA?.projectName?.si && <Row label="Project Name (Sinhala)" value={secA?.projectName?.si} />}
                  {secA?.projectName?.ta && <Row label="Project Name (Tamil)" value={secA?.projectName?.ta} />}
                  <Row label="Innovation Description" value={secA?.briefDescriptionOfInnovation?.en} />
                  <Row label="Applying Institution" value={secA?.applyingInstitutionName?.en} />
                  <Row label="Institution Address" value={secA?.institutionAddress?.en} />
                  <Row label="Institution Nature" value={institutionNatures} />
                  <Row label="Business Reg. No. (BRN)" value={secA?.businessRegistrationNumber} />
                  <Row label="Taxpayer ID (TIN)" value={secA?.taxIdentificationNumber} />
                  <Row label="Principal Investigator (PI)" value={`${secA?.principalInvestigator?.name?.en || '-'} (${secA?.principalInvestigator?.designation?.en || '-'})`} />
                  <Row label="PI Contact Details" value={`${secA?.principalInvestigator?.telephoneNumber || '-'} | ${secA?.principalInvestigator?.emailAddress || '-'}`} />
                  <Row label="Coordinating Officer" value={`${secA?.applicationCoordinatingOfficer?.name?.en || '-'} (${secA?.applicationCoordinatingOfficer?.designation?.en || '-'})`} />
                  <Row label="Officer Contact Details" value={`${secA?.applicationCoordinatingOfficer?.telephoneNumber || '-'} | ${secA?.applicationCoordinatingOfficer?.emailAddress || '-'}`} />
                  <Row label="Implementation Location" value={secA?.projectImplementationLocation?.en} />
                </View>
              </View>

              {/* Section B */}
              <View style={styles.section}>
                <View style={styles.table}>
                  <SectionHeader title="Section B - Technology Readiness Level (TRL) & Minimum Qualifications" />
                  <Row label="R&D Methodology Followed" value={secB?.rndMethodologyFollowed ? 'Yes' : 'No'} />
                  <Row label="Working Prototype Tested" value={secB?.prototypeCreatedAndTested ? 'Yes' : 'No'} />
                  <Row label="Pilot Project Completed" value={secB?.pilotProjectSuccessfullyCompleted ? 'Yes' : 'No'} />
                  <Row label="Project is TRL 6 or Higher" value={secB?.projectIsTrl6OrHigher ? 'Yes' : 'No'} />
                </View>
              </View>

              {/* Section C */}
              <View style={styles.section}>
                <View style={styles.table}>
                  <SectionHeader title="Section C - Documents Checklist" />
                  <Row label="1. Detailed Project Proposal" value={secC?.technicalAndScientificMerit?.detailedProjectProposal ? 'Available' : 'Not Provided'} />
                  <Row label="2. Proof of Concept Data" value={secC?.technicalAndScientificMerit?.proofOfConceptData ? 'Available' : 'Not Provided'} />
                  <Row label="3. Freedom to Operate (FTO)" value={secC?.technicalAndScientificMerit?.freedomToOperate ? 'Available' : 'Not Provided'} />
                  <Row label="4. Team CVs & Competency" value={secC?.technicalAndScientificMerit?.cvsAndSkillsOfTeam ? 'Available' : 'Not Provided'} />
                  <Row label="5. Technical Specs & Diagrams" value={secC?.technicalAndScientificMerit?.technicalSpecsAndDiagrams ? 'Available' : 'Not Provided'} />
                  <Row label="6. Results & Certificates" value={secC?.technicalAndScientificMerit?.researchResultsAndCertificates ? 'Available' : 'Not Provided'} />
                  <Row label="7. Business & Comm. Plan" value={secC?.commercializationAndMarketPotential?.businessAndCommercializationPlan ? 'Available' : 'Not Provided'} />
                  <Row label="8. Market Analysis" value={secC?.commercializationAndMarketPotential?.marketAnalysis ? 'Available' : 'Not Provided'} />
                  <Row label="9. Scaling Roadmap" value={secC?.commercializationAndMarketPotential?.scalingRoadmap ? 'Available' : 'Not Provided'} />
                  <Row label="10. Bank Confirmation Letter" value={secC?.bankConfirmationAndFinancialDoc?.bankConfirmation ? 'Available' : 'Not Provided'} />
                  <Row label="11. Financial Statements / EPF" value={secC?.bankConfirmationAndFinancialDoc?.financialStatementsAndETF_EPF ? 'Available' : 'Not Provided'} />
                  <Row label="12. Budget Breakdown" value={secC?.bankConfirmationAndFinancialDoc?.budgetBreakdown ? 'Available' : 'Not Provided'} />
                  <Row label="13. Three CapEx Quotations" value={secC?.bankConfirmationAndFinancialDoc?.threeQuotationsForCapEx ? 'Available' : 'Not Provided'} />
                  <Row label="14. 5-Year Projections" value={secC?.bankConfirmationAndFinancialDoc?.fiveYearFinancialProjections ? 'Available' : 'Not Provided'} />
                  <Row label="15. Co-Funding Evidence" value={secC?.bankConfirmationAndFinancialDoc?.coFundingEvidence ? 'Available' : 'Not Provided'} />
                  <Row label="16. Institutional Registration" value={secC?.legalAndRegulatoryCompliance?.institutionalRegistrationDocs ? 'Available' : 'Not Provided'} />
                  <Row label="17. Organizational Structure & TIN" value={secC?.legalAndRegulatoryCompliance?.certifiedOrganizationalStructureAndTIN ? 'Available' : 'Not Provided'} />
                  <Row label="18. Regulatory Pathway Approval" value={secC?.legalAndRegulatoryCompliance?.regulatoryPathwayAndApproval ? 'Available' : 'Not Provided'} />
                  <Row label="19. Declarations of Compliance" value={secC?.legalAndRegulatoryCompliance?.declarationsOfComplianceAndRights ? 'Available' : 'Not Provided'} />
                  <Row label="20. Premises Deed / Lease Survey" value={secC?.legalAndRegulatoryCompliance?.utilityBillsLeaseDeedSurvey ? 'Available' : 'Not Provided'} />
                </View>
              </View>

              {/* Section D */}
              <View style={styles.section}>
                <View style={styles.table}>
                  <SectionHeader title="Section D - Financial Provisions Summary" />
                  <Row label="Total Estimated Project Cost" value={`LKR ${secD?.totalEstimatedProjectCost ?? 0}`} />
                  <Row label="Expected NIRDC Provision" value={`LKR ${secD?.expectedFinancialProvisionFromNIRDC ?? 0}`} />
                  <Row label="Provisions from Other Sources" value={`LKR ${secD?.provisionsFromOtherSources ?? 0}`} />
                  <Row label="Applicant Institution Contribution" value={`LKR ${secD?.applicantInstitutionContribution ?? 0}`} />
                </View>
              </View>

              {/* Section E */}
              {Array.isArray(secE) && secE.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.table}>
                    <SectionHeader title="Section E - Milestone Disbursement Plan" />
                    {secE.map((tranche: any, idx: number) => (
                      <Row
                        key={idx}
                        label={`${tranche?.trancheNumber?.en || `Tranche ${idx + 1}`} (${tranche?.expectedFundPercentage ?? 0}%)`}
                        value={`Max Amount: LKR ${tranche?.maximumAmount ?? 0} | KPIs: ${tranche?.milestonesAndExpectedKPIs?.en || '-'}`}
                      />
                    ))}
                  </View>
                </View>
              )}

              {/* Section F */}
              <View style={styles.section}>
                <View style={styles.table}>
                  <SectionHeader title="Section F - Declarations & Approvals" />
                  <Row
                    label="Principal Investigator Declaration"
                    value={`${secF?.principalInvestigatorDeclaration?.name?.en || '-'} (${secF?.principalInvestigatorDeclaration?.designation?.en || '-'}) | Signed: ${secF?.principalInvestigatorDeclaration?.isSigned ? 'Yes' : 'No'} | Date: ${secF?.principalInvestigatorDeclaration?.dateSigned ? String(secF.principalInvestigatorDeclaration.dateSigned).slice(0, 10) : '-'}`}
                  />
                  <Row
                    label="Head of Institution Approval"
                    value={`${secF?.headOfInstitutionApproval?.name?.en || '-'} (${secF?.headOfInstitutionApproval?.designation?.en || '-'}) | Approved & Sealed: ${secF?.headOfInstitutionApproval?.isSignedAndSealed ? 'Yes' : 'No'} | Date: ${secF?.headOfInstitutionApproval?.dateSigned ? String(secF.headOfInstitutionApproval.dateSigned).slice(0, 10) : '-'}`}
                  />
                </View>
              </View>

              {/* Uploaded Documents */}
              {Array.isArray(docs) && docs.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.table}>
                    <SectionHeader title="Uploaded Supporting Documents" />
                    {docs.map((doc: any, idx: number) => (
                      <Row
                        key={idx}
                        label={doc?.documentType?.en || `Document ${idx + 1}`}
                        value={doc?.fileUrl || 'Uploaded File'}
                      />
                    ))}
                  </View>
                </View>
              )}
            </View>
          );
        })()}
        {/* Add more fields/sections as needed */}
        {/* Footer */}
        <Text style={styles.footer} render={({ pageNumber, totalPages }) => `Generated on NIRDC: ${formattedDate} | Page ${pageNumber} of ${totalPages}`} fixed />
      </Page>
    </Document>
  );
};
