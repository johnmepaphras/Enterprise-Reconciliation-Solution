import { 
  ReconciliationJob, 
  ReconciliationResult, 
  MatchedRecord, 
  UnmatchedRecord, 
  VarianceRecord,
  BookingInvoicingRecord,
  CancellationCreditNoteRecord,
  AgentMasterRecord,
  SupplierStatementRecord,
  CreditCardRecord,
  PaymentGatewayRecord,
  CommissionEarnedRecord,
  ReconciliationType
} from "@/types/reconciliation";

export const mockDataSources = {
  orderSystem: { id: "ds-001", name: "Order System", type: "database" as const },
  erp: { id: "ds-002", name: "ERP", type: "database" as const },
  extVendor: { id: "ds-003", name: "Ext Vendor", type: "api" as const },
  internal: { id: "ds-004", name: "Internal", type: "database" as const },
  supportSystem: { id: "ds-005", name: "Support System", type: "api" as const },
  accounting: { id: "ds-006", name: "Accounting", type: "database" as const },
  iween: { id: "ds-007", name: "IWEEN", type: "database" as const },
  navision: { id: "ds-008", name: "Navision", type: "database" as const },
  pgLogs: { id: "ds-009", name: "PG Logs", type: "file" as const },
  bank: { id: "ds-010", name: "Bank", type: "sftp" as const },
  salesData: { id: "ds-011", name: "Sales Data", type: "database" as const },
  vendorReports: { id: "ds-012", name: "Vendor Reports", type: "api" as const },
  ccStatement: { id: "ds-013", name: "CC Statement", type: "file" as const },
  supplierStatement: { id: "ds-014", name: "Supplier Statement", type: "api" as const },
};

