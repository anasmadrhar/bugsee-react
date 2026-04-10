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

export interface ReportPayload extends BugReport {
  manifest: ReportManifest;
  logs: LogEntry[];
  screenshot?: string;
  video?: string;
  videoMimeType?: string;
  videoWidth?: number;
  videoHeight?: number;
  videoFps?: number;
  networkEvents?: { events: NetworkEvent[]; version: 1 };
}

export interface ReportManifest {
  version: 1;
  files: ManifestFile[];
  attrs: Record<string, unknown>;
  time: { start: number; end: number };
}

export interface ManifestFile {
  name: string;
  type: "log" | "screenshot" | "network" | "video";
  filename: string;
}

export interface LogEntry {
  timestamp: number;
  level: "log" | "warn" | "error" | "info" | "debug";
  message: string;
}

export interface NetworkEvent {
  timestamp: number;
  id: string;
  type: "before" | "complete";
  url: string;
  size: number;
  method: string;
  status: number;
  custom: {
    headers: Record<string, string>;
    size: number;
  };
  isSupplement: boolean;
}

export interface BugseeConfig {
  /** Bugsee app token for authentication */
  appToken: string;
  /** URL of the proxy endpoint (default: "/api/bugsee/report") */
  proxyUrl?: string;
  /** Default severity for new reports */
  defaultSeverity?: Severity;
  /** Custom field definitions for the report form */
  customFields?: CustomFieldDefinition[];
  /** Labels to attach to reports */
  labels?: string[];
  /** Application version string to include in reports */
  appVersion?: string;
  /** Custom attributes to include in the report manifest */
  attributes?: Record<string, unknown>;
  /** Enable screenshot capture on report open (default: true, requires html-to-image) */
  enableScreenshot?: boolean;
  /** Enable background screen recording (default: true, requires html-to-image) */
  enableVideo?: boolean;
  /** Enable network request/response capture (default: true) */
  enableNetworkCapture?: boolean;
  /** Enable console log capture (default: true) */
  enableConsoleCapture?: boolean;
  /** FAB position override */
  floatingButtonPosition?: { bottom?: number; right?: number };
  /** Callback after successful report submission */
  onReportSubmitted?: (report: BugReport) => void;
  /** Error callback — if not set, errors are thrown */
  onError?: (error: Error) => void;
}

export interface VideoResult {
  data: Uint8Array;
  mimeType: string;
  width: number;
  height: number;
  fps: number;
}

export interface BugseeContextValue {
  config: BugseeConfig;
  isReportModalOpen: boolean;
  openReportModal: () => Promise<void>;
  closeReportModal: () => void;
  submitReport: (report: ReportPayload) => Promise<void>;
  isSubmitting: boolean;
  screenshot: string | null;
  removeScreenshot: () => void;
  hasVideo: boolean;
  removeVideo: () => void;
}

export interface ApiResponse {
  success: boolean;
  report_id?: string;
  error?: string;
}

// ---- Server-side types ----

export interface BugseeServerConfig {
  /** Bugsee app token */
  appToken: string;
  /** Bugsee API base URL (default: "https://api.bugsee.com") */
  apiUrl?: string;
}
