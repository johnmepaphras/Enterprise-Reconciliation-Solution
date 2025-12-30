// Approval Service - Mock implementation for approval workflows

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'escalated';
export type ApprovalLevel = 'analyst' | 'manager' | 'admin' | 'finance';

export interface ApprovalStep {
  id: string;
  level: ApprovalLevel;
  approverName: string;
  approverRole: string;
  status: ApprovalStatus;
  actionDate?: string;
  comments?: string;
}

export interface MatchedTransaction {
  refId: string;
  category: string;
  ledgerAmount: number;
  bankAmount: number;
  variance: number;
}

export interface SupportingDocument {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'xlsx' | 'doc' | 'csv';
  uploadedBy: string;
}

export interface ApprovalRequest {
  id: string;
  exceptionId: string;
  exceptionType: string;
  reconciliationType: string;
  title: string;
  amount: number;
  currency: string;
  description: string;
  requestedBy: string;
  requestedAt: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  currentStep: number;
  approvalLevel: number;
  totalLevels: number;
  steps: ApprovalStep[];
  status: ApprovalStatus;
  reviewReason?: string;
  matchedTransactions?: MatchedTransaction[];
  totalMatchedRows?: number;
  supportingDocuments?: SupportingDocument[];
}

export interface ApprovalHistoryItem {
  id: string;
  action: 'submitted' | 'approved' | 'rejected' | 'escalated' | 'commented' | 'reassigned';
  performedBy: string;
  performedByRole: string;
  timestamp: string;
  comments?: string;
  previousStep?: string;
  newStep?: string;
}

// Mock data - Updated to match Ixigo IQ reconciliation context
const mockApprovalRequests: ApprovalRequest[] = [
  {
    id: 'APR-2024-001',
    exceptionId: 'EXC-2024-001',
    exceptionType: 'Amount Mismatch',
    reconciliationType: 'Booking vs Invoice',
    title: 'Amount Mismatch',
    amount: 15420.50,
    currency: 'INR',
    description: 'Invoice amount differs from booking by ₹2,420. Booking shows ₹15,420 but invoice shows ₹13,000.',
    requestedBy: 'Priya Sharma',
    requestedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    priority: 'high',
    currentStep: 1,
    approvalLevel: 2,
    totalLevels: 3,
    status: 'pending',
    reviewReason: 'Amount variance exceeds tolerance threshold of ₹100.',
    matchedTransactions: [
      { refId: 'BK-2024-0142', category: 'Ticket Booking', ledgerAmount: 15420.50, bankAmount: 13000.00, variance: 2420.50 },
    ],
    totalMatchedRows: 1,
    supportingDocuments: [
      { id: 'doc-1', name: 'Invoice_AI-2024-0142.pdf', size: '1.2 MB', type: 'pdf', uploadedBy: 'System' },
    ],
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'Priya Sharma',
        approverRole: 'Financial Analyst',
        status: 'approved',
        actionDate: new Date(Date.now() - 2 * 3600000).toISOString(),
        comments: 'Verified booking records. Amount discrepancy confirmed.',
      },
      {
        id: 'step-2',
        level: 'manager',
        approverName: 'Rahul Verma',
        approverRole: 'Operations Manager',
        status: 'pending',
      },
      {
        id: 'step-3',
        level: 'finance',
        approverName: 'Vikram Singh',
        approverRole: 'Finance Director',
        status: 'pending',
      },
    ],
  },
  {
    id: 'APR-2024-002',
    exceptionId: 'EXC-2024-003',
    exceptionType: 'Missing Invoice',
    reconciliationType: 'Booking vs Invoice',
    title: 'Missing Invoice',
    amount: 8750.00,
    currency: 'INR',
    description: 'Booking PNR ABC123 has no corresponding invoice in IWEEN system.',
    requestedBy: 'Amit Patel',
    requestedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    priority: 'critical',
    currentStep: 0,
    approvalLevel: 1,
    totalLevels: 2,
    status: 'pending',
    reviewReason: 'Invoice not found for completed booking. Manual verification required.',
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'Amit Patel',
        approverRole: 'Reconciliation Analyst',
        status: 'pending',
      },
      {
        id: 'step-2',
        level: 'manager',
        approverName: 'Rahul Verma',
        approverRole: 'Operations Manager',
        status: 'pending',
      },
    ],
  },
  {
    id: 'APR-2024-003',
    exceptionId: 'EXC-2024-005',
    exceptionType: 'Agent Code Mismatch',
    reconciliationType: 'Agent Master',
    title: 'Agent Code Mismatch',
    amount: 3200.00,
    currency: 'INR',
    description: 'Agent code in IWEEN does not match Navision. PAN verification required.',
    requestedBy: 'Sneha Reddy',
    requestedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
    priority: 'medium',
    currentStep: 2,
    approvalLevel: 3,
    totalLevels: 3,
    status: 'pending',
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'Sneha Reddy',
        approverRole: 'Master Data Analyst',
        status: 'approved',
        actionDate: new Date(Date.now() - 5 * 3600000).toISOString(),
        comments: 'PAN verification completed. Agent details confirmed.',
      },
      {
        id: 'step-2',
        level: 'manager',
        approverName: 'Arun Kumar',
        approverRole: 'Data Operations Manager',
        status: 'approved',
        actionDate: new Date(Date.now() - 4 * 3600000).toISOString(),
      },
      {
        id: 'step-3',
        level: 'finance',
        approverName: 'Sarah Chen',
        approverRole: 'Finance Controller',
        status: 'pending',
      },
    ],
  },
  {
    id: 'APR-2024-004',
    exceptionId: 'EXC-2024-007',
    exceptionType: 'Gateway Charges Mismatch',
    reconciliationType: 'Payment Gateway',
    title: 'Gateway Charges Mismatch',
    amount: 1850.00,
    currency: 'INR',
    description: 'Gateway charges differ by ₹150. Statement shows ₹1,850 but books show ₹1,700.',
    requestedBy: 'Deepak Gupta',
    requestedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    priority: 'low',
    currentStep: 1,
    approvalLevel: 2,
    totalLevels: 2,
    status: 'pending',
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'Deepak Gupta',
        approverRole: 'Payment Analyst',
        status: 'approved',
        actionDate: new Date(Date.now() - 7 * 3600000).toISOString(),
      },
      {
        id: 'step-2',
        level: 'manager',
        approverName: 'Meera Nair',
        approverRole: 'Treasury Manager',
        status: 'pending',
      },
    ],
  },
  {
    id: 'APR-2024-005',
    exceptionId: 'EXC-2024-009',
    exceptionType: 'Commission Rate Mismatch',
    reconciliationType: 'Commission Earned',
    title: 'Commission Rate Mismatch',
    amount: 4520.00,
    currency: 'INR',
    description: 'Commission rate from supplier differs from deal sheet by 0.5%.',
    requestedBy: 'Priya Sharma',
    requestedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    priority: 'high',
    currentStep: 0,
    approvalLevel: 1,
    totalLevels: 3,
    status: 'escalated',
    reviewReason: 'Escalated due to repeated commission discrepancies with this supplier.',
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'Priya Sharma',
        approverRole: 'Financial Analyst',
        status: 'pending',
      },
      {
        id: 'step-2',
        level: 'manager',
        approverName: 'Rahul Verma',
        approverRole: 'Operations Manager',
        status: 'pending',
      },
      {
        id: 'step-3',
        level: 'finance',
        approverName: 'Vikram Singh',
        approverRole: 'Finance Director',
        status: 'pending',
      },
    ],
  },
];