export const mockReconciliationJobs: ReconciliationJob[] = [
  {
    id: "rec-inv-042",
    name: "Bookings vs Invoicing",
    description: "Order System ↔ ERP",
    status: "completed",
    reconciliationType: "bookings_invoicing",
    sourcePrimary: mockDataSources.orderSystem,
    sourceSecondary: mockDataSources.erp,
    createdAt: "2024-01-15T09:00:00Z",
    lastRunAt: "2024-01-20T10:30:00Z",
    scheduledAt: "2024-01-21T04:00:00Z",
    createdBy: "John Doe",
    matchRate: 92,
    totalRecords: 14205,
    matchedRecords: 13068,
    unmatchedRecords: 1137,
    varianceAmount: 1240.50,
    sourceACount: 14205,
    sourceBCount: 14198,
    exceptions: [
      { type: "amount_mismatch", label: "Amount Mismatch", count: 428, description: "Discrepancies in total value between Booking and Invoice exceeding tolerance." },
      { type: "missing_invoice", label: "Missing Invoice", count: 501, description: "Booking exists in source system but no corresponding invoice found in ERP." },
      { type: "date_variance", label: "Date Variance", count: 208, description: "Invoice date predates booking date by more than 24 hours." },
    ],
    configuration: {
      frequency: "Daily @ 04:00 AM",
      matchTolerance: "0.05 USD",
      autoApprove: "Enabled (>99% Match)",
      owner: { name: "John Doe", initials: "JD" },
    },
    runHistory: [
      { id: "run-042", status: "success", timestamp: "Yesterday, 04:15 PM", runNumber: 42 },
      { id: "run-041", status: "success", timestamp: "Jan 18, 04:12 PM", runNumber: 41 },
      { id: "run-040", status: "partial", timestamp: "Jan 17, 04:20 PM", runNumber: 40 },
    ],
  },
  {
    id: "rec-sup-031",
    name: "Supplier Statement vs IWEEN",
    description: "Ext Vendor ↔ Internal",
    status: "completed",
    reconciliationType: "supplier_statement",
    sourcePrimary: mockDataSources.extVendor,
    sourceSecondary: mockDataSources.internal,
    createdAt: "2024-01-10T14:30:00Z",
    lastRunAt: "2024-01-19T14:30:00Z",
    scheduledAt: "2024-01-21T04:00:00Z",
    createdBy: "Sarah Chen",
    matchRate: 99.4,
    totalRecords: 5430,
    matchedRecords: 5400,
    unmatchedRecords: 30,
    varianceAmount: 245.00,
    sourceACount: 5430,
    sourceBCount: 5430,
    exceptions: [
      { type: "amount_mismatch", label: "Amount Mismatch", count: 18, description: "Value difference exceeds ±₹10 tolerance." },
      { type: "missing_record", label: "Missing Record", count: 12, description: "Statement entry not found in IWEEN." },
    ],
    configuration: {
      frequency: "Daily @ 04:00 AM",
      matchTolerance: "₹10",
      autoApprove: "Enabled (>99% Match)",
      owner: { name: "Sarah Chen", initials: "SC" },
    },
    runHistory: [
      { id: "run-031", status: "success", timestamp: "Yesterday, 04:15 PM", runNumber: 31 },
    ],
  },
  {
    id: "rec-can-018",
    name: "Cancellation vs Credit Note",
    description: "Support System → Accounting",
    status: "completed",
    reconciliationType: "cancellation_credit_note",
    sourcePrimary: mockDataSources.supportSystem,
    sourceSecondary: mockDataSources.accounting,
    createdAt: "2024-01-05T11:00:00Z",
    lastRunAt: "2024-01-19T23:00:00Z",
    scheduledAt: "2024-01-20T23:00:00Z",
    createdBy: "Emily Watson",
    matchRate: 84,
    totalRecords: 890,
    matchedRecords: 750,
    unmatchedRecords: 140,
    varianceAmount: 8420.25,
    sourceACount: 890,
    sourceBCount: 800,
    exceptions: [
      { type: "missing_credit_note", label: "Missing Credit Note", count: 95, description: "Cancellation processed but credit note not issued." },
      { type: "amount_mismatch", label: "Amount Mismatch", count: 45, description: "Credit note amount differs from cancellation refund." },
    ],
    configuration: {
      frequency: "Daily @ 11:00 PM",
      matchTolerance: "0.00 USD",
      autoApprove: "Disabled",
      owner: { name: "Emily Watson", initials: "EW" },
    },
    runHistory: [
      { id: "run-018", status: "partial", timestamp: "Yesterday, 11:05 PM", runNumber: 18 },
    ],
  },
  {
    id: "rec-agm-055",
    name: "Agent Master",
    description: "IWEEN ↔ Navision",
    status: "completed",
    reconciliationType: "agent_master",
    sourcePrimary: mockDataSources.iween,
    sourceSecondary: mockDataSources.navision,
    createdAt: "2024-01-01T00:00:00Z",
    lastRunAt: "2024-01-18T02:00:00Z",
    scheduledAt: "2024-02-01T02:00:00Z",
    createdBy: "James Wilson",
    matchRate: 95,
    totalRecords: 2100,
    matchedRecords: 2000,
    unmatchedRecords: 100,
    varianceAmount: 0,
    sourceACount: 2100,
    sourceBCount: 2050,
    exceptions: [
      { type: "pan_mismatch", label: "PAN Mismatch", count: 42, description: "PAN number does not match exactly between systems." },
      { type: "name_fuzzy_fail", label: "Name Fuzzy Fail", count: 58, description: "Agent name similarity below 95% threshold." },
    ],
    configuration: {
      frequency: "Monthly @ 02:00 AM",
      matchTolerance: "95% Name Similarity",
      autoApprove: "Disabled",
      owner: { name: "James Wilson", initials: "JW" },
    },
    runHistory: [
      { id: "run-055", status: "success", timestamp: "Jan 18, 02:15 AM", runNumber: 55 },
    ],
  },
  {
    id: "rec-pg-089",
    name: "Payment Gateway",
    description: "PG Logs ↔ Bank",
    status: "completed",
    reconciliationType: "payment_gateway",
    sourcePrimary: mockDataSources.pgLogs,
    sourceSecondary: mockDataSources.bank,
    createdAt: "2024-01-18T16:00:00Z",
    lastRunAt: "2024-01-20T06:00:00Z",
    scheduledAt: "2024-01-21T06:00:00Z",
    createdBy: "Lisa Park",
    matchRate: 99.9,
    totalRecords: 25400,
    matchedRecords: 25390,
    unmatchedRecords: 10,
    varianceAmount: 156.80,
    sourceACount: 25400,
    sourceBCount: 25398,
    exceptions: [
      { type: "utr_not_found", label: "UTR Not Found", count: 8, description: "UTR number from PG not found in bank statement." },
      { type: "amount_mismatch", label: "Amount Mismatch", count: 2, description: "Settlement amount differs from transaction amount." },
    ],
    configuration: {
      frequency: "Daily @ 06:00 AM",
      matchTolerance: "0.00 USD",
      autoApprove: "Enabled (>99% Match)",
      owner: { name: "Lisa Park", initials: "LP" },
    },
    runHistory: [
      { id: "run-089", status: "success", timestamp: "Today, 06:05 AM", runNumber: 89 },
      { id: "run-088", status: "success", timestamp: "Yesterday, 06:03 AM", runNumber: 88 },
    ],
  },
  {
    id: "rec-com-022",
    name: "Commission Earned",
    description: "Sales Data ↔ Vendor Reports",
    status: "running",
    reconciliationType: "commission_earned",
    sourcePrimary: mockDataSources.salesData,
    sourceSecondary: mockDataSources.vendorReports,
    createdAt: "2024-01-12T10:00:00Z",
    lastRunAt: "2024-01-19T10:00:00Z",
    scheduledAt: null,
    createdBy: "David Kim",
    matchRate: 91.6,
    totalRecords: 1200,
    matchedRecords: 1100,
    unmatchedRecords: 50,
    varianceAmount: 3245.00,
    sourceACount: 1200,
    sourceBCount: 1150,
    exceptions: [
      { type: "rate_mismatch", label: "Rate Mismatch", count: 32, description: "Commission rate differs from deal sheet terms." },
      { type: "missing_pnr", label: "Missing PNR", count: 18, description: "PNR not found in vendor commission report." },
    ],
    configuration: {
      frequency: "Weekly @ 10:00 AM",
      matchTolerance: "0.5%",
      autoApprove: "Disabled",
      owner: { name: "David Kim", initials: "DK" },
    },
    runHistory: [
      { id: "run-022", status: "success", timestamp: "Jan 19, 10:12 AM", runNumber: 22 },
    ],
  },
  {
    id: "rec-cc-015",
    name: "Credit Card Reconciliation",
    description: "CC Statement ↔ IWEEN",
    status: "completed",
    reconciliationType: "credit_card",
    sourcePrimary: mockDataSources.ccStatement,
    sourceSecondary: mockDataSources.iween,
    createdAt: "2024-01-08T09:00:00Z",
    lastRunAt: "2024-01-20T08:00:00Z",
    scheduledAt: "2024-01-21T08:00:00Z",
    createdBy: "Michael Brown",
    matchRate: 97.5,
    totalRecords: 3200,
    matchedRecords: 3120,
    unmatchedRecords: 80,
    varianceAmount: 4520.00,
    sourceACount: 3200,
    sourceBCount: 3180,
    exceptions: [
      { type: "amount_mismatch", label: "Amount Mismatch", count: 55, description: "CC statement amount differs from IWEEN booking." },
      { type: "missing_booking", label: "Missing Booking", count: 25, description: "CC transaction not found in IWEEN." },
    ],
    configuration: {
      frequency: "Daily @ 08:00 AM",
      matchTolerance: "₹5",
      autoApprove: "Enabled (>98% Match)",
      owner: { name: "Michael Brown", initials: "MB" },
    },
    runHistory: [
      { id: "run-015", status: "success", timestamp: "Today, 08:10 AM", runNumber: 15 },
    ],
  },
];

