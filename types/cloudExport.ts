export type ExportTemplate =
  | "tax-report"
  | "monthly-summary"
  | "category-analysis"
  | "business-expense"
  | "personal-budget"
  | "year-end-report";

export type CloudService =
  | "google-sheets"
  | "dropbox"
  | "onedrive"
  | "notion"
  | "airtable"
  | "email";

export type ExportFrequency =
  | "daily"
  | "weekly"
  | "monthly"
  | "quarterly";

export interface ExportTemplateConfig {
  id: ExportTemplate;
  name: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  includedFields: string[];
  useCases: string[];
  popular?: boolean;
}

export interface CloudServiceConfig {
  id: CloudService;
  name: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  connected: boolean;
  premium?: boolean;
}

export interface ExportHistoryItem {
  id: string;
  timestamp: string;
  template: ExportTemplate;
  service: CloudService | "download";
  status: "completed" | "processing" | "failed";
  recordCount: number;
  fileSize?: string;
  recipient?: string;
  shareLink?: string;
}

export interface AutoBackupConfig {
  enabled: boolean;
  frequency: ExportFrequency;
  template: ExportTemplate;
  service: CloudService;
  nextRunDate?: string;
  lastRunDate?: string;
}

export interface ShareableLink {
  id: string;
  url: string;
  qrCode: string;
  expiresAt: string;
  accessCount: number;
  password?: string;
  createdAt: string;
}
