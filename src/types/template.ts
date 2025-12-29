// Reconciliation Template Types

export type TemplateStatus = "active" | "draft" | "archived";
export type TemplateType = "financial" | "operational" | "transactional";
export type MatchType = "exact" | "fuzzy" | "contains" | "range";

export interface MatchKey {
  id: string;
  fieldSourceA: string;
  matchType: MatchType;
  fieldSourceB: string;
  caseSensitive: boolean;
}

export interface DataSourceConfig {
  id: string;
  name: string;
  type: "internal" | "external";
}

export interface ReconciliationTemplate {
  id: string;
  name: string;
  description: string;
  type: TemplateType;
  status: TemplateStatus;
  businessUnit?: string;
  sourceA: DataSourceConfig;
  sourceB: DataSourceConfig;
  matchKeys: MatchKey[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  modifiedBy: string;
}

export interface TemplateFilters {
  status?: TemplateStatus | "all";
  type?: TemplateType | "all";
  search?: string;
}
