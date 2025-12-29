// Audit Log Service - Mock implementation for audit trails

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export type AuditAction = 
  | 'login'
  | 'logout'
  | 'view'
  | 'create'
  | 'update'
  | 'delete'
  | 'approve'
  | 'reject'
  | 'assign'
  | 'escalate'
  | 'export'
  | 'import'
  | 'configure'
  | 'run';

export type AuditCategory = 
  | 'authentication'
  | 'reconciliation'
  | 'exception'
  | 'approval'
  | 'configuration'
  | 'report'
  | 'user_management';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  userEmail: string;
  action: AuditAction;
  category: AuditCategory;
  resource: string;
  resourceId?: string;
  description: string;
  details?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  device: string;
  status: 'success' | 'failure';
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  };
}

export interface AuditFilters {
  dateFrom?: string;
  dateTo?: string;
  userId?: string;
  action?: AuditAction[];
  category?: AuditCategory[];
  search?: string;
  status?: 'success' | 'failure';
  dateRange?: 'today' | 'yesterday' | '7days' | '30days' | 'custom';
}

export interface AuditStats {
  totalEvents: number;
  todayEvents: number;
  uniqueUsers: number;
  failedAttempts: number;
  failedLogins: number;
  ruleDeletions: number;
  hourlyVolume: { hour: string; count: number }[];
}

