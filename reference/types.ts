export type Severity = "low" | "medium" | "high" | "critical" | "blocker";

export interface CustomFieldDefinition {
  key: string;
  label: string;
  type: "text" | "select" | "number";
  required?: boolean;
  options?: string[];
  defaultValue?: string;
}

export interface BugReport {
  summary: string;
  description: string;
  severity: Severity;
  customFields: Record<string, string>;
  labels?: string[];
}

export interface BugseeConfig {
  appToken: string;
  apiUrl?: string;
  defaultSeverity?: Severity;
  customFields?: CustomFieldDefinition[];
  labels?: string[];
  onReportSubmitted?: (report: BugReport) => void;
  onError?: (error: Error) => void;
  floatingButtonPosition?: {
    bottom?: number;
    right?: number;
  };
}

export interface BugseeContextValue {
  config: BugseeConfig;
  isReportModalOpen: boolean;
  openReportModal: () => Promise<void>;
  closeReportModal: () => void;
  submitReport: (report: BugReport & { manifest: any; logs: any }) => Promise<void>;
  isSubmitting: boolean;
  /** Base64 WebP screenshot captured at report-open time; null if removed or unavailable */
  screenshot: string | null;
  removeScreenshot: () => void;
  /** Whether a video recording is attached */
  hasVideo: boolean;
  removeVideo: () => void;
}

export interface ApiReportPayload {
  summary: string;
  description: string;
  severity: number;
  custom_fields: Record<string, string>;
  labels: string[];
  platform: string;
  sdk_version: string;
}

export interface ApiResponse {
  success: boolean;
  report_id?: string;
  error?: string;
}