const mockApprovalHistory: Record<string, ApprovalHistoryItem[]> = {
  'APR-2024-001': [
    {
      id: 'hist-1',
      action: 'submitted',
      performedBy: 'Priya Sharma',
      performedByRole: 'Financial Analyst',
      timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
      comments: 'Submitting for manager approval.',
    },
    {
      id: 'hist-2',
      action: 'approved',
      performedBy: 'Priya Sharma',
      performedByRole: 'Financial Analyst',
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      comments: 'Verified booking records. Amount discrepancy confirmed.',
      previousStep: 'Analyst Review',
      newStep: 'Manager Approval',
    },
  ],
  'APR-2024-003': [
    {
      id: 'hist-1',
      action: 'submitted',
      performedBy: 'Sneha Reddy',
      performedByRole: 'Master Data Analyst',
      timestamp: new Date(Date.now() - 7 * 3600000).toISOString(),
    },
    {
      id: 'hist-2',
      action: 'approved',
      performedBy: 'Sneha Reddy',
      performedByRole: 'Master Data Analyst',
      timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
      comments: 'PAN verification completed.',
    },
    {
      id: 'hist-3',
      action: 'approved',
      performedBy: 'Arun Kumar',
      performedByRole: 'Data Operations Manager',
      timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
      comments: 'Approved for Finance review.',
      previousStep: 'Manager Review',
      newStep: 'Finance Approval',
    },
  ],
  'APR-2024-005': [
    {
      id: 'hist-1',
      action: 'submitted',
      performedBy: 'Priya Sharma',
      performedByRole: 'Financial Analyst',
      timestamp: new Date(Date.now() - 14 * 3600000).toISOString(),
    },
    {
      id: 'hist-2',
      action: 'escalated',
      performedBy: 'System',
      performedByRole: 'Auto-Escalation',
      timestamp: new Date(Date.now() - 12 * 3600000).toISOString(),
      comments: 'Auto-escalated due to repeated discrepancies with supplier.',
    },
  ],
};

export const approvalService = {
  async getPendingApprovals(): Promise<ApprovalRequest[]> {
    await delay(600);
    return mockApprovalRequests.filter(r => r.status === 'pending' || r.status === 'escalated');
  },

  async getAllApprovals(): Promise<ApprovalRequest[]> {
    await delay(600);
    return mockApprovalRequests;
  },

  async getApprovalById(id: string): Promise<ApprovalRequest | null> {
    await delay(300);
    return mockApprovalRequests.find(r => r.id === id) || null;
  },

  async getApprovalHistory(approvalId: string): Promise<ApprovalHistoryItem[]> {
    await delay(400);
    return mockApprovalHistory[approvalId] || [];
  },

  async approveRequest(approvalId: string, comments: string): Promise<{ success: boolean; message: string }> {
    await delay(800);
    return { 
      success: true, 
      message: `Approval ${approvalId} has been approved successfully.` 
    };
  },

  async rejectRequest(approvalId: string, comments: string): Promise<{ success: boolean; message: string }> {
    await delay(800);
    return { 
      success: true, 
      message: `Approval ${approvalId} has been rejected.` 
    };
  },

  async escalateRequest(approvalId: string, comments: string): Promise<{ success: boolean; message: string }> {
    await delay(800);
    return { 
      success: true, 
      message: `Approval ${approvalId} has been escalated.` 
    };
  },

  async addComment(approvalId: string, comment: string): Promise<{ success: boolean }> {
    await delay(500);
    return { success: true };
  },
};
