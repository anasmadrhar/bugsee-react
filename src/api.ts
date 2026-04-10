import type { ReportPayload, ApiResponse } from "./types";

const DEFAULT_PROXY_URL = "/api/bugsee/report";

export class BugseeApiClient {
  private proxyUrl: string;

  constructor(proxyUrl?: string) {
    this.proxyUrl = proxyUrl || DEFAULT_PROXY_URL;
  }

  async submitReport(report: ReportPayload): Promise<ApiResponse> {
    const response = await fetch(this.proxyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(`Bugsee proxy error (${response.status}): ${errorText}`);
    }

    return response.json();
  }
}
