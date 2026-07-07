export interface Workflow {
  id: number;
  userId: number;
  name: string;
  description?: string | null;
  status: "pendiente" | "aprobado" | "ejecutando" | "completado" | "fallido";
  graphJson: string;
  sourceLogId?: number | null;
  createdAt: Date;
  updatedAt: Date;
  approvedAt?: Date | null;
  approvedBy?: number | null;
}

export interface WorkflowStep {
  id: number;
  workflowId: number;
  stepNumber: number;
  title: string;
  description?: string | null;
  action: string;
  parameters?: string | null;
  createdAt: Date;
}
