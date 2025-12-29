import { 
  Exception, 
  ExceptionComment, 
  ExceptionAuditLog,
  ExceptionFilters 
} from "@/types/exception";
import { 
  mockExceptions, 
  mockExceptionComments, 
  mockExceptionAuditLogs 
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
    
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      exceptions = exceptions.filter(exc => 
        exc.reference.toLowerCase().includes(search) ||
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

  async getExceptionStats(): Promise<{
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    escalated: number;
    bySeverity: Record<string, number>;
  }> {
    await delay(200);
    const exceptions = mockExceptions;
    return {
      total: exceptions.length,
      open: exceptions.filter(e => e.status === "open").length,
      inProgress: exceptions.filter(e => e.status === "in_progress").length,
      resolved: exceptions.filter(e => e.status === "resolved").length,
      escalated: exceptions.filter(e => e.status === "escalated").length,
      bySeverity: {
        critical: exceptions.filter(e => e.severity === "critical").length,
        high: exceptions.filter(e => e.severity === "high").length,
        medium: exceptions.filter(e => e.severity === "medium").length,
        low: exceptions.filter(e => e.severity === "low").length,
      },
    };
  },
};
