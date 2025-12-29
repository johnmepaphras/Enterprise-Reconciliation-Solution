// Reports Service - Mock implementation for reports module

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export type ReportCategory = 'reconciliation' | 'exception' | 'compliance' | 'performance' | 'financial';
export type ReportFormat = 'pdf' | 'excel' | 'csv';

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: ReportCategory;
  frequency: 'daily' | 'weekly' | 'monthly' | 'on-demand';
  lastGenerated?: string;
  estimatedTime: string;
  formats: ReportFormat[];
  parameters: ReportParameter[];
}

export interface ReportParameter {
  id: string;
  name: string;
  type: 'date-range' | 'select' | 'multi-select';
  options?: { label: string; value: string }[];
  required: boolean;
}

export interface GeneratedReport {
  id: string;
  templateId: string;
  templateName: string;
  generatedAt: string;
  generatedBy: string;
  format: ReportFormat;
  status: 'completed' | 'generating' | 'failed';
  downloadUrl?: string;
  fileSize?: string;
  parameters: Record<string, string>;
}

export interface ReportMetrics {
  totalReportsGenerated: number;
  reportsThisMonth: number;
  averageGenerationTime: string;
  mostPopularReport: string;
  scheduledReports: number;
  matchRate: number;
  matchRateChange: number;
  totalVolume: string;
  volumeChange: number;
  openExceptions: number;
  exceptionChange: number;
  slaAdherence: number;
  slaTarget: number;
  dailyVolume: { day: string; matched: number; unmatched: number }[];
  exceptionAging: { range: string; count: number; percentage: number; color: string }[];
}