export const mockReconciliationResults: Record<string, ReconciliationResult> = {
  "rec-inv-042": {
    id: "result-042",
    jobId: "rec-inv-042",
    runDate: "2024-01-20T10:30:00Z",
    status: "success",
    totalSourceRecords: 14205,
    totalTargetRecords: 14198,
    matchedRecords: 13068,
    unmatchedSource: 650,
    unmatchedTarget: 487,
    varianceRecords: 1137,
    totalVarianceAmount: 1240.50,
    processingTimeMs: 45230,
  },
  "rec-sup-031": {
    id: "result-031",
    jobId: "rec-sup-031",
    runDate: "2024-01-19T14:30:00Z",
    status: "success",
    totalSourceRecords: 5430,
    totalTargetRecords: 5430,
    matchedRecords: 5400,
    unmatchedSource: 15,
    unmatchedTarget: 15,
    varianceRecords: 30,
    totalVarianceAmount: 245.00,
    processingTimeMs: 32100,
  },
  "rec-pg-089": {
    id: "result-089",
    jobId: "rec-pg-089",
    runDate: "2024-01-20T06:00:00Z",
    status: "success",
    totalSourceRecords: 25400,
    totalTargetRecords: 25398,
    matchedRecords: 25390,
    unmatchedSource: 5,
    unmatchedTarget: 3,
    varianceRecords: 10,
    totalVarianceAmount: 156.80,
    processingTimeMs: 12450,
  },
  "rec-can-018": {
    id: "result-018",
    jobId: "rec-can-018",
    runDate: "2024-01-19T23:00:00Z",
    status: "partial",
    totalSourceRecords: 890,
    totalTargetRecords: 800,
    matchedRecords: 750,
    unmatchedSource: 95,
    unmatchedTarget: 45,
    varianceRecords: 140,
    totalVarianceAmount: 8420.25,
    processingTimeMs: 18500,
  },
  "rec-agm-055": {
    id: "result-055",
    jobId: "rec-agm-055",
    runDate: "2024-01-18T02:00:00Z",
    status: "success",
    totalSourceRecords: 2100,
    totalTargetRecords: 2050,
    matchedRecords: 2000,
    unmatchedSource: 50,
    unmatchedTarget: 50,
    varianceRecords: 100,
    totalVarianceAmount: 0,
    processingTimeMs: 8200,
  },
  "rec-cc-015": {
    id: "result-015",
    jobId: "rec-cc-015",
    runDate: "2024-01-20T08:00:00Z",
    status: "success",
    totalSourceRecords: 3200,
    totalTargetRecords: 3180,
    matchedRecords: 3120,
    unmatchedSource: 40,
    unmatchedTarget: 40,
    varianceRecords: 80,
    totalVarianceAmount: 4520.00,
    processingTimeMs: 22300,
  },
};

