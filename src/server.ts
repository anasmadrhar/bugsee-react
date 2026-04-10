/**
 * Server-side helpers for proxying bug reports to the Bugsee API.
 *
 * Usage with Next.js App Router:
 *   // app/api/bugsee/report/route.ts
 *   import { createBugseeHandler } from "bugsee-react/server";
 *   export const POST = createBugseeHandler({ appToken: "YOUR_TOKEN" });
 *
 * Usage with Express:
 *   import { createBugseeMiddleware } from "bugsee-react/server";
 *   app.post("/api/bugsee/report", createBugseeMiddleware({ appToken: "YOUR_TOKEN" }));
 */

export interface BugseeServerConfig {
  /** Bugsee app token */
  appToken: string;
  /** Bugsee API base URL (default: "https://api.bugsee.com") */
  apiUrl?: string;
}

interface IncomingReport {
  manifest: {
    version: number;
    files: { name: string; type: string; filename: string }[];
    attrs: Record<string, unknown>;
    time: { start: number; end: number };
  };
  logs: { timestamp: number; level: string; message: string }[];
  summary: string;
  description: string;
  severity: string;
  labels: string[];
  screenshot?: string;
  video?: string;
  videoMimeType?: string;
  videoWidth?: number;
  videoHeight?: number;
  videoFps?: number;
  networkEvents?: { events: unknown[]; version: number };
  customFields?: Record<string, string>;
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const raw = Buffer.from(base64, "base64");
  return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
}

async function forwardToBugsee(
  config: BugseeServerConfig,
  report: IncomingReport,
): Promise<{ success: boolean; report_id?: string; error?: string }> {
  const apiUrl = config.apiUrl || "https://api.bugsee.com";

  // Build multipart form matching Bugsee's expected format
  const form = new FormData();

  // Report metadata in the manifest
  const manifest = {
    ...report.manifest,
    report: {
      summary: report.summary,
      description: report.description,
      severity: report.severity,
      labels: report.labels || [],
      custom_fields: report.customFields || {},
    },
  };
  form.append(
    "manifest",
    new Blob([JSON.stringify(manifest)], { type: "application/json" }),
    "manifest.json",
  );

  // Logs
  if (report.logs && report.logs.length > 0) {
    form.append(
      "logs.json",
      new Blob([JSON.stringify(report.logs)], { type: "application/json" }),
      "logs.json",
    );
  }

  // Screenshot
  if (report.screenshot) {
    const buf = base64ToArrayBuffer(report.screenshot);
    form.append(
      "screenshot.webp",
      new Blob([buf], { type: "image/webp" }),
      "screenshot.webp",
    );
  }

  // Network events
  if (report.networkEvents && report.networkEvents.events.length > 0) {
    form.append(
      "events.network.json",
      new Blob([JSON.stringify(report.networkEvents)], { type: "application/json" }),
      "events.network.json",
    );
  }

  // Video
  if (report.video) {
    const buf = base64ToArrayBuffer(report.video);
    const mimeType = report.videoMimeType || "video/webm";
    const ext = mimeType.includes("mp4") ? "mp4" : "webm";
    form.append(
      `finalVideo_0.${ext}`,
      new Blob([buf], { type: mimeType }),
      `finalVideo_0.${ext}`,
    );
  }

  const response = await fetch(`${apiUrl}/api/v1/report`, {
    method: "POST",
    headers: {
      "X-Bugsee-Token": config.appToken,
    },
    body: form,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    return { success: false, error: `Bugsee API error (${response.status}): ${errorText}` };
  }

  const data = await response.json().catch(() => ({}));
  return { success: true, report_id: data.report_id };
}

// ---- Next.js App Router handler ----

export function createBugseeHandler(config: BugseeServerConfig) {
  return async function handler(request: Request): Promise<Response> {
    try {
      const report: IncomingReport = await request.json();
      const result = await forwardToBugsee(config, report);

      if (!result.success) {
        return new Response(JSON.stringify(result), {
          status: 502,
          headers: { "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal server error";
      return new Response(JSON.stringify({ success: false, error: message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  };
}

// ---- Express middleware ----

type ExpressRequest = { body: unknown };
type ExpressResponse = {
  status(code: number): ExpressResponse;
  json(data: unknown): void;
};
type ExpressNext = (err?: unknown) => void;

export function createBugseeMiddleware(config: BugseeServerConfig) {
  return async function middleware(
    req: ExpressRequest,
    res: ExpressResponse,
    _next: ExpressNext,
  ): Promise<void> {
    try {
      const report = req.body as IncomingReport;
      const result = await forwardToBugsee(config, report);

      if (!result.success) {
        res.status(502).json(result);
        return;
      }

      res.status(200).json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal server error";
      res.status(500).json({ success: false, error: message });
    }
  };
}
