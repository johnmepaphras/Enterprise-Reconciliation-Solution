// Enhanced Exception Types for Ixigo IQ
// Full lifecycle: New → Assigned → In Progress → Resolved → Approved → Closed

export type ExceptionLifecycleStatus = 
  | "new"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "approved"
  | "closed"
  | "escalated"
  | "rejected";

export type ExceptionSeverity = "low" | "medium" | "high" | "critical";

export type ExceptionCategory = 
  | "missing_record"
  | "duplicate_record"
  | "amount_variance"
  | "data_mismatch"
  | "calculation_error"
  | "sla_breach"
  | "status_mismatch"
  | "other";

export interface EnhancedException {
  id: string;
  reconciliationJobId: string;
  reconciliationType: string;
  reconciliationName: string;
  
  // Exception Details
  exceptionType: string;
  category: ExceptionCategory;
  severity: ExceptionSeverity;
  status: ExceptionLifecycleStatus;
  
  // Record References
  sourceARecordId?: string;
  sourceBRecordId?: string;
  primaryKeyValue: string;
  
  // Financial
  amount: number;
  varianceAmount: number | null;
  
  // Description
  title: string;
  description: string;
  rootCause?: string;
  resolution?: string;
  
  // Assignment
  assignedTo: string | null;
  assignedToId: string | null;
  assignedBy: string | null;
  assignedAt: string | null;
  
  // SLA
  slaHours: number;
  slaDueAt: string;
  slaBreached: boolean;
  
  // Workflow
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  closedAt: string | null;
  closedBy: string | null;
  
  // Audit
  version: number;
}

export interface ExceptionComment {
  id: string;
  exceptionId: string;
  userId: string;
  userName: string;
  userRole: string;
  content: string;
  createdAt: string;
  isSystemGenerated: boolean;
  attachments?: ExceptionAttachment[];
}

export interface ExceptionAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
  uploadedAt: string;
  url: string;
}

export interface ExceptionAuditLog {
  id: string;
  exceptionId: string;
  action: ExceptionAuditAction;
  previousStatus?: ExceptionLifecycleStatus;
  newStatus?: ExceptionLifecycleStatus;
  previousValue?: string;
  newValue?: string;
  field?: string;
  userId: string;
  userName: string;
  userRole: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

export type ExceptionAuditAction = 
  | "created"
  | "assigned"
  | "reassigned"
  | "status_changed"
  | "severity_changed"
  | "comment_added"
  | "attachment_added"
  | "resolved"
  | "approved"
  | "rejected"
  | "closed"
  | "reopened"
  | "escalated"
  | "sla_breached";

export interface ExceptionAssignmentRule {
  id: string;
  name: string;
  reconciliationType: string;
  exceptionType: string;
  severity?: ExceptionSeverity;
  amountThreshold?: number;
  assignToUserId: string;
  assignToUserName: string;
  isActive: boolean;
  priority: number;
}

export interface ExceptionSLAConfig {
  id: string;
  reconciliationType: string;
  severity: ExceptionSeverity;
  slaHours: number;
  escalationHours: number;
  escalateToUserId: string;
  escalateToUserName: string;
}

// Severity Labels and Colors
export const severityConfig: Record<ExceptionSeverity, {
  label: string;
  color: string;
  bgColor: string;
  priority: number;
}> = {
  critical: { label: "Critical", color: "text-destructive", bgColor: "bg-destructive", priority: 1 },
  high: { label: "High", color: "text-destructive", bgColor: "bg-destructive/15", priority: 2 },
  medium: { label: "Medium", color: "text-warning", bgColor: "bg-warning/15", priority: 3 },
  low: { label: "Low", color: "text-muted-foreground", bgColor: "bg-muted", priority: 4 },
};

// Status Labels and Colors
export const statusConfig: Record<ExceptionLifecycleStatus, {
  label: string;
  color: string;
  bgColor: string;
  allowedTransitions: ExceptionLifecycleStatus[];
}> = {
  new: { 
    label: "New", 
    color: "text-accent", 
    bgColor: "bg-accent/15",
    allowedTransitions: ["assigned", "escalated"]
  },
  assigned: { 
    label: "Assigned", 
    color: "text-primary", 
    bgColor: "bg-primary/15",
    allowedTransitions: ["in_progress", "escalated", "new"]
  },
  in_progress: { 
    label: "In Progress", 
    color: "text-warning", 
    bgColor: "bg-warning/15",
    allowedTransitions: ["resolved", "escalated", "assigned"]
  },
  resolved: { 
    label: "Resolved", 
    color: "text-success", 
    bgColor: "bg-success/15",
    allowedTransitions: ["approved", "rejected", "in_progress"]
  },
  approved: { 
    label: "Approved", 
    color: "text-success", 
    bgColor: "bg-success/20",
    allowedTransitions: ["closed"]
  },
  closed: { 
    label: "Closed", 
    color: "text-muted-foreground", 
    bgColor: "bg-muted",
    allowedTransitions: []
  },
  escalated: { 
    label: "Escalated", 
    color: "text-destructive", 
    bgColor: "bg-destructive/15",
    allowedTransitions: ["assigned", "in_progress"]
  },
  rejected: { 
    label: "Rejected", 
    color: "text-destructive", 
    bgColor: "bg-destructive/10",
    allowedTransitions: ["in_progress", "assigned"]
  },
};

// Category Labels
export const categoryLabels: Record<ExceptionCategory, string> = {
  missing_record: "Missing Record",
  duplicate_record: "Duplicate Record",
  amount_variance: "Amount Variance",
  data_mismatch: "Data Mismatch",
  calculation_error: "Calculation Error",
  sla_breach: "SLA Breach",
  status_mismatch: "Status Mismatch",
  other: "Other",
};
