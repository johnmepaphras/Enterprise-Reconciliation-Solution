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

// Mock data
const mockApprovalRequests: ApprovalRequest[] = [
  {
    id: 'REQ-2024-889',
    exceptionId: 'EXC-2024-001',
    exceptionType: 'Amount Mismatch',
    reconciliationType: 'Payroll Reconciliation',
    title: 'Payroll Reconciliation - Q3',
    amount: 450200.00,
    currency: 'USD',
    description: 'Invoice amount differs from booking by $2,420. Booking shows $450,200 but invoice shows $447,780.',
    requestedBy: 'Sarah Jenkins',
    requestedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    priority: 'high',
    currentStep: 1,
    approvalLevel: 2,
    totalLevels: 3,
    status: 'pending',
    reviewReason: 'This reconciliation exceeds the automated threshold of $50k. Manual approval from a Controller is required before final ledger posting.',
    matchedTransactions: [
      { refId: 'TX-99201', category: 'Direct Deposit - US', ledgerAmount: 125000.00, bankAmount: 125000.00, variance: 0 },
      { refId: 'TX-99202', category: 'Tax Withholding', ledgerAmount: 45200.00, bankAmount: 45200.00, variance: 0 },
      { refId: 'TX-99205', category: 'Benefits Adj.', ledgerAmount: 12050.00, bankAmount: 12045.00, variance: -5.00 },
    ],
    totalMatchedRows: 145,
    supportingDocuments: [
      { id: 'doc-1', name: 'ADP_Report_Oct.pdf', size: '2.4 MB', type: 'pdf', uploadedBy: 'System' },
      { id: 'doc-2', name: 'Variance_Analysis.xlsx', size: '845 KB', type: 'xlsx', uploadedBy: 'S. Jenkins' },
    ],
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'Sarah Jenkins',
        approverRole: 'Payroll Analyst',
        status: 'approved',
        actionDate: new Date(Date.now() - 2 * 3600000).toISOString(),
        comments: 'Verified payroll records. Variance confirmed.',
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
    id: 'REQ-2024-882',
    exceptionId: 'EXC-2024-003',
    exceptionType: 'Missing Invoice',
    reconciliationType: 'AWS Infrastructure Variance',
    title: 'AWS Infrastructure Variance',
    amount: 12450.00,
    currency: 'USD',
    description: 'Cloud infrastructure costs exceed budget by $2,450.',
    requestedBy: 'Mike Ross',
    requestedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    priority: 'critical',
    currentStep: 0,
    approvalLevel: 1,
    totalLevels: 2,
    status: 'pending',
    reviewReason: 'AWS costs have increased beyond allocated budget. Requires finance approval.',
    matchedTransactions: [
      { refId: 'AWS-001', category: 'EC2 Instances', ledgerAmount: 8500.00, bankAmount: 8750.00, variance: 250.00 },
      { refId: 'AWS-002', category: 'S3 Storage', ledgerAmount: 2200.00, bankAmount: 2200.00, variance: 0 },
    ],
    totalMatchedRows: 45,
    supportingDocuments: [
      { id: 'doc-3', name: 'AWS_Invoice_Oct.pdf', size: '1.2 MB', type: 'pdf', uploadedBy: 'System' },
    ],
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'Mike Ross',
        approverRole: 'Cloud Analyst',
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
    id: 'REQ-2024-875',
    exceptionId: 'EXC-2024-005',
    exceptionType: 'Transfer Mismatch',
    reconciliationType: 'Inter-company Transfer',
    title: 'Inter-company Transfer',
    amount: 85000.00,
    currency: 'USD',
    description: 'Inter-company transfer between US and UK entities requires verification.',
    requestedBy: 'Elena Fisher',
    requestedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    priority: 'medium',
    currentStep: 2,
    approvalLevel: 3,
    totalLevels: 3,
    status: 'pending',
    matchedTransactions: [
      { refId: 'IC-101', category: 'Wire Transfer', ledgerAmount: 85000.00, bankAmount: 85000.00, variance: 0 },
    ],
    totalMatchedRows: 12,
    supportingDocuments: [
      { id: 'doc-4', name: 'Transfer_Auth.pdf', size: '540 KB', type: 'pdf', uploadedBy: 'E. Fisher' },
    ],
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'Elena Fisher',
        approverRole: 'Treasury Analyst',
        status: 'approved',
        actionDate: new Date(Date.now() - 48 * 3600000).toISOString(),
      },
      {
        id: 'step-2',
        level: 'manager',
        approverName: 'Arun Kumar',
        approverRole: 'Treasury Manager',
        status: 'approved',
        actionDate: new Date(Date.now() - 36 * 3600000).toISOString(),
      },
      {
        id: 'step-3',
        level: 'finance',
        approverName: 'Sarah Chen',
        approverRole: 'CFO',
        status: 'pending',
      },
    ],
  },
  {
    id: 'REQ-2024-871',
    exceptionId: 'EXC-2024-007',
    exceptionType: 'Marketing Spend',
    reconciliationType: 'Marketing Ad Spend Q3',
    title: 'Marketing Ad Spend Q3',
    amount: 210500.00,
    currency: 'USD',
    description: 'Q3 marketing ad spend requires reconciliation with vendor invoices.',
    requestedBy: 'David Kim',
    requestedAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    priority: 'high',
    currentStep: 1,
    approvalLevel: 2,
    totalLevels: 3,
    status: 'pending',
    reviewReason: 'High-value marketing spend requires CMO and CFO approval.',
    matchedTransactions: [
      { refId: 'MKT-201', category: 'Google Ads', ledgerAmount: 125000.00, bankAmount: 125000.00, variance: 0 },
      { refId: 'MKT-202', category: 'Meta Ads', ledgerAmount: 85500.00, bankAmount: 85500.00, variance: 0 },
    ],
    totalMatchedRows: 89,
    supportingDocuments: [
      { id: 'doc-5', name: 'Q3_Ad_Summary.xlsx', size: '1.8 MB', type: 'xlsx', uploadedBy: 'D. Kim' },
      { id: 'doc-6', name: 'Vendor_Invoices.pdf', size: '3.2 MB', type: 'pdf', uploadedBy: 'System' },
    ],
    steps: [
      {
        id: 'step-1',
        level: 'analyst',
        approverName: 'David Kim',
        approverRole: 'Marketing Ops',
        status: 'approved',
        actionDate: new Date(Date.now() - 36 * 3600000).toISOString(),
      },
      {
        id: 'step-2',
        level: 'manager',
        approverName: 'Meera Nair',
        approverRole: 'CMO',
        status: 'pending',
      },
      {
        id: 'step-3',
        level: 'finance',
        approverName: 'Vikram Singh',
        approverRole: 'CFO',
        status: 'pending',
      },
    ],
  },
];