const mockReportTemplates: ReportTemplate[] = [
  {
    id: 'RPT-001',
    name: 'Reconciliation Summary',
    description: 'Daily summary of all reconciliation jobs including match rates, exceptions, and trends.',
    category: 'reconciliation',
    frequency: 'daily',
    lastGenerated: new Date(Date.now() - 2 * 3600000).toISOString(),
    estimatedTime: '2-3 min',
    formats: ['pdf', 'excel'],
    parameters: [
      { id: 'date-range', name: 'Date Range', type: 'date-range', required: true },
      { 
        id: 'recon-type', 
        name: 'Reconciliation Type', 
        type: 'multi-select', 
        options: [
          { label: 'Booking vs Invoice', value: 'booking_invoice' },
          { label: 'Supplier Statement', value: 'supplier_statement' },
          { label: 'Cancellation vs Credit', value: 'cancellation_credit' },
          { label: 'Agent Master', value: 'agent_master' },
          { label: 'Payment Gateway', value: 'payment_gateway' },
          { label: 'Commission Earned', value: 'commission_earned' },
        ],
        required: false,
      },
    ],
  },
  {
    id: 'RPT-002',
    name: 'Exception Aging Report',
    description: 'Detailed breakdown of open exceptions by age, severity, and status with SLA compliance metrics.',
    category: 'exception',
    frequency: 'weekly',
    lastGenerated: new Date(Date.now() - 24 * 3600000).toISOString(),
    estimatedTime: '3-5 min',
    formats: ['pdf', 'excel', 'csv'],
    parameters: [
      { id: 'date-range', name: 'Date Range', type: 'date-range', required: true },
      { 
        id: 'severity', 
        name: 'Severity', 
        type: 'multi-select', 
        options: [
          { label: 'Critical', value: 'critical' },
          { label: 'High', value: 'high' },
          { label: 'Medium', value: 'medium' },
          { label: 'Low', value: 'low' },
        ],
        required: false,
      },
    ],
  },
  {
    id: 'RPT-003',
    name: 'SLA Compliance Report',
    description: 'Track SLA adherence across all exception types with breach analysis and team performance.',
    category: 'compliance',
    frequency: 'monthly',
    lastGenerated: new Date(Date.now() - 7 * 24 * 3600000).toISOString(),
    estimatedTime: '5-7 min',
    formats: ['pdf', 'excel'],
    parameters: [
      { id: 'date-range', name: 'Date Range', type: 'date-range', required: true },
    ],
  },
  {
    id: 'RPT-004',
    name: 'Match Rate Trend Analysis',
    description: 'Historical analysis of match rates by reconciliation type with variance indicators.',
    category: 'performance',
    frequency: 'weekly',
    lastGenerated: new Date(Date.now() - 3 * 24 * 3600000).toISOString(),
    estimatedTime: '4-6 min',
    formats: ['pdf', 'excel'],
    parameters: [
      { id: 'date-range', name: 'Date Range', type: 'date-range', required: true },
      { 
        id: 'recon-type', 
        name: 'Reconciliation Type', 
        type: 'select', 
        options: [
          { label: 'All Types', value: 'all' },
          { label: 'Booking vs Invoice', value: 'booking_invoice' },
          { label: 'Supplier Statement', value: 'supplier_statement' },
          { label: 'Cancellation vs Credit', value: 'cancellation_credit' },
          { label: 'Agent Master', value: 'agent_master' },
          { label: 'Payment Gateway', value: 'payment_gateway' },
          { label: 'Commission Earned', value: 'commission_earned' },
        ],
        required: false,
      },
    ],
  },
  {
    id: 'RPT-005',
    name: 'Financial Variance Report',
    description: 'Detailed breakdown of amount mismatches and their financial impact by category.',
    category: 'financial',
    frequency: 'monthly',
    lastGenerated: new Date(Date.now() - 14 * 24 * 3600000).toISOString(),
    estimatedTime: '6-8 min',
    formats: ['pdf', 'excel', 'csv'],
    parameters: [
      { id: 'date-range', name: 'Date Range', type: 'date-range', required: true },
      { 
        id: 'threshold', 
        name: 'Variance Threshold', 
        type: 'select', 
        options: [
          { label: 'All Variances', value: '0' },
          { label: '> ₹1,000', value: '1000' },
          { label: '> ₹10,000', value: '10000' },
          { label: '> ₹50,000', value: '50000' },
        ],
        required: false,
      },
    ],
  },
  {
    id: 'RPT-006',
    name: 'Approval Workflow Report',
    description: 'Summary of approval requests, turnaround times, and approval chain analytics.',
    category: 'compliance',
    frequency: 'weekly',
    estimatedTime: '2-4 min',
    formats: ['pdf', 'excel'],
    parameters: [
      { id: 'date-range', name: 'Date Range', type: 'date-range', required: true },
    ],
  },
  {
    id: 'RPT-007',
    name: 'Team Performance Dashboard',
    description: 'Individual and team productivity metrics including resolution rates and quality scores.',
    category: 'performance',
    frequency: 'weekly',
    lastGenerated: new Date(Date.now() - 5 * 24 * 3600000).toISOString(),
    estimatedTime: '3-5 min',
    formats: ['pdf', 'excel'],
    parameters: [
      { id: 'date-range', name: 'Date Range', type: 'date-range', required: true },
      { 
        id: 'team', 
        name: 'Team', 
        type: 'select', 
        options: [
          { label: 'All Teams', value: 'all' },
          { label: 'Finance', value: 'finance' },
          { label: 'Operations', value: 'operations' },
          { label: 'Audit', value: 'audit' },
        ],
        required: false,
      },
    ],
  },
  {
    id: 'RPT-008',
    name: 'Audit Trail Export',
    description: 'Complete audit log of all system actions for compliance and security review.',
    category: 'compliance',
    frequency: 'on-demand',
    estimatedTime: '5-10 min',
    formats: ['csv', 'excel'],
    parameters: [
      { id: 'date-range', name: 'Date Range', type: 'date-range', required: true },
    ],
  },
];

