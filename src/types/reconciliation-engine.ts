// Reconciliation Engine Types for Ixigo IQ
// Comprehensive data model for 6 reconciliation types

// ============================================
// CORE ENUMS
// ============================================

export type ReconciliationType = 
  | "bookings_invoicing"
  | "supplier_statement"
  | "cancellation_credit"
  | "agent_master"
  | "payment_gateway"
  | "commission_earned";

export type ReconciliationJobStatus = "pending" | "running" | "completed" | "failed";

export type MatchStatus = "matched" | "unmatched" | "partial" | "exception";

// ============================================
// RECONCILIATION TEMPLATE
// ============================================

export interface ReconciliationTemplate {
  id: string;
  type: ReconciliationType;
  name: string;
  description: string;
  sourceAName: string;
  sourceBName: string;
  primaryMatchFields: string[];
  secondaryMatchFields?: string[];
  toleranceRules?: ToleranceRule[];
  exceptionTypes: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ToleranceRule {
  field: string;
  type: "exact" | "amount" | "percentage" | "fuzzy" | "date";
  tolerance?: number; // For amount/percentage
  fuzzyThreshold?: number; // For fuzzy matching (0-100)
  dateToleranceDays?: number;
}

// ============================================
// RECONCILIATION JOB
// ============================================

export interface ReconciliationJob {
  id: string;
  templateId: string;
  templateType: ReconciliationType;
  name: string;
  description: string;
  status: ReconciliationJobStatus;
  sourceAName: string;
  sourceBName: string;
  sourceARecordCount: number | null;
  sourceBRecordCount: number | null;
  matchedCount: number | null;
  unmatchedCount: number | null;
  partialMatchCount: number | null;
  exceptionCount: number | null;
  autoMatchPercentage: number | null;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  createdBy: string;
  periodStart?: string;
  periodEnd?: string;
}

// ============================================
// TYPE 1: BOOKINGS VS INVOICING
// ============================================

export interface BookingRecord {
  id: string;
  pnr: string;
  ticketNumber: string;
  bookingDate: string;
  travelDate: string;
  passengerNames: string[];
  passengerCount: number;
  origin: string;
  destination: string;
  airlineCode: string;
  flightNumber: string;
  bookingClass: string;
  baseFare: number;
  taxes: number;
  totalFare: number;
  bookingStatus: "confirmed" | "cancelled" | "pending";
  agentCode: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  pnr: string;
  ticketNumber: string;
  passengerNames: string[];
  passengerCount: number;
  baseFare: number;
  taxes: number;
  totalFare: number;
  agentCommission: number;
  agentCode: string;
  invoiceStatus: "active" | "cancelled" | "pending";
}

export type BookingsInvoicingExceptionType = 
  | "missing_invoice"
  | "extra_invoice"
  | "passenger_count_mismatch"
  | "amount_mismatch"
  | "agent_code_mismatch";

// ============================================
// TYPE 2: SUPPLIER STATEMENT VS IWEEN
// ============================================

export interface SupplierStatementRecord {
  id: string;
  supplierName: string;
  statementPeriod: string;
  pnr: string;
  ticketNumber: string;
  bookingDate: string;
  passengerNames: string[];
  route: string;
  baseFare: number;
  taxesAndSurcharges: number;
  totalBookingAmount: number;
  commissionAmount: number;
  netPayable: number;
  bookingStatus: "confirmed" | "cancelled" | "pending";
}

export interface IweenBookingRecord {
  id: string;
  pnr: string;
  ticketNumber: string;
  supplierName: string;
  bookingDate: string;
  passengerNames: string[];
  numberOfPassengers: number;
  route: string;
  baseFare: number;
  taxes: number;
  totalBookingAmount: number;
  bookingStatus: "confirmed" | "cancelled" | "pending";
}

export type SupplierStatementExceptionType = 
  | "missing_in_iween"
  | "missing_in_supplier"
  | "duplicate_pnr"
  | "amount_variance"
  | "status_mismatch";

// ============================================
// TYPE 3: CANCELLATION VS CREDIT NOTE
// ============================================

export interface CancellationRecord {
  id: string;
  pnr: string;
  ticketNumber: string;
  cancellationDate: string;
  passengerCountCancelled: number;
  originalFare: number;
  cancellationPenalty: number;
  refundableAmount: number;
  cancellationStatus: "processed" | "pending" | "rejected";
}

export interface CreditNoteRecord {
  id: string;
  creditNoteNumber: string;
  creditNoteDate: string;
  pnr: string;
  ticketNumber: string;
  passengerCount: number;
  originalFare: number;
  cancellationPenalty: number;
  serviceCharges: number;
  refundAmount: number;
  creditNoteStatus: "issued" | "pending" | "cancelled";
}

export type CancellationCreditExceptionType = 
  | "missing_credit_note"
  | "orphan_credit_note"
  | "passenger_mismatch"
  | "amount_calculation_error"
  | "delayed_credit_note";

// ============================================
// TYPE 4: AGENT MASTER (IWEEN VS NAVISION)
// ============================================

export interface IweenAgentRecord {
  id: string;
  agentId: string;
  agentCode: string;
  agentName: string;
  panNumber: string;
  contactDetails: string;
  address: string;
  bankDetails: string;
  agentStatus: "active" | "inactive" | "suspended";
}

export interface NavisionAgentRecord {
  id: string;
  vendorCode: string;
  vendorName: string;
  panNumber: string;
  contactDetails: string;
  address: string;
  bankDetails: string;
  status: "active" | "inactive" | "suspended";
}

export type AgentMasterExceptionType = 
  | "missing_in_navision"
  | "missing_in_iween"
  | "pan_duplicate"
  | "data_mismatch"
  | "status_mismatch";

// ============================================
// TYPE 5: PAYMENT GATEWAY
// ============================================

export interface PaymentGatewayRecord {
  id: string;
  utrNumber: string;
  paymentDate: string;
  grossAmount: number;
  gatewayCharges: number;
  gst: number;
  netSettlementAmount: number;
  paymentStatus: "success" | "pending" | "failed";
}

export interface AgentCollectionRecord {
  id: string;
  receiptNumber: string;
  receiptDate: string;
  agentCode: string;
  utrNumber: string;
  amountReceived: number;
  gatewayCharges: number;
  netAmount: number;
}

export type PaymentGatewayExceptionType = 
  | "missing_in_books"
  | "missing_in_gateway"
  | "amount_mismatch"
  | "gateway_charges_mismatch"
  | "settlement_delay";

// ============================================
// TYPE 6: COMMISSION EARNED
// ============================================

export interface SupplierCommissionRecord {
  id: string;
  supplierName: string;
  pnr: string;
  baseFare: number;
  commissionPercentage: number;
  commissionAmount: number;
  tds: number;
  netCommission: number;
}

export interface InternalCommissionRecord {
  id: string;
  pnr: string;
  supplierName: string;
  baseFare: number;
  dealSheetCommissionRate: number;
  calculatedCommission: number;
}

export interface DealSheetRecord {
  id: string;
  supplierName: string;
  effectiveFrom: string;
  effectiveTo: string;
  commissionStructure: string;
  incentives: string;
}

export type CommissionExceptionType = 
  | "rate_mismatch"
  | "calculation_error"
  | "missing_pnr"
  | "incentive_not_applied"
  | "tds_variance";

// ============================================
// MATCHED RECORD (Generic)
// ============================================

export interface MatchedRecord {
  id: string;
  jobId: string;
  sourceARecordId: string;
  sourceBRecordId: string;
  matchStatus: MatchStatus;
  matchType: "auto" | "manual" | "partial";
  matchConfidence: number;
  matchedFields: string[];
  mismatchedFields?: string[];
  varianceAmount?: number;
  matchedAt: string;
  matchedBy?: string;
}

// ============================================
// RECONCILIATION TYPE METADATA
// ============================================

export const reconciliationTypeMetadata: Record<ReconciliationType, {
  name: string;
  description: string;
  sourceALabel: string;
  sourceBLabel: string;
  primaryKeys: string[];
  exceptionTypes: string[];
}> = {
  bookings_invoicing: {
    name: "Bookings vs Invoicing",
    description: "Ensure every booking has a correct invoice in IWEEN",
    sourceALabel: "Airline/GDS/LCC Booking Portal",
    sourceBLabel: "IWEEN Invoicing System",
    primaryKeys: ["PNR", "Ticket Number"],
    exceptionTypes: ["Missing Invoice", "Extra Invoice", "Passenger Count Mismatch", "Amount Mismatch", "Agent Code Mismatch"],
  },
  supplier_statement: {
    name: "Supplier Statement vs IWEEN",
    description: "Ensure bookings per supplier statement are accurately recorded in IWEEN",
    sourceALabel: "Supplier Statement",
    sourceBLabel: "IWEEN Booking Records",
    primaryKeys: ["PNR", "Ticket Number"],
    exceptionTypes: ["Missing in IWEEN", "Missing in Supplier Statement", "Duplicate PNR", "Amount Variance", "Status Mismatch"],
  },
  cancellation_credit: {
    name: "Cancellation vs Credit Note",
    description: "Ensure every cancellation has a correct credit note in IWEEN",
    sourceALabel: "Cancellation Portal",
    sourceBLabel: "IWEEN Credit Notes",
    primaryKeys: ["PNR", "Ticket Number"],
    exceptionTypes: ["Missing Credit Note", "Orphan Credit Note", "Passenger Mismatch", "Amount Calculation Error", "Delayed Credit Note"],
  },
  agent_master: {
    name: "Agent Master (IWEEN vs Navision)",
    description: "Ensure agent codes are consistently created in both systems",
    sourceALabel: "IWEEN Agent Master",
    sourceBLabel: "Navision Agent Master",
    primaryKeys: ["PAN Number"],
    exceptionTypes: ["Missing in Navision", "Missing in IWEEN", "PAN Duplicate", "Data Mismatch", "Status Mismatch"],
  },
  payment_gateway: {
    name: "Payment Gateway",
    description: "Ensure payments and gateway charges are correctly recorded",
    sourceALabel: "Payment Gateway Statement",
    sourceBLabel: "Agent Collection Ledger",
    primaryKeys: ["UTR Number"],
    exceptionTypes: ["Missing in Books", "Missing in Gateway", "Amount Mismatch", "Gateway Charges Mismatch", "Settlement Delay"],
  },
  commission_earned: {
    name: "Commission Earned",
    description: "Ensure commission earned matches agreed deal sheet terms",
    sourceALabel: "Supplier Statement",
    sourceBLabel: "Internal Commission Calculation",
    primaryKeys: ["PNR"],
    exceptionTypes: ["Rate Mismatch", "Calculation Error", "Missing PNR", "Incentive Not Applied", "TDS Variance"],
  },
};
