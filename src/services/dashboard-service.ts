import { mockDashboardStats, mockReconciliationJobs } from "@/data/mock-reconciliation-engine";
import { mockEnhancedExceptions } from "@/data/mock-exceptions-engine";

// Simulated network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface DashboardStats {
  totalReconciliations: number;
  reconciliationChange: number;
  matchedRecords: number;
  unmatchedRecords: number;
  matchRate: number;
  openExceptions: number;
  pendingApprovals: number;
  criticalExceptions: number;
  highExceptions: number;
  mediumExceptions: number;
  lowExceptions: number;
}

export interface ExceptionQueueItem {
  id: string;
  transactionId: string;
  source: string;
  sourceIcon: string;
  timestamp: string;
  variance: number;
  status: 'critical' | 'pending' | 'high' | 'resolved';
}

export interface RecentActivity {
  id: string;
  type: 'reconciliation' | 'exception' | 'approval';
  title: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed' | 'in_progress';
  link: string;
}

export interface TrendData {
  date: string;
  matched: number;
  unmatched: number;
  exceptions: number;
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    await delay(800);
    
    const exceptions = mockEnhancedExceptions;
    const criticalCount = exceptions.filter(e => e.severity === 'critical').length;
    const highCount = exceptions.filter(e => e.severity === 'high').length;
    const mediumCount = exceptions.filter(e => e.severity === 'medium').length;
    const lowCount = exceptions.filter(e => e.severity === 'low').length;
    const approvedCount = exceptions.filter(e => e.status === 'approved').length;
    const openExceptions = exceptions.filter(e => !['closed', 'approved'].includes(e.status)).length;

    // Calculate matched/unmatched from average match rate
    const avgMatchRate = Object.values(mockDashboardStats.matchRateByType).reduce((a, b) => a + b, 0) / 6;
    const totalRecords = 12500;
    const matchedRecords = Math.floor((avgMatchRate / 100) * totalRecords);
    const unmatchedRecords = totalRecords - matchedRecords;

    return {
      totalReconciliations: 14203,
      reconciliationChange: 2.4,
      matchedRecords: 13350,
      unmatchedRecords: 853,
      matchRate: 94,
      openExceptions,
      pendingApprovals: 15,
      criticalExceptions: 42,
      highExceptions: 156,
      mediumExceptions: mediumCount,
      lowExceptions: lowCount,
    };
  },

  async getRecentActivity(): Promise<RecentActivity[]> {
    await delay(600);

    const activities: RecentActivity[] = [
      {
        id: '1',
        type: 'reconciliation',
        title: 'Booking vs Invoice Reconciliation',
        description: 'Completed with 98.2% match rate',
        timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
        status: 'completed',
        link: '/reconciliations/job-001',
      },
      {
        id: '2',
        type: 'exception',
        title: 'Amount Mismatch - EXC-2024-003',
        description: 'Critical exception assigned to Sarah Chen',
        timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
        status: 'in_progress',
        link: '/exceptions/exc-003',
      },
      {
        id: '3',
        type: 'approval',
        title: 'Pending Approval - 5 Exceptions',
        description: 'Batch approval request from Operations team',
        timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
        status: 'pending',
        link: '/approvals',
      },
      {
        id: '4',
        type: 'reconciliation',
        title: 'Payment Gateway Reconciliation',
        description: 'Processing 1,247 transactions',
        timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
        status: 'in_progress',
        link: '/reconciliations/job-005',
      },
      {
        id: '5',
        type: 'exception',
        title: 'Missing Credit Note - EXC-2024-007',
        description: 'High severity, SLA breaching in 4 hours',
        timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
        status: 'pending',
        link: '/exceptions/exc-007',
      },
      {
        id: '6',
        type: 'reconciliation',
        title: 'Agent Master Sync Failed',
        description: 'Connection timeout to Navision',
        timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
        status: 'failed',
        link: '/reconciliations/job-004',
      },
    ];

    return activities;
  },

  async getTrendData(): Promise<TrendData[]> {
    await delay(500);
    
    return mockDashboardStats.trendData.map(item => {
      // Calculate matched/unmatched from match rate
      const totalRecords = 1800 + Math.floor(Math.random() * 200);
      const matched = Math.floor((item.matchRate / 100) * totalRecords);
      const unmatched = totalRecords - matched;
      
      return {
        date: item.date,
        matched,
        unmatched,
        exceptions: item.exceptions,
      };
    });
  },

  async getPendingApprovals(): Promise<{
    id: string;
    exceptionId: string;
    type: string;
    amount: number;
    requestedBy: string;
    requestedAt: string;
  }[]> {
    await delay(700);

    return [
      {
        id: 'apr-001',
        exceptionId: 'EXC-2024-001',
        type: 'Amount Mismatch',
        amount: 15420.50,
        requestedBy: 'Priya Sharma',
        requestedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
      },
      {
        id: 'apr-002',
        exceptionId: 'EXC-2024-003',
        type: 'Missing Invoice',
        amount: 8750.00,
        requestedBy: 'Rahul Verma',
        requestedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
      },
      {
        id: 'apr-003',
        exceptionId: 'EXC-2024-005',
        type: 'Agent Code Mismatch',
        amount: 3200.00,
        requestedBy: 'Amit Patel',
        requestedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
      },
    ];
  },

  async getReconciliationSummary(): Promise<{
    type: string;
    total: number;
    matched: number;
    matchRate: number;
  }[]> {
    await delay(400);

    return Object.entries(mockDashboardStats.matchRateByType).map(([type, rate]) => ({
      type: type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      total: Math.floor(Math.random() * 500) + 100,
      matched: Math.floor((rate / 100) * (Math.random() * 500 + 100)),
      matchRate: rate,
    }));
  },

  async getExceptionQueue(): Promise<ExceptionQueueItem[]> {
    await delay(500);
    
    return [
      {
        id: 'exc-001',
        transactionId: 'TX-2023-8891',
        source: 'Stripe',
        sourceIcon: 'stripe',
        timestamp: 'Oct 24, 10:42 AM',
        variance: -240.00,
        status: 'critical',
      },
      {
        id: 'exc-002',
        transactionId: 'SAP-9921-002',
        source: 'SAP ERP',
        sourceIcon: 'sap',
        timestamp: 'Oct 24, 09:15 AM',
        variance: 12.50,
        status: 'pending',
      },
      {
        id: 'exc-003',
        transactionId: 'QB-4421-109',
        source: 'QuickBooks',
        sourceIcon: 'quickbooks',
        timestamp: 'Oct 24, 08:30 AM',
        variance: -89.00,
        status: 'high',
      },
      {
        id: 'exc-004',
        transactionId: 'NET-7721-045',
        source: 'Netsuite',
        sourceIcon: 'netsuite',
        timestamp: 'Oct 23, 04:22 PM',
        variance: 156.75,
        status: 'pending',
      },
    ];
  },
};
