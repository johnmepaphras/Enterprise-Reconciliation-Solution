// Reconciliation Types for Ixigo IQ

export type ReconciliationStatus = "draft" | "running" | "completed" | "failed";

export interface DataSource {
  id: string;
  name: string;
  type: "database" | "file" | "api" | "sftp";
}

export interface ReconciliationJob {
  id: string;
  name: string;
  description: string;
  status: ReconciliationStatus;
  sourcePrimary: DataSource;
  sourceSecondary: DataSource;
  createdAt: string;
  lastRunAt: string | null;
  scheduledAt: string | null;
  createdBy: string;
  matchRate: number | null;
  totalRecords: number | null;
  matchedRecords: number | null;
  unmatchedRecords: number | null;
  varianceAmount: number | null;
}

export interface ReconciliationResult {
  id: string;
  jobId: string;
  runDate: string;
  status: "success" | "partial" | "failed";
  totalSourceRecords: number;
  totalTargetRecords: number;
  matchedRecords: number;
  unmatchedSource: number;
  unmatchedTarget: number;
  varianceRecords: number;
  totalVarianceAmount: number;
  processingTimeMs: number;
}

export interface MatchedRecord {
  id: string;
  sourceId: string;
  targetId: string;
  sourceAmount: number;
  targetAmount: number;
  matchType: "exact" | "tolerance" | "manual";
  matchedAt: string;
}

export interface UnmatchedRecord {
  id: string;
  recordId: string;
  source: "primary" | "secondary";
  amount: number;
  date: string;
  reference: string;
  reason: string;
}

export interface VarianceRecord {
  id: string;
  sourceId: string;
  targetId: string;
  sourceAmount: number;
  targetAmount: number;
  varianceAmount: number;
  variancePercent: number;
  field: string;
}

export interface ReconciliationFilters {
  status?: ReconciliationStatus[];
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}
