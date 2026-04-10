"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server.ts
var server_exports = {};
__export(server_exports, {
  createBugseeHandler: () => createBugseeHandler,
  createBugseeMiddleware: () => createBugseeMiddleware
});
module.exports = __toCommonJS(server_exports);
var import_jszip = __toESM(require("jszip"));
var import_crypto = require("crypto");
var SEVERITY_MAP = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
  blocker: 5
};
async function postJson(url, data, headers = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(`POST ${url} failed: ${res.status}`);
  return res.json();
}
function parseUserAgent(ua) {
  if (!ua) {
    return { platformType: "android", version: null, release_name: null, model: null, manufacturer: null };
  }
  const iosMatch = ua.match(/(iPhone|iPad|iPod).*?CPU (?:iPhone )?OS ([\d_]+)/i);
  if (iosMatch) {
    const deviceClass = iosMatch[1];
    const version = iosMatch[2].replace(/_/g, ".");
    return { platformType: "ios", version, release_name: version, model: deviceClass, manufacturer: "Apple" };
  }
  const androidMatch = ua.match(/Android ([\d.]+);? ([^;)]+)?/i);
  if (androidMatch) {
    const version = androidMatch[1] || null;
    let model = androidMatch[2] ? androidMatch[2].trim() : null;
    let manufacturer = null;
    if (model) {
      const brands = [
        "Xiaomi",
        "POCO",
        "Samsung",
        "OnePlus",
        "Google",
        "Huawei",
        "Oppo",
        "Vivo",
        "Realme",
        "Sony",
        "Nokia",
        "Motorola"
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
function buildEnvironment(config, userAgent, acceptLanguage, deviceInfo) {
  var _a, _b, _c, _d, _e, _f;
  const ua = userAgent || "";
  const acceptLang = acceptLanguage || "en-US";
  const tzOffset = -(/* @__PURE__ */ new Date()).getTimezoneOffset();
  const locales = acceptLang.split(",").map((l) => l.trim());
  const locale = locales[0] || "en_US";
  const locale_extended_info = {
    chosen_locales: locales,
    format_locale: locale,
    display_locale: locale
  };
  const { platformType, version, release_name, model: uaModel, manufacturer: uaManufacturer } = parseUserAgent(ua);
  const model = (deviceInfo == null ? void 0 : deviceInfo.model) || uaModel || "unknown";
  const manufacturer = (deviceInfo == null ? void 0 : deviceInfo.manufacturer) || uaManufacturer || "unknown";
  const screenWidth = (_b = (_a = deviceInfo == null ? void 0 : deviceInfo.screen) == null ? void 0 : _a.width) != null ? _b : 390;
  const screenHeight = (_d = (_c = deviceInfo == null ? void 0 : deviceInfo.screen) == null ? void 0 : _c.height) != null ? _d : 844;
  const screenScale = (_f = (_e = deviceInfo == null ? void 0 : deviceInfo.screen) == null ? void 0 : _e.scale) != null ? _f : 3;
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
      supported_abis: ["arm64-v8a", "armeabi-v7a", "armeabi"]
    },
    hardware: {
      manufacturer,
      model,
      model_name: model,
      android_id: "700c72bcfd09e9fc",
      device_id: "c3e65c89-f0e4-3694-8417-d55e6d549caa",
      device_id2: "b7178e61-4962-3c2f-b3dd-e3ac5997c171",
      device_id3: "068e1896-d8ab-31ba-8d8b-a8b45a2f0dbc",
      name: model,
      battery: 100,
      charging: true,
      carrier: {
        type: "mobile",
        status: "no_internet",
        mcc: "405",
        mnc: "869",
        name: "JIO 4G",
        network_country_code: "in",
        sim_country_code: "in",
        phone_type: "gsm"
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
        density_dpi_name: `${Math.round(160 * screenScale)}dpi`
      },
      screens: []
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
        min_sdk_version: "24"
      }
    },
    sdk: {
      build: "b576bfea",
      version: "6.0.0",
      options: {
        ShakeToReport: true,
        VideoMode: "V2",
        ReportLabelsEnabled: true,
        BugseeReportPrioritySelector: true
      }
    }
  };
}
async function forwardToBugsee(config, report, userAgent, acceptLanguage) {
  var _a, _b, _c, _d, _e, _f, _g;
  const apiUrl = config.apiUrl || "https://api.bugsee.com";
  const environment = buildEnvironment(config, userAgent, acceptLanguage, report.deviceInfo);
  const sessionRes = await postJson(
    `${apiUrl}/v2/sessions`,
    { app_token: config.appToken, environment },
    { "X-Client-Type": "android" }
  );
  const accessToken = (_a = sessionRes.result) == null ? void 0 : _a.access_token;
  if (!accessToken) throw new Error("No access_token from Bugsee session");
  const screenshotBuffer = report.screenshot ? Buffer.from(report.screenshot, "base64") : null;
  const videoBuffer = report.video ? Buffer.from(report.video, "base64") : null;
  const videoFilename = "finalVideo_0.mp4";
  const manifestFiles = [...(_b = report.manifest.files) != null ? _b : []].filter(
    (f) => f.filename !== "screenshot.webp" && f.filename !== "finalVideo_0.mp4" && f.filename !== "finalVideo_0.webm" && f.filename !== "events.network.json"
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
        hpadding: 0
      }
    });
  }
  const finalManifest = { ...report.manifest, files: manifestFiles };
  const zip = new import_jszip.default();
  zip.file("manifest.json", JSON.stringify(finalManifest));
  zip.file("logs.json", JSON.stringify(report.logs));
  if (screenshotBuffer) zip.file("screenshot.webp", screenshotBuffer);
  if (report.networkEvents && report.networkEvents.events.length > 0) {
    zip.file("events.network.json", JSON.stringify(report.networkEvents));
  }
  if (videoBuffer) zip.file(videoFilename, videoBuffer);
  const bundle = await zip.generateAsync({ type: "uint8array" });
  const bundleBuffer = Buffer.from(bundle);
  const hashHex = (0, import_crypto.createHash)("sha256").update(bundleBuffer).digest("hex").toUpperCase();
  const hashBase64 = (0, import_crypto.createHash)("sha256").update(bundleBuffer).digest("base64");
  const severity = typeof report.severity === "number" ? report.severity : (_c = SEVERITY_MAP[report.severity]) != null ? _c : 2;
  const issueRes = await postJson(
    `${apiUrl}/v2/issues`,
    {
      app_token: config.appToken,
      access_token: accessToken,
      type: "bug",
      environment,
      severity,
      summary: (_d = report.summary) != null ? _d : "",
      description: (_e = report.description) != null ? _e : "",
      labels: (_f = report.labels) != null ? _f : [],
      bundle_size: bundleBuffer.length,
      bundle_sha256: hashHex,
      created_on: Date.now()
    },
    { "X-Client-Type": "android" }
  );
  const endpoint = (_g = issueRes.result) == null ? void 0 : _g.endpoint;
  if (!endpoint) {
    throw new Error(
      `No S3 endpoint from Bugsee issue API: ${JSON.stringify(issueRes)}`
    );
  }
  const uploadRes = await fetch(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": "",
      "x-amz-checksum-sha256": hashBase64,
      "Content-Length": bundleBuffer.length.toString()
    },
    body: bundleBuffer
  });
  if (!uploadRes.ok) throw new Error(`S3 upload failed: ${uploadRes.status}`);
  return { success: true };
}
function createBugseeHandler(config) {
  return async function handler(request) {
    var _a, _b;
    try {
      const report = await request.json();
      if (!report.manifest || !report.logs) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing manifest or logs" }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      const result = await forwardToBugsee(
        config,
        report,
        (_a = request.headers.get("user-agent")) != null ? _a : void 0,
        (_b = request.headers.get("accept-language")) != null ? _b : void 0
      );
      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to proxy request to Bugsee";
      return new Response(
        JSON.stringify({ success: false, error: message }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      );
    }
  };
}
function createBugseeMiddleware(config) {
  return async function middleware(req, res, _next) {
    try {
      const report = req.body;
      if (!report.manifest || !report.logs) {
        res.status(400).json({ success: false, error: "Missing manifest or logs" });
        return;
      }
      const result = await forwardToBugsee(
        config,
        report,
        req.get("user-agent"),
        req.get("accept-language")
      );
      res.status(200).json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to proxy request to Bugsee";
      res.status(502).json({ success: false, error: message });
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createBugseeHandler,
  createBugseeMiddleware
});
//# sourceMappingURL=server.js.map