// Generic matched/unmatched/variance for backward compatibility
export const mockMatchedRecords: MatchedRecord[] = [
  { id: "m-001", sourceId: "TXN-2024-001234", targetId: "BANK-5678", sourceAmount: 15000.00, targetAmount: 15000.00, matchType: "exact", matchedAt: "2024-01-20T06:01:00Z" },
  { id: "m-002", sourceId: "TXN-2024-001235", targetId: "BANK-5679", sourceAmount: 8750.50, targetAmount: 8750.50, matchType: "exact", matchedAt: "2024-01-20T06:01:02Z" },
  { id: "m-003", sourceId: "TXN-2024-001236", targetId: "BANK-5680", sourceAmount: 23400.00, targetAmount: 23400.00, matchType: "exact", matchedAt: "2024-01-20T06:01:05Z" },
  { id: "m-004", sourceId: "TXN-2024-001237", targetId: "BANK-5681", sourceAmount: 5000.00, targetAmount: 4999.50, matchType: "tolerance", matchedAt: "2024-01-20T06:01:08Z" },
  { id: "m-005", sourceId: "TXN-2024-001238", targetId: "BANK-5682", sourceAmount: 12500.00, targetAmount: 12500.00, matchType: "exact", matchedAt: "2024-01-20T06:01:10Z" },
];

export const mockUnmatchedRecords: UnmatchedRecord[] = [
  { id: "u-001", recordId: "TXN-2024-001250", source: "primary", amount: 3200.00, date: "2024-01-19", reference: "INV-2024-0892", reason: "No corresponding bank entry" },
  { id: "u-002", recordId: "BANK-5695", source: "secondary", amount: 1500.00, date: "2024-01-19", reference: "CHK-4521", reason: "Unidentified deposit" },
  { id: "u-003", recordId: "TXN-2024-001252", source: "primary", amount: 8900.00, date: "2024-01-18", reference: "PO-2024-1102", reason: "Timing difference - pending clearance" },
  { id: "u-004", recordId: "BANK-5698", source: "secondary", amount: 450.25, date: "2024-01-18", reference: "FEE-JAN", reason: "Bank fee not recorded" },
];

export const mockVarianceRecords: VarianceRecord[] = [
  { id: "v-001", sourceId: "TXN-2024-001260", targetId: "BANK-5700", sourceAmount: 10000.00, targetAmount: 9850.00, varianceAmount: 150.00, variancePercent: 1.5, field: "amount" },
  { id: "v-002", sourceId: "TXN-2024-001261", targetId: "BANK-5701", sourceAmount: 5500.00, targetAmount: 5475.50, varianceAmount: 24.50, variancePercent: 0.45, field: "amount" },
  { id: "v-003", sourceId: "TXN-2024-001262", targetId: "BANK-5702", sourceAmount: 22000.00, targetAmount: 22100.00, varianceAmount: -100.00, variancePercent: -0.45, field: "amount" },
];

// ===== TYPE-SPECIFIC MOCK RECORDS =====

// BM4 - Booking and Invoicing Records
export const mockBookingInvoicingRecords: BookingInvoicingRecord[] = [
  { id: "bi-001", sNo: 1, bookingDate: "2024-01-15", pnr: "ABC123", bookingId: "BK-2024-0001", supplierId: "SUP-001", supplierName: "Air India", agentId: "AGT-101", agentName: "TravelMax", numberOfPax: 2, baseFare: 12000, yqTax: 1500, yrTax: 200, otherCharges: 300, total: 14000, commission: 420, anyOtherFee: 50, invoiceStatus: "Matched", invoiceDate: "2024-01-15", invoiceNumber: "INV-2024-0001", tatForInvoicing: 0, responsibility: "System", remarks: "" },
  { id: "bi-002", sNo: 2, bookingDate: "2024-01-15", pnr: "DEF456", bookingId: "BK-2024-0002", supplierId: "SUP-002", supplierName: "IndiGo", agentId: "AGT-102", agentName: "FlightHub", numberOfPax: 1, baseFare: 5500, yqTax: 800, yrTax: 100, otherCharges: 150, total: 6550, commission: 196.50, anyOtherFee: 25, invoiceStatus: "Matched", invoiceDate: "2024-01-15", invoiceNumber: "INV-2024-0002", tatForInvoicing: 0, responsibility: "System", remarks: "" },
  { id: "bi-003", sNo: 3, bookingDate: "2024-01-16", pnr: "GHI789", bookingId: "BK-2024-0003", supplierId: "SUP-001", supplierName: "Air India", agentId: "AGT-103", agentName: "BookMyTrip", numberOfPax: 4, baseFare: 48000, yqTax: 6000, yrTax: 800, otherCharges: 1200, total: 56000, commission: 1680, anyOtherFee: 200, invoiceStatus: "Unmatched", invoiceDate: null, invoiceNumber: null, tatForInvoicing: null, responsibility: "Finance", remarks: "Invoice pending creation" },
  { id: "bi-004", sNo: 4, bookingDate: "2024-01-16", pnr: "JKL012", bookingId: "BK-2024-0004", supplierId: "SUP-003", supplierName: "SpiceJet", agentId: "AGT-101", agentName: "TravelMax", numberOfPax: 2, baseFare: 8000, yqTax: 1000, yrTax: 150, otherCharges: 200, total: 9350, commission: 280.50, anyOtherFee: 35, invoiceStatus: "Variance", invoiceDate: "2024-01-16", invoiceNumber: "INV-2024-0004", tatForInvoicing: 0, responsibility: "Audit", remarks: "Amount mismatch ₹150" },
  { id: "bi-005", sNo: 5, bookingDate: "2024-01-17", pnr: "MNO345", bookingId: "BK-2024-0005", supplierId: "SUP-002", supplierName: "IndiGo", agentId: "AGT-104", agentName: "SkyBooker", numberOfPax: 3, baseFare: 21000, yqTax: 2700, yrTax: 360, otherCharges: 540, total: 24600, commission: 738, anyOtherFee: 90, invoiceStatus: "Matched", invoiceDate: "2024-01-17", invoiceNumber: "INV-2024-0005", tatForInvoicing: 0, responsibility: "System", remarks: "" },
];

