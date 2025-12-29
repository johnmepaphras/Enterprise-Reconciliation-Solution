import { 
  ReconciliationTemplate, 
  TemplateFilters, 
  TemplateStatus 
} from "@/types/template";
import { mockTemplates } from "@/data/mock-templates";

// Simulated network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const templateService = {
  async getTemplates(filters?: TemplateFilters): Promise<ReconciliationTemplate[]> {
    await delay(300);
    
    let templates = [...mockTemplates];
    
    if (filters?.status && filters.status !== "all") {
      templates = templates.filter(t => t.status === filters.status);
    }
    
    if (filters?.type && filters.type !== "all") {
      templates = templates.filter(t => t.type === filters.type);
    }
    
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      templates = templates.filter(t => 
        t.name.toLowerCase().includes(search) ||
        t.id.toLowerCase().includes(search) ||
        t.description.toLowerCase().includes(search)
      );
    }
    
    return templates;
  },

  async getTemplateById(id: string): Promise<ReconciliationTemplate | null> {
    await delay(200);
    return mockTemplates.find(t => t.id === id) || null;
  },

  async createTemplate(template: Omit<ReconciliationTemplate, "id" | "createdAt" | "updatedAt">): Promise<ReconciliationTemplate> {
    await delay(500);
    const newTemplate: ReconciliationTemplate = {
      ...template,
      id: `TMP-${new Date().getFullYear()}-${String(mockTemplates.length + 1).padStart(3, "0")}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newTemplate;
  },

  async updateTemplate(id: string, updates: Partial<ReconciliationTemplate>): Promise<ReconciliationTemplate | null> {
    await delay(500);
    const template = mockTemplates.find(t => t.id === id);
    if (!template) return null;
    
    return {
      ...template,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
  },

  async updateTemplateStatus(id: string, status: TemplateStatus): Promise<{ success: boolean; message: string }> {
    await delay(300);
    const template = mockTemplates.find(t => t.id === id);
    if (!template) {
      return { success: false, message: "Template not found" };
    }
    return { success: true, message: `Template status updated to ${status}` };
  },

  async deleteTemplate(id: string): Promise<{ success: boolean; message: string }> {
    await delay(300);
    const template = mockTemplates.find(t => t.id === id);
    if (!template) {
      return { success: false, message: "Template not found" };
    }
    return { success: true, message: "Template deleted successfully" };
  },
};
