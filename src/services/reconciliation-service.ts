import { 
  ReconciliationJob, 
  ReconciliationResult, 
  ReconciliationFilters,
  MatchedRecord,
  UnmatchedRecord,
  VarianceRecord,
  ReconciliationType
} from "@/types/reconciliation";
import { 
  mockReconciliationJobs, 
  mockReconciliationResults,
  mockMatchedRecords,
  mockUnmatchedRecords,
  mockVarianceRecords,
  getRecordsByType
} from "@/data/mock-reconciliations";

// Simulated network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const reconciliationService = {
  async getJobs(filters?: ReconciliationFilters): Promise<ReconciliationJob[]> {
    await delay(300);
    
    let jobs = [...mockReconciliationJobs];
    
    if (filters?.status?.length) {
      jobs = jobs.filter(job => filters.status!.includes(job.status));
    }
    
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      jobs = jobs.filter(job => 
        job.name.toLowerCase().includes(search) ||
        job.description.toLowerCase().includes(search) ||
        job.sourcePrimary.name.toLowerCase().includes(search) ||
        job.sourceSecondary.name.toLowerCase().includes(search)
      );
    }
    
    return jobs;
  },

  async getJobById(id: string): Promise<ReconciliationJob | null> {
    await delay(200);
    return mockReconciliationJobs.find(job => job.id === id) || null;
  },

  async getJobResult(jobId: string): Promise<ReconciliationResult | null> {
    await delay(200);
    return mockReconciliationResults[jobId] || null;
  },

  async getMatchedRecords(jobId: string): Promise<MatchedRecord[]> {
    await delay(200);
    if (mockReconciliationResults[jobId]) {
      return mockMatchedRecords;
    }
    return [];
  },

  async getUnmatchedRecords(jobId: string): Promise<UnmatchedRecord[]> {
    await delay(200);
    if (mockReconciliationResults[jobId]) {
      return mockUnmatchedRecords;
    }
    return [];
  },

  async getVarianceRecords(jobId: string): Promise<VarianceRecord[]> {
    await delay(200);
    if (mockReconciliationResults[jobId]) {
      return mockVarianceRecords;
    }
    return [];
  },

  // NEW: Get type-specific records for a job
  async getTypeSpecificRecords(jobId: string, type: ReconciliationType) {
    await delay(200);
    return getRecordsByType(type);
  },

  async runJob(jobId: string): Promise<{ success: boolean; message: string }> {
    await delay(1500);
    const job = mockReconciliationJobs.find(j => j.id === jobId);
    if (!job) {
      return { success: false, message: "Job not found" };
    }
    return { success: true, message: `Reconciliation job "${job.name}" started successfully` };
  },
};