// CR2 - Cancellation and Credit Note Records
export const mockCancellationCreditNoteRecords: CancellationCreditNoteRecord[] = [
  { id: "cn-001", sNo: 1, bookingDate: "2024-01-10", pnr: "CAN001", bookingId: "BK-2024-0100", supplierId: "SUP-001", supplierName: "Air India", agentId: "AGT-101", agentName: "TravelMax", numberOfPax: 2, baseFare: 15000, yqTax: 2000, yrTax: 250, otherCharges: 350, total: 17600, commission: 528, invoiceNumber: "INV-2024-0100", cancellationDate: "2024-01-18", cancellationId: "CXL-001", cancellationPax: 2, cancellationBaseFare: 15000, cancellationYqTax: 2000, cancellationYrTax: 250, cancellationOtherCharges: 350, cancellationTotal: 17600, serviceCharge: 2500, netRefund: 15100, creditNoteStatus: "Matched", creditNoteNumber: "CN-2024-0001", tatForCn: 1, refundStatus: "Completed", refundAmount: 15100, refundDate: "2024-01-19", responsibility: "System", remarks: "" },
  { id: "cn-002", sNo: 2, bookingDate: "2024-01-12", pnr: "CAN002", bookingId: "BK-2024-0101", supplierId: "SUP-002", supplierName: "IndiGo", agentId: "AGT-102", agentName: "FlightHub", numberOfPax: 1, baseFare: 6000, yqTax: 800, yrTax: 100, otherCharges: 150, total: 7050, commission: 211.50, invoiceNumber: "INV-2024-0101", cancellationDate: "2024-01-19", cancellationId: "CXL-002", cancellationPax: 1, cancellationBaseFare: 6000, cancellationYqTax: 800, cancellationYrTax: 100, cancellationOtherCharges: 150, cancellationTotal: 7050, serviceCharge: 1000, netRefund: 6050, creditNoteStatus: "Pending", creditNoteNumber: null, tatForCn: null, refundStatus: "Pending", refundAmount: 0, refundDate: null, responsibility: "Finance", remarks: "Credit note pending" },
  { id: "cn-003", sNo: 3, bookingDate: "2024-01-08", pnr: "CAN003", bookingId: "BK-2024-0102", supplierId: "SUP-003", supplierName: "SpiceJet", agentId: "AGT-103", agentName: "BookMyTrip", numberOfPax: 3, baseFare: 24000, yqTax: 3000, yrTax: 400, otherCharges: 600, total: 28000, commission: 840, invoiceNumber: "INV-2024-0102", cancellationDate: "2024-01-17", cancellationId: "CXL-003", cancellationPax: 1, cancellationBaseFare: 8000, cancellationYqTax: 1000, cancellationYrTax: 133, cancellationOtherCharges: 200, cancellationTotal: 9333, serviceCharge: 1500, netRefund: 7833, creditNoteStatus: "Unmatched", creditNoteNumber: "CN-2024-0002", tatForCn: 2, refundStatus: "Completed", refundAmount: 7500, refundDate: "2024-01-19", responsibility: "Audit", remarks: "Amount variance ₹333" },
];

