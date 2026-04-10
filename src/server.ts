/**
 * Server-side helpers for proxying bug reports to the Bugsee API.
 *
 * The flow:
 *   1. POST /v2/sessions  → create session, get access_token
 *   2. Build ZIP bundle   → manifest.json + logs.json + screenshot + video + network events
 *   3. POST /v2/issues    → create issue with bundle_size + bundle_sha256, get S3 endpoint
 *   4. PUT  S3 endpoint   → upload the ZIP bundle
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

import JSZip from "jszip";
import { createHash } from "crypto";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export interface BugseeServerConfig {
  /** Bugsee app token */
  appToken: string;
  /** Bugsee API base URL (default: "https://api.bugsee.com") */
  apiUrl?: string;
  /** App package identifier (default: "app.bugsee.web") */
  appPackageId?: string;
  /** App version string sent in the environment (default: "1.0.0") */
  appVersion?: string;
}

// ---------------------------------------------------------------------------
// Types for the incoming client payload
// ---------------------------------------------------------------------------

interface IncomingReport {
  manifest: {
    version: number;
    files: { name: string; type: string; filename: string }[];
    attrs: Record<string, unknown>;
    time: { start: number; end: number };
  };
  logs: unknown[];
  summary: string;
  description: string;
  severity: string | number;
  labels: string[];
  screenshot?: string;
  video?: string;
  videoMimeType?: string;
  videoWidth?: number;
  videoHeight?: number;
  videoFps?: number;
  networkEvents?: { events: unknown[]; version: number };
  customFields?: Record<string, string>;
  deviceInfo?: DeviceInfo;
}

type DeviceInfo = {
  model?: string;
  manufacturer?: string;
  screen?: { width?: number; height?: number; scale?: number };
};

// ---------------------------------------------------------------------------
// Severity map
// ---------------------------------------------------------------------------

const SEVERITY_MAP: Record<string, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
  blocker: 5,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function postJson(
  url: string,
  data: unknown,
  headers: Record<string, string> = {},
): Promise<any> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`POST ${url} failed: ${res.status}`);
  return res.json();
}

function parseUserAgent(ua: string | undefined) {
  if (!ua) {
    return { platformType: "android", version: null, release_name: null, model: null, manufacturer: null };
  }

  // iOS
  const iosMatch = ua.match(/(iPhone|iPad|iPod).*?CPU (?:iPhone )?OS ([\d_]+)/i);
  if (iosMatch) {
    const deviceClass = iosMatch[1];
    const version = iosMatch[2].replace(/_/g, ".");
    return { platformType: "ios", version, release_name: version, model: deviceClass, manufacturer: "Apple" };
  }

  // Android
  const androidMatch = ua.match(/Android ([\d.]+);? ([^;)]+)?/i);
  if (androidMatch) {
    const version = androidMatch[1] || null;
    let model: string | null = androidMatch[2] ? androidMatch[2].trim() : null;
    let manufacturer: string | null = null;
    if (model) {
      const brands = [
        "Xiaomi", "POCO", "Samsung", "OnePlus", "Google", "Huawei",
        "Oppo", "Vivo", "Realme", "Sony", "Nokia", "Motorola",
      ];
      for (const b of brands) {
        if (model.toLowerCase().includes(b.toLowerCase())) {
          manufacturer = b;
          break;
        }
      }
    }
    return { platformType: "android", version, release_name: version, model, manufacturer };
  }

  return { platformType: "android", version: null, release_name: null, model: null, manufacturer: null };
}

