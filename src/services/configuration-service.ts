// Configuration Service - Mock implementation for admin configuration

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export type ReconciliationType = 
  | 'booking_invoice'
  | 'supplier_statement'
  | 'cancellation_credit'
  | 'agent_master'
  | 'payment_gateway'
  | 'commission_earned';

export interface MatchingRule {
  id: string;
  reconciliationType: ReconciliationType;
  name: string;
  description: string;
  fieldA: string;
  fieldB: string;
  matchType: 'exact' | 'fuzzy' | 'numeric' | 'date';
  isEnabled: boolean;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface ToleranceConfig {
  id: string;
  reconciliationType: ReconciliationType;
  name: string;
  description: string;
  toleranceType: 'amount' | 'percentage' | 'days';
  value: number;
  unit: string;
  isEnabled: boolean;
}

export interface SLAConfig {
  id: string;
  exceptionSeverity: 'critical' | 'high' | 'medium' | 'low';
  resolutionHours: number;
  escalationHours: number;
  isEnabled: boolean;
}

export interface NotificationConfig {
  id: string;
  eventType: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
  recipients: string[];
}

// Mock Data
const mockMatchingRules: MatchingRule[] = [
  {
    id: 'MR-001',
    reconciliationType: 'booking_invoice',
    name: 'PNR Exact Match',
    description: 'Match booking PNR with invoice PNR exactly',
    fieldA: 'booking.pnr',
    fieldB: 'invoice.pnr',
    matchType: 'exact',
    isEnabled: true,
    priority: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'MR-002',
    reconciliationType: 'booking_invoice',
    name: 'Ticket Number Match',
    description: 'Match ticket numbers between booking and invoice',
    fieldA: 'booking.ticketNumber',
    fieldB: 'invoice.ticketNumber',
    matchType: 'exact',
    isEnabled: true,
    priority: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'MR-003',
    reconciliationType: 'booking_invoice',
    name: 'Passenger Count Validation',
    description: 'Validate passenger count matches between systems',
    fieldA: 'booking.passengerCount',
    fieldB: 'invoice.passengerCount',
    matchType: 'numeric',
    isEnabled: true,
    priority: 3,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'MR-004',
    reconciliationType: 'supplier_statement',
    name: 'Supplier PNR Match',
    description: 'Match PNR from supplier statement with IWEEN',
    fieldA: 'supplier.pnr',
    fieldB: 'iween.pnr',
    matchType: 'exact',
    isEnabled: true,
    priority: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-10T14:20:00Z',
  },
  {
    id: 'MR-005',
    reconciliationType: 'agent_master',
    name: 'PAN Number Match',
    description: 'Match agent by PAN number across systems',
    fieldA: 'iween.panNumber',
    fieldB: 'navision.panNumber',
    matchType: 'exact',
    isEnabled: true,
    priority: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-12T09:15:00Z',
  },
  {
    id: 'MR-006',
    reconciliationType: 'agent_master',
    name: 'Agent Name Fuzzy Match',
    description: 'Secondary match using fuzzy name comparison (≥95%)',
    fieldA: 'iween.agentName',
    fieldB: 'navision.vendorName',
    matchType: 'fuzzy',
    isEnabled: true,
    priority: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-12T09:15:00Z',
  },
  {
    id: 'MR-007',
    reconciliationType: 'payment_gateway',
    name: 'UTR Number Match',
    description: 'Match transactions by UTR number',
    fieldA: 'gateway.utrNumber',
    fieldB: 'ledger.utrNumber',
    matchType: 'exact',
    isEnabled: true,
    priority: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-08T16:45:00Z',
  },
  {
    id: 'MR-008',
    reconciliationType: 'commission_earned',
    name: 'Commission PNR Match',
    description: 'Match commission by PNR reference',
    fieldA: 'supplier.pnr',
    fieldB: 'internal.pnr',
    matchType: 'exact',
    isEnabled: true,
    priority: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-05T11:30:00Z',
  },
];

const mockToleranceConfigs: ToleranceConfig[] = [
  {
    id: 'TOL-001',
    reconciliationType: 'booking_invoice',
    name: 'Amount Variance Tolerance',
    description: 'Acceptable variance for booking vs invoice amounts',
    toleranceType: 'amount',
    value: 5,
    unit: '₹',
    isEnabled: true,
  },
  {
    id: 'TOL-002',
    reconciliationType: 'supplier_statement',
    name: 'Booking Amount Tolerance',
    description: 'Acceptable variance for supplier statement matching',
    toleranceType: 'amount',
    value: 10,
    unit: '₹',
    isEnabled: true,
  },
  {
    id: 'TOL-003',
    reconciliationType: 'payment_gateway',
    name: 'Settlement Date Tolerance',
    description: 'Days allowed for settlement date variance',
    toleranceType: 'days',
    value: 2,
    unit: 'days',
    isEnabled: true,
  },
  {
    id: 'TOL-004',
    reconciliationType: 'commission_earned',
    name: 'Commission Rate Tolerance',
    description: 'Acceptable percentage variance in commission',
    toleranceType: 'percentage',
    value: 0.5,
    unit: '%',
    isEnabled: true,
  },
  {
    id: 'TOL-005',
    reconciliationType: 'cancellation_credit',
    name: 'Refund Amount Tolerance',
    description: 'Acceptable variance for refund calculations',
    toleranceType: 'amount',
    value: 1,
    unit: '₹',
    isEnabled: false,
  },
];

const mockSLAConfigs: SLAConfig[] = [
  {
    id: 'SLA-001',
    exceptionSeverity: 'critical',
    resolutionHours: 4,
    escalationHours: 2,
    isEnabled: true,
  },
  {
    id: 'SLA-002',
    exceptionSeverity: 'high',
    resolutionHours: 8,
    escalationHours: 4,
    isEnabled: true,
  },
  {
    id: 'SLA-003',
    exceptionSeverity: 'medium',
    resolutionHours: 24,
    escalationHours: 12,
    isEnabled: true,
  },
  {
    id: 'SLA-004',
    exceptionSeverity: 'low',
    resolutionHours: 72,
    escalationHours: 48,
    isEnabled: true,
  },
];

const mockNotificationConfigs: NotificationConfig[] = [
  {
    id: 'NOT-001',
    eventType: 'Exception Created',
    emailEnabled: true,
    inAppEnabled: true,
    recipients: ['team-leads@ixigo.com', 'finance@ixigo.com'],
  },
  {
    id: 'NOT-002',
    eventType: 'SLA Breach Warning',
    emailEnabled: true,
    inAppEnabled: true,
    recipients: ['managers@ixigo.com', 'operations@ixigo.com'],
  },
  {
    id: 'NOT-003',
    eventType: 'Approval Required',
    emailEnabled: true,
    inAppEnabled: false,
    recipients: ['approvers@ixigo.com'],
  },
  {
    id: 'NOT-004',
    eventType: 'Reconciliation Completed',
    emailEnabled: false,
    inAppEnabled: true,
    recipients: ['all-users@ixigo.com'],
  },
];

export const configurationService = {
  async getMatchingRules(): Promise<MatchingRule[]> {
    await delay(500);
    return mockMatchingRules;
  },

  async updateMatchingRule(id: string, updates: Partial<MatchingRule>): Promise<{ success: boolean; message: string }> {
    await delay(800);
    return { success: true, message: 'Matching rule updated successfully' };
  },

  async toggleMatchingRule(id: string, isEnabled: boolean): Promise<{ success: boolean }> {
    await delay(400);
    return { success: true };
  },

  async getToleranceConfigs(): Promise<ToleranceConfig[]> {
    await delay(400);
    return mockToleranceConfigs;
  },

  async updateToleranceConfig(id: string, updates: Partial<ToleranceConfig>): Promise<{ success: boolean; message: string }> {
    await delay(800);
    return { success: true, message: 'Tolerance configuration updated successfully' };
  },

  async getSLAConfigs(): Promise<SLAConfig[]> {
    await delay(300);
    return mockSLAConfigs;
  },

  async updateSLAConfig(id: string, updates: Partial<SLAConfig>): Promise<{ success: boolean; message: string }> {
    await delay(800);
    return { success: true, message: 'SLA configuration updated successfully' };
  },

  async getNotificationConfigs(): Promise<NotificationConfig[]> {
    await delay(300);
    return mockNotificationConfigs;
  },

  async updateNotificationConfig(id: string, updates: Partial<NotificationConfig>): Promise<{ success: boolean }> {
    await delay(600);
    return { success: true };
  },
};