// AO3 - Agent Master Records
export const mockAgentMasterRecords: AgentMasterRecord[] = [
  { id: "am-001", sNo: 1, recoMonth: "Jan 2024", agentCodeIween: "AGT-101", agentNameIween: "TravelMax India Pvt Ltd", creationDate: "2023-06-15", statusIween: "Active", agentCodeNavision: "NAV-101", agentNameNavision: "TravelMax India Pvt Ltd", statusNavision: "Active", deviation: false, category: "", reconciled: true, responsiblePerson: "James Wilson", remarks: "" },
  { id: "am-002", sNo: 2, recoMonth: "Jan 2024", agentCodeIween: "AGT-102", agentNameIween: "FlightHub Services", creationDate: "2023-08-20", statusIween: "Active", agentCodeNavision: "NAV-102", agentNameNavision: "FlightHub Services Pvt Ltd", statusNavision: "Active", deviation: true, category: "Name Fuzzy Fail", reconciled: false, responsiblePerson: "Finance Team", remarks: "Name mismatch - Pvt Ltd suffix" },
  { id: "am-003", sNo: 3, recoMonth: "Jan 2024", agentCodeIween: "AGT-103", agentNameIween: "BookMyTrip", creationDate: "2023-11-10", statusIween: "Active", agentCodeNavision: null, agentNameNavision: null, statusNavision: null, deviation: true, category: "Agent Code missed to be created in Navision", reconciled: false, responsiblePerson: "IT Support", remarks: "Pending Navision creation" },
  { id: "am-004", sNo: 4, recoMonth: "Jan 2024", agentCodeIween: "AGT-104", agentNameIween: "SkyBooker Travel", creationDate: "2024-01-05", statusIween: "Active", agentCodeNavision: "NAV-104", agentNameNavision: "SkyBooker Travel", statusNavision: "Inactive", deviation: true, category: "Status Mismatch", reconciled: false, responsiblePerson: "Operations", remarks: "Active in IWEEN but Inactive in Navision" },
  { id: "am-005", sNo: 5, recoMonth: "Jan 2024", agentCodeIween: "AGT-105", agentNameIween: "Global Flights", creationDate: "2023-04-22", statusIween: "Active", agentCodeNavision: "NAV-105", agentNameNavision: "Global Flights", statusNavision: "Active", deviation: false, category: "", reconciled: true, responsiblePerson: "System", remarks: "" },
];

// FR1 - Supplier Statement Records
export const mockSupplierStatementRecords: SupplierStatementRecord[] = [
  { id: "ss-001", sNo: 1, supplierName: "Air India", recoMonth: "Jan 2024", pnr: "SS001", numberOfPax: 2, supplierInvoiceNumber: "AI-INV-2024-001", iweenInvoiceNumber: "INV-2024-0201", invoiceDate: "2024-01-15", bookingId: "BK-SS-001", invoiceAmountSupplier: 28500, invoiceAmountIween: 28500, difference: 0, exceptionClassification: "", responsiblePerson: "System", closureRemarks: "", targetTimeline: "", status: "Closed", closureDate: "2024-01-15", remarks: "Auto-matched" },
  { id: "ss-002", sNo: 2, supplierName: "IndiGo", recoMonth: "Jan 2024", pnr: "SS002", numberOfPax: 1, supplierInvoiceNumber: "6E-INV-2024-001", iweenInvoiceNumber: "INV-2024-0202", invoiceDate: "2024-01-16", bookingId: "BK-SS-002", invoiceAmountSupplier: 8750, invoiceAmountIween: 8720, difference: 30, exceptionClassification: "Amount Mismatch", responsiblePerson: "Finance Team", closureRemarks: "Under review", targetTimeline: "2024-01-25", status: "Pending", closureDate: null, remarks: "Tax calculation difference" },
  { id: "ss-003", sNo: 3, supplierName: "Air India", recoMonth: "Jan 2024", pnr: "SS003", numberOfPax: 4, supplierInvoiceNumber: "AI-INV-2024-002", iweenInvoiceNumber: "", invoiceDate: "2024-01-17", bookingId: "", invoiceAmountSupplier: 112000, invoiceAmountIween: 0, difference: 112000, exceptionClassification: "Invoice not in IWEEN", responsiblePerson: "Operations", closureRemarks: "Booking pending creation", targetTimeline: "2024-01-22", status: "Pending", closureDate: null, remarks: "Manual booking required" },
  { id: "ss-004", sNo: 4, supplierName: "SpiceJet", recoMonth: "Jan 2024", pnr: "SS004", numberOfPax: 2, supplierInvoiceNumber: "SG-INV-2024-001", iweenInvoiceNumber: "INV-2024-0204", invoiceDate: "2024-01-18", bookingId: "BK-SS-004", invoiceAmountSupplier: 15200, invoiceAmountIween: 15200, difference: 0, exceptionClassification: "", responsiblePerson: "System", closureRemarks: "", targetTimeline: "", status: "Closed", closureDate: "2024-01-18", remarks: "Auto-matched" },
];

