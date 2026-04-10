
import type { BugReport, ApiResponse } from "./types";

const BUGSEE_PROXY_URL = "/api/bugsee/report";

export class BugseeApiClient {
  async submitReport(report: BugReport & { manifest: any; logs: any; screenshot?: string; video?: string; videoMimeType?: string; videoWidth?: number; videoHeight?: number; videoFps?: number; networkEvents?: any }): Promise<ApiResponse> {
    const payload = {
      manifest: report.manifest,
      logs: report.logs,
      summary: report.summary,
      description: report.description,
      severity: report.severity,
      labels: report.labels || [],
      screenshot: report.screenshot ?? null,
      video: report.video ?? null,
      videoMimeType: report.videoMimeType ?? null,
      videoWidth: report.videoWidth ?? null,
      videoHeight: report.videoHeight ?? null,
      videoFps: report.videoFps ?? null,
      networkEvents: report.networkEvents ?? null,
      appVersion: process.env.APP_VERSION ?? null,
    };
    const response = await fetch(BUGSEE_PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(`Bugsee proxy error (${response.status}): ${errorText}`);
    }

    return response.json();
  }
}