// Generate mock audit logs
const generateMockLogs = (): AuditLogEntry[] => {
  const users = [
    { id: 'user-001', name: 'Sarah Chen', role: 'Admin', email: 'sarah.chen@ixigo.com' },
    { id: 'user-002', name: 'Rahul Verma', role: 'Manager', email: 'rahul.verma@ixigo.com' },
    { id: 'user-003', name: 'Priya Sharma', role: 'Analyst', email: 'priya.sharma@ixigo.com' },
    { id: 'user-004', name: 'Amit Patel', role: 'Analyst', email: 'amit.patel@ixigo.com' },
    { id: 'user-005', name: 'Vikram Singh', role: 'Manager', email: 'vikram.singh@ixigo.com' },
  ];

  const actions: { action: AuditAction; category: AuditCategory; resource: string; template: string }[] = [
    { action: 'login', category: 'authentication', resource: 'Session', template: 'User logged in successfully' },
    { action: 'logout', category: 'authentication', resource: 'Session', template: 'User logged out' },
    { action: 'view', category: 'reconciliation', resource: 'Reconciliation Job', template: 'Viewed reconciliation job {id}' },
    { action: 'run', category: 'reconciliation', resource: 'Reconciliation Job', template: 'Started reconciliation job {id}' },
    { action: 'create', category: 'exception', resource: 'Exception', template: 'Created exception {id}' },
    { action: 'update', category: 'exception', resource: 'Exception', template: 'Updated exception {id} status' },
    { action: 'assign', category: 'exception', resource: 'Exception', template: 'Assigned exception {id} to {assignee}' },
    { action: 'approve', category: 'approval', resource: 'Approval Request', template: 'Approved request {id}' },
    { action: 'reject', category: 'approval', resource: 'Approval Request', template: 'Rejected request {id}' },
    { action: 'escalate', category: 'exception', resource: 'Exception', template: 'Escalated exception {id}' },
    { action: 'export', category: 'report', resource: 'Report', template: 'Exported {reportName} report' },
    { action: 'configure', category: 'configuration', resource: 'Matching Rule', template: 'Updated matching rule {id}' },
    { action: 'configure', category: 'configuration', resource: 'Tolerance', template: 'Modified tolerance threshold' },
    { action: 'view', category: 'report', resource: 'Dashboard', template: 'Viewed dashboard analytics' },
  ];

  const logs: AuditLogEntry[] = [];
  const now = Date.now();
  
  // Generate 100 log entries over the past 7 days
  for (let i = 0; i < 100; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const actionInfo = actions[Math.floor(Math.random() * actions.length)];
    const hoursAgo = Math.floor(Math.random() * 168); // Up to 7 days
    const timestamp = new Date(now - hoursAgo * 3600000).toISOString();
    
    const resourceId = `${actionInfo.resource.substring(0, 3).toUpperCase()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    
    let description = actionInfo.template
      .replace('{id}', resourceId)
      .replace('{assignee}', users[Math.floor(Math.random() * users.length)].name)
      .replace('{reportName}', ['Reconciliation Summary', 'Exception Aging', 'SLA Compliance'][Math.floor(Math.random() * 3)]);

    const devices = ['Chrome 118 / Mac OS', 'Firefox 120 / Windows', 'Safari 17 / Mac OS', 'Chrome 118 / Windows'];
    const isConfigAction = actionInfo.action === 'configure' || actionInfo.action === 'update';
    
    logs.push({
      id: `EVT-${String(8829391 - i)}`,
      timestamp,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      userEmail: user.email,
      action: actionInfo.action,
      category: actionInfo.category,
      resource: actionInfo.resource,
      resourceId: `rr-${String(88239 - i)}`,
      description,
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      userAgent: 'Mozilla/5.0...',
      device: devices[Math.floor(Math.random() * devices.length)],
      status: Math.random() > 0.05 ? 'success' : 'failure',
      details: isConfigAction ? {
        event_type: 'UPDATE_RECON_RULE',
        actor: { id: user.id, email: user.email },
        resource: { type: 'reconciliation_rule', id: `rr-${String(88239 - i)}` },
        changes: { field: 'tolerance', old: 0.05, new: 0.01 },
        metadata: { session_id: `sess_99a8s7d`, user_agent: 'Mozilla/5.0...' },
      } : undefined,
      changes: isConfigAction ? {
        field: 'tolerance_threshold',
        oldValue: 0.05,
        newValue: 0.01,
      } : undefined,
    });
  }

  // Sort by timestamp descending
  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

const mockLogs = generateMockLogs();

const mockUsers = [
  { id: 'user-001', name: 'Sarah Chen' },
  { id: 'user-002', name: 'Rahul Verma' },
  { id: 'user-003', name: 'Priya Sharma' },
  { id: 'user-004', name: 'Amit Patel' },
  { id: 'user-005', name: 'Vikram Singh' },
];

export const auditLogService = {
  async getLogs(filters?: AuditFilters): Promise<AuditLogEntry[]> {
    await delay(600);
    
    let logs = [...mockLogs];

    if (filters?.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      logs = logs.filter(log => new Date(log.timestamp) >= fromDate);
    }

    if (filters?.dateTo) {
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59, 999);
      logs = logs.filter(log => new Date(log.timestamp) <= toDate);
    }

    if (filters?.userId) {
      logs = logs.filter(log => log.userId === filters.userId);
    }

    if (filters?.action?.length) {
      logs = logs.filter(log => filters.action!.includes(log.action));
    }

    if (filters?.category?.length) {
      logs = logs.filter(log => filters.category!.includes(log.category));
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      logs = logs.filter(log =>
        log.description.toLowerCase().includes(search) ||
        log.userName.toLowerCase().includes(search) ||
        log.resource.toLowerCase().includes(search) ||
        (log.resourceId?.toLowerCase().includes(search))
      );
    }

    return logs;
  },

  async getStats(): Promise<AuditStats> {
    await delay(300);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayEvents = mockLogs.filter(log => new Date(log.timestamp) >= today).length;
    const uniqueUsers = new Set(mockLogs.map(log => log.userId)).size;
    const failedAttempts = mockLogs.filter(log => log.status === 'failure').length;
    const failedLogins = mockLogs.filter(log => log.action === 'login' && log.status === 'failure').length;
    const ruleDeletions = mockLogs.filter(log => log.action === 'delete' && log.category === 'configuration').length;
    
    // Generate hourly volume for last 24 hours
    const hourlyVolume: { hour: string; count: number }[] = [];
    for (let i = 0; i < 24; i++) {
      const hour = String(i).padStart(2, '0') + ':00';
      const count = Math.floor(Math.random() * 80) + 20;
      hourlyVolume.push({ hour, count });
    }

    return {
      totalEvents: 1240,
      todayEvents: todayEvents || 156,
      uniqueUsers,
      failedAttempts,
      failedLogins: failedLogins || 3,
      ruleDeletions: ruleDeletions || 1,
      hourlyVolume,
    };
  },

  async getUsers(): Promise<{ id: string; name: string }[]> {
    await delay(200);
    return mockUsers;
  },

  async exportLogs(filters?: AuditFilters): Promise<{ success: boolean; message: string }> {
    await delay(1000);
    return { success: true, message: 'Audit logs exported successfully' };
  },
};
