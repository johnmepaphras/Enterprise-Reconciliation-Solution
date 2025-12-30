// Reconciliation Types for Ixigo IQ

export type ReconciliationStatus = "draft" | "running" | "completed" | "failed";

// Reconciliation Type Enum - maps to specific field schemas
export type ReconciliationType = 
  | "bookings_invoicing"           // BM4 - Booking and Invoicing
  | "cancellation_credit_note"     // CR2 - Cancellation and Credit Note
  | "agent_master"                 // AO3 - Agent Code Creation
  | "supplier_statement"           // FR1 - Booking/Cancellation vs Supplier
  | "credit_card"                  // FR2 - Credit Card Reco
  | "payment_gateway"              // FR3 - Payment Gateway
  | "commission_earned";           // FR4 - Commission Earned

export interface DataSource {
  id: string;
  name: string;
  type: "database" | "file" | "api" | "sftp";
}

export interface ExceptionBreakdown {
  type: string;
  label: string;
  count: number;
  description: string;
}

export interface JobConfiguration {
  frequency: string;
  matchTolerance: string;
  autoApprove: string;
  owner: {
    name: string;
    initials: string;
  };
}

export interface RunHistoryEntry {
  id: string;
  status: "success" | "partial" | "failed";
  timestamp: string;
  runNumber: number;
}

