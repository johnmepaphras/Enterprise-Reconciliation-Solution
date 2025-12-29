// Exception Types for Ixigo IQ

export type ExceptionSeverity = "low" | "medium" | "high" | "critical";
export type ExceptionStatus = "new" | "assigned" | "in_progress" | "resolved" | "approved" | "closed";
export type ExceptionType = "amount_mismatch" | "missing_record" | "duplicate" | "date_variance" | "reference_mismatch" | "currency_mismatch" | "fee_calculation" | "timing_diff";

export interface ExceptionBreakContext {
  entity: string;
  instrument: string;
  ledgerValue: number;
  bankValue: number;
  discrepancy: number;
}

export interface ExceptionAttachment {
  id: string;
  name: string;
  size: string;
  addedAt: string;
  type: "pdf" | "csv" | "xlsx" | "doc";
}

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
  ownerInitials?: string;
  ownerRule?: string;
  reference: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  dueDate: string | null;
  // SLA tracking
  slaDeadline: string;
  slaStatus: "on_track" | "at_risk" | "breached" | "met";
  slaRemainingHours?: number;
  // Break context
  breakContext?: ExceptionBreakContext;
  // Attachments
  attachments?: ExceptionAttachment[];
}

export interface ExceptionComment {
  id: string;
  exceptionId: string;
  userId: string;
  userName: string;
  userInitials?: string;
  userAvatar?: string;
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
  userType?: "user" | "system" | "rule_engine";
  details: string;
  timestamp: string;
  fromStatus?: string;
  toStatus?: string;
}

export interface ExceptionFilters {
  status?: ExceptionStatus[];
  severity?: ExceptionSeverity[];
  type?: ExceptionType[];
  source?: string;
  owner?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ExceptionStats {
  criticalCount: number;
  criticalValue: number;
  unassignedCount: number;
  unassignedNew: number;
  resolvedToday: number;
  resolvedChange: number;
  avgResolutionHours: number;
  targetResolutionHours: number;
  slaBreaches: number;
  slaAtRisk: number;
}

export const exceptionTypeLabels: Record<ExceptionType, string> = {
  amount_mismatch: "Amount Mismatch",
  missing_record: "Missing Transaction",
  duplicate: "Duplication",
  date_variance: "Date Variance",
  reference_mismatch: "Reference Mismatch",
  currency_mismatch: "Currency Mismatch",
  fee_calculation: "Fee Calculation",
  timing_diff: "Timing Diff",
};

export const exceptionSeverityLabels: Record<ExceptionSeverity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const exceptionStatusLabels: Record<ExceptionStatus, string> = {
  new: "New",
  assigned: "Assigned",
  in_progress: "In Progress",
  resolved: "Resolved",
  approved: "Approved",
  closed: "Closed",
};
