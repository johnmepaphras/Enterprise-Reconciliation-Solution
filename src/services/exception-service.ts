import { 
  Exception, 
  ExceptionComment, 
  ExceptionAuditLog,
  ExceptionFilters,
  ExceptionStats
} from "@/types/exception";
import { 
  mockExceptions, 
  mockExceptionComments, 
  mockExceptionAuditLogs,
  mockExceptionStats
} from "@/data/mock-exceptions";

// Simulated network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const exceptionService = {
  async getExceptions(filters?: ExceptionFilters): Promise<Exception[]> {
    await delay(300);
    
    let exceptions = [...mockExceptions];
    
    if (filters?.status?.length) {
      exceptions = exceptions.filter(exc => filters.status!.includes(exc.status));
    }
    
    if (filters?.severity?.length) {
      exceptions = exceptions.filter(exc => filters.severity!.includes(exc.severity));
    }
    
    if (filters?.type?.length) {
      exceptions = exceptions.filter(exc => filters.type!.includes(exc.type));
    }

    if (filters?.source) {
      exceptions = exceptions.filter(exc => exc.source.toLowerCase().includes(filters.source!.toLowerCase()));
    }
    
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      exceptions = exceptions.filter(exc => 
        exc.reference.toLowerCase().includes(search) ||
        exc.id.toLowerCase().includes(search) ||
        exc.description.toLowerCase().includes(search) ||
        exc.source.toLowerCase().includes(search) ||
        exc.owner?.toLowerCase().includes(search)
      );
    }
    
    return exceptions;
  },

  async getExceptionById(id: string): Promise<Exception | null> {
    await delay(200);
    return mockExceptions.find(exc => exc.id === id) || null;
  },

  async getExceptionComments(exceptionId: string): Promise<ExceptionComment[]> {
    await delay(200);
    return mockExceptionComments[exceptionId] || [];
  },

  async getExceptionAuditLog(exceptionId: string): Promise<ExceptionAuditLog[]> {
    await delay(200);
    return mockExceptionAuditLogs[exceptionId] || [];
  },

  async addComment(exceptionId: string, content: string, userId: string, userName: string): Promise<ExceptionComment> {
    await delay(300);
    const newComment: ExceptionComment = {
      id: `cmt-${Date.now()}`,
      exceptionId,
      userId,
      userName,
      content,
      createdAt: new Date().toISOString(),
      isSystemGenerated: false,
    };
    return newComment;
  },

  async assignException(exceptionId: string, ownerId: string, ownerName: string): Promise<Exception | null> {
    await delay(300);
    const exception = mockExceptions.find(exc => exc.id === exceptionId);
    if (exception) {
      exception.owner = ownerName;
      exception.ownerId = ownerId;
      exception.status = "assigned";
      exception.updatedAt = new Date().toISOString();
    }
    return exception || null;
  },

  async resolveException(exceptionId: string): Promise<Exception | null> {
    await delay(300);
    const exception = mockExceptions.find(exc => exc.id === exceptionId);
    if (exception) {
      exception.status = "resolved";
      exception.resolvedAt = new Date().toISOString();
      exception.updatedAt = new Date().toISOString();
    }
    return exception || null;
  },

  async escalateException(exceptionId: string): Promise<Exception | null> {
    await delay(300);
    const exception = mockExceptions.find(exc => exc.id === exceptionId);
    if (exception) {
      exception.severity = "critical";
      exception.updatedAt = new Date().toISOString();
    }
    return exception || null;
  },

  async getExceptionStats(): Promise<ExceptionStats> {
    await delay(200);
    return mockExceptionStats;
  },

  async createException(data: {
    reference: string;
    source: string;
    type: string;
    severity: string;
    ledgerAmount: number;
    bankAmount: number;
    description: string;
  }): Promise<Exception> {
    await delay(500);
    const newException: Exception = {
      id: `EXC-${Date.now()}`,
      reconciliationId: "REC-MANUAL",
      reconciliationName: "Manual Entry",
      source: data.source,
      type: data.type as Exception["type"],
      severity: data.severity as Exception["severity"],
      amount: data.ledgerAmount,
      varianceAmount: Math.abs(data.ledgerAmount - data.bankAmount),
      status: "new",
      owner: null,
      ownerId: null,
      reference: data.reference,
      description: data.description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      resolvedAt: null,
      dueDate: null,
      slaDeadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
      slaStatus: "on_track",
      slaRemainingHours: 48,
      breakContext: {
        entity: "Manual Entry",
        instrument: data.reference,
        ledgerValue: data.ledgerAmount,
        bankValue: data.bankAmount,
        discrepancy: Math.abs(data.ledgerAmount - data.bankAmount),
      },
    };
    mockExceptions.unshift(newException);
    return newException;
  },
};