function buildEnvironment(
  config: BugseeServerConfig,
  userAgent: string | undefined,
  acceptLanguage: string | undefined,
  deviceInfo?: DeviceInfo,
) {
  const ua = userAgent || "";
  const acceptLang = acceptLanguage || "en-US";
  const tzOffset = -new Date().getTimezoneOffset();
  const locales = acceptLang.split(",").map((l) => l.trim());
  const locale = locales[0] || "en_US";
  const locale_extended_info = {
    chosen_locales: locales,
    format_locale: locale,
    display_locale: locale,
  };
  const { platformType, version, release_name, model: uaModel, manufacturer: uaManufacturer } = parseUserAgent(ua);

  const model = deviceInfo?.model || uaModel || "unknown";
  const manufacturer = deviceInfo?.manufacturer || uaManufacturer || "unknown";
  const screenWidth = deviceInfo?.screen?.width ?? 390;
  const screenHeight = deviceInfo?.screen?.height ?? 844;
  const screenScale = deviceInfo?.screen?.scale ?? 3;

  return {
    platform: {
      type: platformType || "android",
      version: version || "26",
      release_name: release_name || "26",
      jailbreak: false,
      utc_offset: tzOffset,
      disk_total: 61035,
      disk_free: 27045,
      locale,
      locale_extended_info,
      supported_abis: ["arm64-v8a", "armeabi-v7a", "armeabi"],
    },
    hardware: {
      manufacturer,
      model,
      model_name: model,
      android_id: "700c72bcfd09e9fd",
      device_id: "d3e65c89-f0e4-3694-8417-d55e6d549caa",
      device_id2: "d7178e61-4962-3c2f-b3dd-e3ac5997c171",
      device_id3: "d68e1896-d8ab-31ba-8d8b-a8b45a2f0dbc",
      name: model,
      battery: 100,
      charging: true,
      carrier: {
        type: "mobile",
        status: "no_internet",
        mcc: "405",
        mnc: "869",
        name: "Virgin",
        network_country_code: "us",
        sim_country_code: "us",
        phone_type: "gsm",
      },
      screen: {
        width: screenWidth,
        height: screenHeight,
        scale: screenScale,
        xdpi: Math.round(screenWidth * screenScale),
        ydpi: Math.round(screenHeight * screenScale),
        density: screenScale,
        density_dpi: Math.round(160 * screenScale),
        scaled_density: screenScale,
        density_dpi_name: `${Math.round(160 * screenScale)}dpi`,
      },
      screens: [],
    },
    app: {
      package_id: config.appPackageId || "app.bugsee.web",
      version: config.appVersion || "1.0.0",
      build: "1",
      installer: "com.android.vending",
      debuggable: true,
      debugger_attached: false,
      instant: false,
      locale: "en_US",
      build_type: "debug",
      debug: true,
      conflicts: [],
      android_sdk: {
        target_sdk_version: "35",
        min_sdk_version: "24",
      },
    },
    sdk: {
      build: "b576bfea",
      version: "6.0.0",
      options: {
        ShakeToReport: true,
        VideoMode: "V2",
        ReportLabelsEnabled: true,
        BugseeReportPrioritySelector: true,
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Core: forward report to Bugsee
// ---------------------------------------------------------------------------

async function forwardToBugsee(
  config: BugseeServerConfig,
  report: IncomingReport,
  userAgent: string | undefined,
  acceptLanguage: string | undefined,
): Promise<{ success: boolean; error?: string }> {
  const apiUrl = config.apiUrl || "https://api.bugsee.com";

  // 1. Create session
  const environment = buildEnvironment(config, userAgent, acceptLanguage, report.deviceInfo);
  const sessionRes = await postJson(
    `${apiUrl}/v2/sessions`,
    { app_token: config.appToken, environment },
    { "X-Client-Type": "android" },
  );
  const accessToken = sessionRes.result?.access_token;
  if (!accessToken) throw new Error("No access_token from Bugsee session");

  // 2. Build ZIP bundle
  const screenshotBuffer = report.screenshot ? Buffer.from(report.screenshot, "base64") : null;
  const videoBuffer = report.video ? Buffer.from(report.video, "base64") : null;
  const videoFilename = "finalVideo_0.mp4";

  // Build manifest files array
  const manifestFiles = [...(report.manifest.files ?? [])].filter(
    (f: any) =>
      f.filename !== "screenshot.webp" &&
      f.filename !== "finalVideo_0.mp4" &&
      f.filename !== "finalVideo_0.webm" &&
      f.filename !== "events.network.json",
  );
  if (screenshotBuffer) {
    manifestFiles.push({ name: "Screenshot", type: "screenshot", filename: "screenshot.webp" });
  }
  if (report.networkEvents && report.networkEvents.events.length > 0) {
    manifestFiles.push({ name: "Network Events", type: "network", filename: "events.network.json" });
  }
  if (videoBuffer) {
    manifestFiles.push({
      name: "Video",
      type: "video",
      filename: videoFilename,
      video_attrs: {
        format: "bugseeVideo",
        width: report.videoWidth || 0,
        height: report.videoHeight || 0,
        frame_rate: report.videoFps || 1,
        vpadding: 0,
        hpadding: 0,
      },
    } as any);
  }

  const finalManifest = { ...report.manifest, files: manifestFiles };

  const zip = new JSZip();
  zip.file("manifest.json", JSON.stringify(finalManifest));
  zip.file("logs.json", JSON.stringify(report.logs));
  if (screenshotBuffer) zip.file("screenshot.webp", screenshotBuffer);
  if (report.networkEvents && report.networkEvents.events.length > 0) {
    zip.file("events.network.json", JSON.stringify(report.networkEvents));
  }
  if (videoBuffer) zip.file(videoFilename, videoBuffer);

  const bundle = await zip.generateAsync({ type: "uint8array" });
  const bundleBuffer = Buffer.from(bundle);

  // SHA256: hex uppercase for issue API, base64 for S3 header
  const hashHex = createHash("sha256").update(bundleBuffer).digest("hex").toUpperCase();
  const hashBase64 = createHash("sha256").update(bundleBuffer).digest("base64");

  // 3. Create issue
  const severity =
    typeof report.severity === "number"
      ? report.severity
      : (SEVERITY_MAP[report.severity] ?? 2);

  const issueRes = await postJson(
    `${apiUrl}/v2/issues`,
    {
      app_token: config.appToken,
      access_token: accessToken,
      type: "bug",
      environment,
      severity,
      summary: report.summary ?? "",
      description: report.description ?? "",
      labels: report.labels ?? [],
      bundle_size: bundleBuffer.length,
      bundle_sha256: hashHex,
      created_on: Date.now(),
    },
    { "X-Client-Type": "android" },
  );

  const endpoint = issueRes.result?.endpoint;
  if (!endpoint) {
    throw new Error(
      `No S3 endpoint from Bugsee issue API: ${JSON.stringify(issueRes)}`,
    );
  }

  // 4. Upload ZIP to S3
  const uploadRes = await fetch(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": "",
      "x-amz-checksum-sha256": hashBase64,
      "Content-Length": bundleBuffer.length.toString(),
    },
    body: bundleBuffer,
  });
  if (!uploadRes.ok) throw new Error(`S3 upload failed: ${uploadRes.status}`);

  return { success: true };
}

// ---------------------------------------------------------------------------
// Next.js App Router handler
// ---------------------------------------------------------------------------

export function createBugseeHandler(config: BugseeServerConfig) {
  return async function handler(request: Request): Promise<Response> {
    try {
      const report: IncomingReport = await request.json();

      if (!report.manifest || !report.logs) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing manifest or logs" }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        );
      }

      const result = await forwardToBugsee(
        config,
        report,
        request.headers.get("user-agent") ?? undefined,
        request.headers.get("accept-language") ?? undefined,
      );

      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to proxy request to Bugsee";
      return new Response(
        JSON.stringify({ success: false, error: message }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }
  };
}

// ---------------------------------------------------------------------------
// Express middleware
// ---------------------------------------------------------------------------

type ExpressRequest = {
  body: unknown;
  headers: Record<string, string | string[] | undefined>;
  get(name: string): string | undefined;
};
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

      if (!report.manifest || !report.logs) {
        res.status(400).json({ success: false, error: "Missing manifest or logs" });
        return;
      }

      const result = await forwardToBugsee(
        config,
        report,
        req.get("user-agent"),
        req.get("accept-language"),
      );

      res.status(200).json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to proxy request to Bugsee";
      res.status(502).json({ success: false, error: message });
    }
  };
}
