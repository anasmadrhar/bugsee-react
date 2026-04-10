"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server.ts
var server_exports = {};
__export(server_exports, {
  createBugseeHandler: () => createBugseeHandler,
  createBugseeMiddleware: () => createBugseeMiddleware
});
module.exports = __toCommonJS(server_exports);
function base64ToArrayBuffer(base64) {
  const raw = Buffer.from(base64, "base64");
  return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
}
async function forwardToBugsee(config, report) {
  const apiUrl = config.apiUrl || "https://api.bugsee.com";
  const form = new FormData();
  const manifest = {
    ...report.manifest,
    report: {
      summary: report.summary,
      description: report.description,
      severity: report.severity,
      labels: report.labels || [],
      custom_fields: report.customFields || {}
    }
  };
  form.append(
    "manifest",
    new Blob([JSON.stringify(manifest)], { type: "application/json" }),
    "manifest.json"
  );
  if (report.logs && report.logs.length > 0) {
    form.append(
      "logs.json",
      new Blob([JSON.stringify(report.logs)], { type: "application/json" }),
      "logs.json"
    );
  }
  if (report.screenshot) {
    const buf = base64ToArrayBuffer(report.screenshot);
    form.append(
      "screenshot.webp",
      new Blob([buf], { type: "image/webp" }),
      "screenshot.webp"
    );
  }
  if (report.networkEvents && report.networkEvents.events.length > 0) {
    form.append(
      "events.network.json",
      new Blob([JSON.stringify(report.networkEvents)], { type: "application/json" }),
      "events.network.json"
    );
  }
  if (report.video) {
    const buf = base64ToArrayBuffer(report.video);
    const mimeType = report.videoMimeType || "video/webm";
    const ext = mimeType.includes("mp4") ? "mp4" : "webm";
    form.append(
      `finalVideo_0.${ext}`,
      new Blob([buf], { type: mimeType }),
      `finalVideo_0.${ext}`
    );
  }
  const response = await fetch(`${apiUrl}/api/v1/report`, {
    method: "POST",
    headers: {
      "X-Bugsee-Token": config.appToken
    },
    body: form
  });
  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    return { success: false, error: `Bugsee API error (${response.status}): ${errorText}` };
  }
  const data = await response.json().catch(() => ({}));
  return { success: true, report_id: data.report_id };
}
function createBugseeHandler(config) {
  return async function handler(request) {
    try {
      const report = await request.json();
      const result = await forwardToBugsee(config, report);
      if (!result.success) {
        return new Response(JSON.stringify(result), {
          status: 502,
          headers: { "Content-Type": "application/json" }
        });
      }
      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Internal server error";
      return new Response(JSON.stringify({ success: false, error: message }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
  };
}
function createBugseeMiddleware(config) {
  return async function middleware(req, res, _next) {
    try {
      const report = req.body;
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createBugseeHandler,
  createBugseeMiddleware
});
//# sourceMappingURL=server.js.map