// FR2 - Credit Card Records
export const mockCreditCardRecords: CreditCardRecord[] = [
  { id: "cc-001", sNo: 1, creditCard: "HDFC Corporate", creditCardNumber: "****4521", transactionDate: "2024-01-15", supplierCode: "SUP-001", supplierName: "Air India", ticketNumber: "TKT-2024-0001", amountCcStatement: 28500, passengerName: "Rajesh Kumar", chargeType: "Ticket Purchase", pnr: "CC001", bookingId: "BK-CC-001", invoiceNumber: "INV-2024-0301", bookingDate: "2024-01-15", amountIween: 28500, deviation: 0, status: "Closed", closureDate: "2024-01-16", remarks: "" },
  { id: "cc-002", sNo: 2, creditCard: "ICICI Business", creditCardNumber: "****7832", transactionDate: "2024-01-16", supplierCode: "SUP-002", supplierName: "IndiGo", ticketNumber: "TKT-2024-0002", amountCcStatement: 12450, passengerName: "Priya Sharma", chargeType: "Ticket Purchase", pnr: "CC002", bookingId: "BK-CC-002", invoiceNumber: "INV-2024-0302", bookingDate: "2024-01-16", amountIween: 12400, deviation: 50, status: "Pending", closureDate: null, remarks: "Amount mismatch under review" },
  { id: "cc-003", sNo: 3, creditCard: "HDFC Corporate", creditCardNumber: "****4521", transactionDate: "2024-01-17", supplierCode: "SUP-003", supplierName: "SpiceJet", ticketNumber: "TKT-2024-0003", amountCcStatement: 9200, passengerName: "Amit Patel", chargeType: "Ticket Purchase", pnr: "CC003", bookingId: "", invoiceNumber: "", bookingDate: "", amountIween: 0, deviation: 9200, status: "Pending", closureDate: null, remarks: "Booking not found in IWEEN" },
  { id: "cc-004", sNo: 4, creditCard: "SBI Corporate", creditCardNumber: "****9912", transactionDate: "2024-01-18", supplierCode: "SUP-001", supplierName: "Air India", ticketNumber: "TKT-2024-0004", amountCcStatement: 45000, passengerName: "Sunil Mehta", chargeType: "Ticket Purchase", pnr: "CC004", bookingId: "BK-CC-004", invoiceNumber: "INV-2024-0304", bookingDate: "2024-01-18", amountIween: 45000, deviation: 0, status: "Closed", closureDate: "2024-01-19", remarks: "" },
];

// FR3 - Payment Gateway Records
export const mockPaymentGatewayRecords: PaymentGatewayRecord[] = [
  { id: "pg-001", sNo: 1, recoMonth: "Jan 2024", transactionDate: "2024-01-15", agentName: "TravelMax India", agentId: "AGT-101", pgTransactionId: "PG-TXN-2024-0001", amountPg: 150000, amountAgentLedger: 150000, difference: 0, pgChargesPgStatement: 2250, pgChargesBooks: 2250, pgChargesDifference: 0, category: "", status: "Closed", timeline: "", closureDate: "2024-01-16", remarks: "" },
  { id: "pg-002", sNo: 2, recoMonth: "Jan 2024", transactionDate: "2024-01-16", agentName: "FlightHub Services", agentId: "AGT-102", pgTransactionId: "PG-TXN-2024-0002", amountPg: 85000, amountAgentLedger: 84500, difference: 500, pgChargesPgStatement: 1275, pgChargesBooks: 1267.50, pgChargesDifference: 7.50, category: "Amount mismatch", status: "Pending", timeline: "2024-01-25", closureDate: null, remarks: "Under investigation" },
  { id: "pg-003", sNo: 3, recoMonth: "Jan 2024", transactionDate: "2024-01-17", agentName: "SkyBooker Travel", agentId: "AGT-104", pgTransactionId: "PG-TXN-2024-0003", amountPg: 225000, amountAgentLedger: 0, difference: 225000, pgChargesPgStatement: 3375, pgChargesBooks: 0, pgChargesDifference: 3375, category: "Offline Payments pending to be recognised in IWEEN", status: "Pending", timeline: "2024-01-22", closureDate: null, remarks: "Manual entry required" },
  { id: "pg-004", sNo: 4, recoMonth: "Jan 2024", transactionDate: "2024-01-18", agentName: "BookMyTrip", agentId: "AGT-103", pgTransactionId: "PG-TXN-2024-0004", amountPg: 62500, amountAgentLedger: 62500, difference: 0, pgChargesPgStatement: 937.50, pgChargesBooks: 937.50, pgChargesDifference: 0, category: "", status: "Closed", timeline: "", closureDate: "2024-01-19", remarks: "" },
  { id: "pg-005", sNo: 5, recoMonth: "Jan 2024", transactionDate: "2024-01-19", agentName: "Global Flights", agentId: "AGT-105", pgTransactionId: "PG-TXN-2024-0005", amountPg: 18500, amountAgentLedger: 37000, difference: -18500, pgChargesPgStatement: 277.50, pgChargesBooks: 555, pgChargesDifference: -277.50, category: "Duplicate Entries in IWEEN", status: "Pending", timeline: "2024-01-24", closureDate: null, remarks: "Duplicate payment recorded" },
];

