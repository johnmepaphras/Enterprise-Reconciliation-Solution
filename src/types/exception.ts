// Exception Types for Ixigo IQ

export type ExceptionSeverity = "low" | "medium" | "high" | "critical";
export type ExceptionStatus = "open" | "in_progress" | "resolved" | "escalated";
export type ExceptionType = "amount_mismatch" | "missing_record" | "duplicate" | "date_variance" | "reference_mismatch";

export interface Exception {
  id: string;
  reconciliationId: string;
  reconciliationName: string;
  source: string;
  type: ExceptionType;
  severity: ExceptionSeverity;
  amount: number;
  varianceAmount: number | null;
  status: ExceptionStatus;
  owner: string | null;
  ownerId: string | null;
  reference: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  dueDate: string | null;
}

export interface ExceptionComment {
  id: string;
  exceptionId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
  isSystemGenerated: boolean;
}

export interface ExceptionAuditLog {
  id: string;
  exceptionId: string;
  action: string;
  userId: string;
  userName: string;
  details: string;
  timestamp: string;
}

export interface ExceptionFilters {
  status?: ExceptionStatus[];
  severity?: ExceptionSeverity[];
  type?: ExceptionType[];
  owner?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const exceptionTypeLabels: Record<ExceptionType, string> = {
  amount_mismatch: "Amount Mismatch",
  missing_record: "Missing Record",
  duplicate: "Duplicate Entry",
  date_variance: "Date Variance",
  reference_mismatch: "Reference Mismatch",
};

export const exceptionSeverityLabels: Record<ExceptionSeverity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const exceptionStatusLabels: Record<ExceptionStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  escalated: "Escalated",
};
