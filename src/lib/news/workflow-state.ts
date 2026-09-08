export type ReporterWorkflowState = Readonly<{
  ok: boolean;
  message: string;
  articleId?: string;
  articleVersion?: number;
  workflowStatus?: string;
  disclosureType?: string;
}>;

export const initialReporterWorkflowState: ReporterWorkflowState = {
  ok: false,
  message: "",
};