export interface ReconciliationJob {
  id: string;
  name: string;
  description: string;
  status: ReconciliationStatus;
  reconciliationType: ReconciliationType; // NEW: Type determines field schema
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
  // New fields for enhanced UI
  sourceACount?: number;
  sourceBCount?: number;
  exceptions?: ExceptionBreakdown[];
  configuration?: JobConfiguration;
  runHistory?: RunHistoryEntry[];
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

// ===== TYPE-SPECIFIC RECORD INTERFACES =====

// BM4 - Booking and Invoicing Record
export interface BookingInvoicingRecord {
  id: string;
  sNo: number;
  bookingDate: string;
  pnr: string;
  bookingId: string;
  supplierId: string;
  supplierName: string;
  agentId: string;
  agentName: string;
  numberOfPax: number;
  baseFare: number;
  yqTax: number;
  yrTax: number;
  otherCharges: number;
  total: number;
  commission: number;
  anyOtherFee: number;
  invoiceStatus: "Matched" | "Unmatched" | "Variance";
  invoiceDate: string | null;
  invoiceNumber: string | null;
  tatForInvoicing: number | null; // days
  responsibility: string;
  remarks: string;
}

// CR2 - Cancellation and Credit Note Record
export interface CancellationCreditNoteRecord {
  id: string;
  sNo: number;
  bookingDate: string;
  pnr: string;
  bookingId: string;
  supplierId: string;
  supplierName: string;
  agentId: string;
  agentName: string;
  numberOfPax: number;
  baseFare: number;
  yqTax: number;
  yrTax: number;
  otherCharges: number;
  total: number;
  commission: number;
  invoiceNumber: string;
  cancellationDate: string;
  cancellationId: string;
  cancellationPax: number;
  cancellationBaseFare: number;
  cancellationYqTax: number;
  cancellationYrTax: number;
  cancellationOtherCharges: number;
  cancellationTotal: number;
  serviceCharge: number;
  netRefund: number;
  creditNoteStatus: "Matched" | "Unmatched" | "Pending";
  creditNoteNumber: string | null;
  tatForCn: number | null;
  refundStatus: "Completed" | "Pending" | "Failed";
  refundAmount: number;
  refundDate: string | null;
  responsibility: string;
  remarks: string;
}

// AO3 - Agent Master Record
export interface AgentMasterRecord {
  id: string;
  sNo: number;
  recoMonth: string;
  agentCodeIween: string;
  agentNameIween: string;
  creationDate: string;
  statusIween: "Active" | "Inactive";
  agentCodeNavision: string | null;
  agentNameNavision: string | null;
  statusNavision: "Active" | "Inactive" | null;
  deviation: boolean;
  category: string;
  reconciled: boolean;
  responsiblePerson: string;
  remarks: string;
}

// FR1 - Supplier Statement Record (Booking/Cancellation)
export interface SupplierStatementRecord {
  id: string;
  sNo: number;
  supplierName: string;
  recoMonth: string;
  pnr: string;
  numberOfPax: number;
  supplierInvoiceNumber: string;
  iweenInvoiceNumber: string;
  invoiceDate: string;
  bookingId: string;
  invoiceAmountSupplier: number;
  invoiceAmountIween: number;
  difference: number;
  exceptionClassification: string;
  responsiblePerson: string;
  closureRemarks: string;
  targetTimeline: string;
  status: "Closed" | "Pending";
  closureDate: string | null;
  remarks: string;
}

// FR2 - Credit Card Record
export interface CreditCardRecord {
  id: string;
  sNo: number;
  creditCard: string;
  creditCardNumber: string;
  transactionDate: string;
  supplierCode: string;
  supplierName: string;
  ticketNumber: string;
  amountCcStatement: number;
  passengerName: string;
  chargeType: string;
  pnr: string;
  bookingId: string;
  invoiceNumber: string;
  bookingDate: string;
  amountIween: number;
  deviation: number;
  status: "Closed" | "Pending";
  closureDate: string | null;
  remarks: string;
}

// FR3 - Payment Gateway Record
export interface PaymentGatewayRecord {
  id: string;
  sNo: number;
  recoMonth: string;
  transactionDate: string;
  agentName: string;
  agentId: string;
  pgTransactionId: string;
  amountPg: number;
  amountAgentLedger: number;
  difference: number;
  pgChargesPgStatement: number;
  pgChargesBooks: number;
  pgChargesDifference: number;
  category: string;
  status: "Closed" | "Pending";
  timeline: string;
  closureDate: string | null;
  remarks: string;
}

// FR4 - Commission Earned Record
export interface CommissionEarnedRecord {
  id: string;
  sNo: number;
  recoMonth: string;
  pnr: string;
  bookingId: string;
  numberOfPax: number;
  basicFare: number;
  yqTax: number;
  yrTax: number;
  otherCharges: number;
  total: number;
  commissionSupplierStatement: number;
  commissionPercentDealSheet: number;
  recalculatedCommission: number;
  difference: number;
  category: string;
  status: "Closed" | "Pending";
  timelineForClosure: string;
  closureDate: string | null;
  remarks: string;
}

// Union type for all record types
export type ReconciliationRecord = 
  | BookingInvoicingRecord
  | CancellationCreditNoteRecord
  | AgentMasterRecord
  | SupplierStatementRecord
  | CreditCardRecord
  | PaymentGatewayRecord
  | CommissionEarnedRecord;

// Metadata for reconciliation types
export const reconciliationTypeMetadata: Record<ReconciliationType, {
  label: string;
  sourceALabel: string;
  sourceBLabel: string;
  matchKey: string;
}> = {
  bookings_invoicing: {
    label: "Bookings vs Invoicing",
    sourceALabel: "GDS/LCC/Airline",
    sourceBLabel: "IWEEN Invoice",
    matchKey: "PNR + Booking ID"
  },
  cancellation_credit_note: {
    label: "Cancellation vs Credit Note",
    sourceALabel: "Cancellation System",
    sourceBLabel: "Credit Note System",
    matchKey: "PNR + Cancellation ID"
  },
  agent_master: {
    label: "Agent Master",
    sourceALabel: "IWEEN",
    sourceBLabel: "Navision",
    matchKey: "Agent Code + PAN"
  },
  supplier_statement: {
    label: "Supplier Statement",
    sourceALabel: "Supplier Statement",
    sourceBLabel: "IWEEN Booking",
    matchKey: "PNR + Invoice Number"
  },
  credit_card: {
    label: "Credit Card",
    sourceALabel: "CC Statement",
    sourceBLabel: "IWEEN Booking",
    matchKey: "Transaction ID + Amount"
  },
  payment_gateway: {
    label: "Payment Gateway",
    sourceALabel: "PG Statement",
    sourceBLabel: "Agent Ledger",
    matchKey: "PG Transaction ID"
  },
  commission_earned: {
    label: "Commission Earned",
    sourceALabel: "Supplier Statement",
    sourceBLabel: "Deal Sheet",
    matchKey: "PNR + Booking ID"
  }
};