// FR4 - Commission Earned Records
export const mockCommissionEarnedRecords: CommissionEarnedRecord[] = [
  { id: "ce-001", sNo: 1, recoMonth: "Jan 2024", pnr: "COM001", bookingId: "BK-COM-001", numberOfPax: 2, basicFare: 24000, yqTax: 3000, yrTax: 400, otherCharges: 600, total: 28000, commissionSupplierStatement: 840, commissionPercentDealSheet: 3, recalculatedCommission: 840, difference: 0, category: "", status: "Closed", timelineForClosure: "", closureDate: "2024-01-16", remarks: "" },
  { id: "ce-002", sNo: 2, recoMonth: "Jan 2024", pnr: "COM002", bookingId: "BK-COM-002", numberOfPax: 1, basicFare: 8500, yqTax: 1200, yrTax: 150, otherCharges: 200, total: 10050, commissionSupplierStatement: 255, commissionPercentDealSheet: 3, recalculatedCommission: 301.50, difference: -46.50, category: "Incorrect (less) Commission rate applied by Supplier", status: "Pending", timelineForClosure: "2024-01-28", closureDate: null, remarks: "Supplier confirmation pending" },
  { id: "ce-003", sNo: 3, recoMonth: "Jan 2024", pnr: "COM003", bookingId: "BK-COM-003", numberOfPax: 4, basicFare: 64000, yqTax: 8000, yrTax: 1000, otherCharges: 1500, total: 74500, commissionSupplierStatement: 2235, commissionPercentDealSheet: 2.5, recalculatedCommission: 1862.50, difference: 372.50, category: "Incorrect (more) commission rate applied while creating booking", status: "Pending", timelineForClosure: "2024-01-26", closureDate: null, remarks: "Booking team to verify" },
  { id: "ce-004", sNo: 4, recoMonth: "Jan 2024", pnr: "COM004", bookingId: "BK-COM-004", numberOfPax: 2, basicFare: 18000, yqTax: 2400, yrTax: 300, otherCharges: 450, total: 21150, commissionSupplierStatement: 634.50, commissionPercentDealSheet: 3, recalculatedCommission: 634.50, difference: 0, category: "", status: "Closed", timelineForClosure: "", closureDate: "2024-01-18", remarks: "" },
  { id: "ce-005", sNo: 5, recoMonth: "Jan 2024", pnr: "COM005", bookingId: "BK-COM-005", numberOfPax: 3, basicFare: 42000, yqTax: 5400, yrTax: 700, otherCharges: 1050, total: 49150, commissionSupplierStatement: 1474.50, commissionPercentDealSheet: 3, recalculatedCommission: 1474.50, difference: 0, category: "", status: "Closed", timelineForClosure: "", closureDate: "2024-01-19", remarks: "" },
];

// Helper to get type-specific records by job type
export const getRecordsByType = (type: ReconciliationType) => {
  switch (type) {
    case "bookings_invoicing":
      return { matched: mockBookingInvoicingRecords.filter(r => r.invoiceStatus === "Matched"), unmatched: mockBookingInvoicingRecords.filter(r => r.invoiceStatus === "Unmatched"), variance: mockBookingInvoicingRecords.filter(r => r.invoiceStatus === "Variance") };
    case "cancellation_credit_note":
      return { matched: mockCancellationCreditNoteRecords.filter(r => r.creditNoteStatus === "Matched"), unmatched: mockCancellationCreditNoteRecords.filter(r => r.creditNoteStatus === "Pending"), variance: mockCancellationCreditNoteRecords.filter(r => r.creditNoteStatus === "Unmatched") };
    case "agent_master":
      return { matched: mockAgentMasterRecords.filter(r => r.reconciled), unmatched: mockAgentMasterRecords.filter(r => !r.reconciled && r.agentCodeNavision === null), variance: mockAgentMasterRecords.filter(r => !r.reconciled && r.agentCodeNavision !== null) };
    case "supplier_statement":
      return { matched: mockSupplierStatementRecords.filter(r => r.status === "Closed"), unmatched: mockSupplierStatementRecords.filter(r => r.status === "Pending" && r.iweenInvoiceNumber === ""), variance: mockSupplierStatementRecords.filter(r => r.status === "Pending" && r.iweenInvoiceNumber !== "") };
    case "credit_card":
      return { matched: mockCreditCardRecords.filter(r => r.status === "Closed"), unmatched: mockCreditCardRecords.filter(r => r.status === "Pending" && r.bookingId === ""), variance: mockCreditCardRecords.filter(r => r.status === "Pending" && r.bookingId !== "") };
    case "payment_gateway":
      return { matched: mockPaymentGatewayRecords.filter(r => r.status === "Closed"), unmatched: mockPaymentGatewayRecords.filter(r => r.status === "Pending" && r.category.includes("pending")), variance: mockPaymentGatewayRecords.filter(r => r.status === "Pending" && !r.category.includes("pending")) };
    case "commission_earned":
      return { matched: mockCommissionEarnedRecords.filter(r => r.status === "Closed"), unmatched: [], variance: mockCommissionEarnedRecords.filter(r => r.status === "Pending") };
    default:
      return { matched: [], unmatched: [], variance: [] };
  }
};
