import type { BugReport, ApiReportPayload, ApiResponse, Severity } from "./types";

const SDK_VERSION = "0.1.0";
const DEFAULT_API_URL = "https://api.bugsee.com";

const SEVERITY_MAP: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
  blocker: 5,
};

export class BugseeApiClient {
  private appToken: string;
  private apiUrl: string;

  constructor(appToken: string, apiUrl?: string) {
    this.appToken = appToken;
    this.apiUrl = apiUrl || DEFAULT_API_URL;
  }

  async submitReport(report: BugReport): Promise<ApiResponse> {
    const payload: ApiReportPayload = {
      summary: report.summary,
      description: report.description,
      severity: SEVERITY_MAP[report.severity],
      custom_fields: report.customFields,
      labels: report.labels || [],
      platform: "web",
      sdk_version: SDK_VERSION,
    };

    const response = await fetch(`${this.apiUrl}/api/v1/reports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Bugsee-Token": this.appToken,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(`Bugsee API error (${response.status}): ${errorText}`);
    }

    return response.json();
  }
}