const mockGeneratedReports: GeneratedReport[] = [
  {
    id: 'GEN-001',
    templateId: 'RPT-001',
    templateName: 'Reconciliation Summary',
    generatedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    generatedBy: 'Sarah Chen',
    format: 'pdf',
    status: 'completed',
    fileSize: '2.4 MB',
    parameters: { 'date-range': 'Jan 1 - Jan 20, 2024' },
  },
  {
    id: 'GEN-002',
    templateId: 'RPT-002',
    templateName: 'Exception Aging Report',
    generatedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    generatedBy: 'Rahul Verma',
    format: 'excel',
    status: 'completed',
    fileSize: '1.8 MB',
    parameters: { 'date-range': 'Dec 1 - Dec 31, 2023', 'severity': 'Critical, High' },
  },
  {
    id: 'GEN-003',
    templateId: 'RPT-004',
    templateName: 'Match Rate Trend Analysis',
    generatedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    generatedBy: 'Priya Sharma',
    format: 'pdf',
    status: 'generating',
    parameters: { 'date-range': 'Jan 1 - Jan 20, 2024' },
  },
  {
    id: 'GEN-004',
    templateId: 'RPT-005',
    templateName: 'Financial Variance Report',
    generatedAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    generatedBy: 'Vikram Singh',
    format: 'excel',
    status: 'completed',
    fileSize: '3.2 MB',
    parameters: { 'date-range': 'Q4 2023', 'threshold': '> ₹10,000' },
  },
];

const mockReportMetrics: ReportMetrics = {
  totalReportsGenerated: 1247,
  reportsThisMonth: 89,
  averageGenerationTime: '3.5 min',
  mostPopularReport: 'Reconciliation Summary',
  scheduledReports: 12,
  matchRate: 94.2,
  matchRateChange: 1.2,
  totalVolume: '1.4M',
  volumeChange: 0.0,
  openExceptions: 432,
  exceptionChange: 5,
  slaAdherence: 98,
  slaTarget: 99,
  dailyVolume: [
    { day: 'Mon', matched: 8200, unmatched: 1200 },
    { day: 'Tue', matched: 7500, unmatched: 1100 },
    { day: 'Wed', matched: 9100, unmatched: 1400 },
    { day: 'Thu', matched: 8800, unmatched: 1300 },
    { day: 'Fri', matched: 7200, unmatched: 900 },
    { day: 'Sat', matched: 3200, unmatched: 400 },
    { day: 'Sun', matched: 2100, unmatched: 200 },
  ],
  exceptionAging: [
    { range: '0-5 Days', count: 238, percentage: 55, color: 'hsl(var(--primary))' },
    { range: '5-30 Days', count: 130, percentage: 30, color: 'hsl(var(--warning))' },
    { range: '> 30 Days', count: 64, percentage: 15, color: 'hsl(var(--destructive))' },
  ],
};

export const reportService = {
  async getReportTemplates(): Promise<ReportTemplate[]> {
    await delay(500);
    return mockReportTemplates;
  },

  async getReportsByCategory(category: ReportCategory): Promise<ReportTemplate[]> {
    await delay(300);
    return mockReportTemplates.filter(r => r.category === category);
  },

  async getGeneratedReports(): Promise<GeneratedReport[]> {
    await delay(400);
    return mockGeneratedReports;
  },

  async getReportMetrics(): Promise<ReportMetrics> {
    await delay(300);
    return mockReportMetrics;
  },

  async generateReport(
    templateId: string, 
    format: ReportFormat, 
    parameters: Record<string, string>
  ): Promise<{ success: boolean; message: string; reportId?: string }> {
    await delay(1000);
    return { 
      success: true, 
      message: 'Report generation started. You will be notified when ready.',
      reportId: `GEN-${Date.now()}`,
    };
  },

  async downloadReport(reportId: string): Promise<{ success: boolean; message: string }> {
    await delay(500);
    return { 
      success: true, 
      message: 'Download started.',
    };
  },
};