const mockApprovalHistory: Record<string, ApprovalHistoryItem[]> = {
  'REQ-2024-889': [
    {
      id: 'hist-1',
      action: 'submitted',
      performedBy: 'Sarah Jenkins',
      performedByRole: 'Payroll Analyst',
      timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
      comments: 'Submitting for manager approval.',
    },
    {
      id: 'hist-2',
      action: 'approved',
      performedBy: 'Sarah Jenkins',
      performedByRole: 'Payroll Analyst',
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      comments: 'Verified payroll records. Variance confirmed.',
      previousStep: 'Analyst Review',
      newStep: 'Manager Approval',
    },
  ],
  'REQ-2024-875': [
    {
      id: 'hist-1',
      action: 'submitted',
      performedBy: 'Elena Fisher',
      performedByRole: 'Treasury Analyst',
      timestamp: new Date(Date.now() - 50 * 3600000).toISOString(),
    },
    {
      id: 'hist-2',
      action: 'approved',
      performedBy: 'Elena Fisher',
      performedByRole: 'Treasury Analyst',
      timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
      comments: 'Transfer documentation verified.',
    },
    {
      id: 'hist-3',
      action: 'approved',
      performedBy: 'Arun Kumar',
      performedByRole: 'Treasury Manager',
      timestamp: new Date(Date.now() - 36 * 3600000).toISOString(),
      comments: 'Approved for CFO review.',
      previousStep: 'Manager Review',
      newStep: 'CFO Approval',
    },
  ],
  'REQ-2024-871': [
    {
      id: 'hist-1',
      action: 'submitted',
      performedBy: 'David Kim',
      performedByRole: 'Marketing Ops',
      timestamp: new Date(Date.now() - 48 * 3600000).toISOString(),
    },
    {
      id: 'hist-2',
      action: 'approved',
      performedBy: 'David Kim',
      performedByRole: 'Marketing Ops',
      timestamp: new Date(Date.now() - 36 * 3600000).toISOString(),
      comments: 'All vendor invoices reconciled.',
      previousStep: 'Marketing Review',
      newStep: 'CMO Approval',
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
