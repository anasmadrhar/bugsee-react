"use client";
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

// src/index.ts
var index_exports = {};
__export(index_exports, {
  BugReportModal: () => BugReportModal,
  Bugsee: () => Bugsee,
  BugseeApiClient: () => BugseeApiClient,
  BugseeFloatingButton: () => BugseeFloatingButton,
  BugseeProvider: () => BugseeProvider,
  ScreenRecorder: () => ScreenRecorder,
  getConsoleLogs: () => getConsoleLogs,
  getNetworkEvents: () => getNetworkEvents,
  startConsoleCapture: () => startConsoleCapture,
  startNetworkCapture: () => startNetworkCapture,
  stopConsoleCapture: () => stopConsoleCapture,
  stopNetworkCapture: () => stopNetworkCapture,
  useBugsee: () => useBugsee
});
module.exports = __toCommonJS(index_exports);

// src/BugseeProvider.tsx
var import_react = require("react");

// src/api.ts
var DEFAULT_PROXY_URL = "/api/bugsee/report";
var BugseeApiClient = class {
  constructor(proxyUrl) {
    this.proxyUrl = proxyUrl || DEFAULT_PROXY_URL;
  }
  async submitReport(report) {
    const response = await fetch(this.proxyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report)
    });
    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(`Bugsee proxy error (${response.status}): ${errorText}`);
    }
    return response.json();
  }
};

// src/screenRecorder.ts
var CAPTURE_INTERVAL_MS = 200;
var RECORD_FPS = 5;
var MAX_WIDTH = 1280;
function getSupportedMimeType() {
  var _a;
  const candidates = [
    "video/mp4;codecs=h264,aac",
    "video/mp4;codecs=h264",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm"
  ];
  return (_a = candidates.find((t) => {
    try {
      return MediaRecorder.isTypeSupported(t);
    } catch (e) {
      return false;
    }
  })) != null ? _a : "video/webm";
}
var ScreenRecorder = class {
  constructor() {
    this.mediaRecorder = null;
    this.stream = null;
    this.chunks = [];
    this.captureInterval = null;
    this.canvas = null;
    this.ctx = null;
    this.isCapturing = false;
    this.running = false;
    this.mimeType = "";
  }
  async start() {
    if (this.running || typeof window === "undefined") return;
    let toCanvas;
    try {
      const mod = await import("html-to-image");
      toCanvas = mod.toCanvas;
    } catch (e) {
      return;
    }
    this.running = true;
    this.chunks = [];
    const scale = Math.min(MAX_WIDTH / window.innerWidth, 1);
    this.canvas = document.createElement("canvas");
    this.canvas.width = Math.round(window.innerWidth * scale);
    this.canvas.height = Math.round(window.innerHeight * scale);
    this.ctx = this.canvas.getContext("2d");
    const captureFrame = async () => {
      if (!this.running || this.isCapturing) return;
      this.isCapturing = true;
      try {
        const frame = await toCanvas(document.body, {
          pixelRatio: scale,
          skipFonts: true,
          filter: (node) => {
            const tag = node.tagName;
            return tag !== "IFRAME" && tag !== "NOSCRIPT";
          }
        });
        this.ctx.drawImage(frame, 0, 0, this.canvas.width, this.canvas.height);
      } catch (e) {
      }
      this.isCapturing = false;
    };
    await captureFrame();
    this.mimeType = getSupportedMimeType();
    this.stream = this.canvas.captureStream(RECORD_FPS);
    this._startMediaRecorder();
    this.captureInterval = setInterval(captureFrame, CAPTURE_INTERVAL_MS);
  }
  stop() {
    return new Promise((resolve) => {
      this.running = false;
      this._clearIntervals();
      if (!this.mediaRecorder || this.mediaRecorder.state === "inactive") {
        return resolve(null);
      }
      const mimeType = this.mimeType;
      this.mediaRecorder.onstop = async () => {
        var _a, _b, _c, _d;
        const blob = new Blob(this.chunks, { type: mimeType });
        const buf = await blob.arrayBuffer();
        this.chunks = [];
        resolve({
          data: new Uint8Array(buf),
          mimeType,
          width: (_b = (_a = this.canvas) == null ? void 0 : _a.width) != null ? _b : 0,
          height: (_d = (_c = this.canvas) == null ? void 0 : _c.height) != null ? _d : 0,
          fps: RECORD_FPS
        });
      };
      this.mediaRecorder.stop();
    });
  }
  destroy() {
    var _a;
    this.running = false;
    this._clearIntervals();
    try {
      (_a = this.mediaRecorder) == null ? void 0 : _a.stop();
    } catch (e) {
    }
    this.mediaRecorder = null;
    this.chunks = [];
  }
  _startMediaRecorder() {
    if (!this.stream) return;
    this.mediaRecorder = new MediaRecorder(this.stream, {
      mimeType: this.mimeType,
      videoBitsPerSecond: 12e5
    });
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    this.mediaRecorder.start(2e3);
  }
  _clearIntervals() {
    if (this.captureInterval !== null) {
      clearInterval(this.captureInterval);
      this.captureInterval = null;
    }
  }
};

// src/networkCapture.ts
var _events = [];
var _active = false;
var _originalFetch = null;
var _originalXHR = null;
function now() {
  return Date.now();
}
function uuid() {
  return crypto.randomUUID();
}
function normaliseHeaders(headers) {
  if (!headers) return {};
  if (headers instanceof Headers) {
    const result = {};
    headers.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }
  if (Array.isArray(headers)) {
    return Object.fromEntries(headers);
  }
  return { ...headers };
}
function responseHeadersToRecord(headers) {
  const result = {};
  headers.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}
function xhrHeaderStringToRecord(raw) {
  const result = {};
  if (!raw) return result;
  for (const line of raw.split("\r\n")) {
    const idx = line.indexOf(": ");
    if (idx === -1) continue;
    result[line.slice(0, idx).toLowerCase()] = line.slice(idx + 2);
  }
  return result;
}
function patchFetch() {
  if (typeof window === "undefined") return;
  _originalFetch = window.fetch.bind(window);
  window.fetch = async function patchedFetch(input, init) {
    var _a;
    if (!_active) return _originalFetch(input, init);
    const id = uuid();
    const method = ((_a = init == null ? void 0 : init.method) != null ? _a : "GET").toUpperCase();
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    _events.push({
      timestamp: now(),
      id,
      type: "before",
      url,
      size: 0,
      method,
      status: 0,
      custom: { headers: normaliseHeaders(init == null ? void 0 : init.headers), size: 0 },
      isSupplement: false
    });
    const response = await _originalFetch(input, init);
    const contentLength = response.headers.get("content-length");
    const size = contentLength ? parseInt(contentLength, 10) || 0 : 0;
    _events.push({
      timestamp: now(),
      id,
      type: "complete",
      url,
      size,
      method,
      status: response.status,
      custom: { headers: responseHeadersToRecord(response.headers), size },
      isSupplement: false
    });
    return response;
  };
}
function unpatchFetch() {
  if (typeof window === "undefined" || !_originalFetch) return;
  window.fetch = _originalFetch;
  _originalFetch = null;
}
function patchXHR() {
  if (typeof window === "undefined") return;
  _originalXHR = window.XMLHttpRequest;
  const OriginalXHR = _originalXHR;
  class PatchedXHR extends OriginalXHR {
    constructor() {
      super(...arguments);
      this._xhrMethod = "GET";
      this._xhrUrl = "";
      this._xhrRequestHeaders = {};
      this._xhrEventId = "";
    }
    open(method, url, async = true, username, password) {
      this._xhrMethod = method.toUpperCase();
      this._xhrUrl = typeof url === "string" ? url : url.href;
      this._xhrRequestHeaders = {};
      super.open(method, url, async, username != null ? username : void 0, password != null ? password : void 0);
    }
    setRequestHeader(name, value) {
      this._xhrRequestHeaders[name.toLowerCase()] = value;
      super.setRequestHeader(name, value);
    }
    send(body) {
      if (_active) {
        this._xhrEventId = uuid();
        _events.push({
          timestamp: now(),
          id: this._xhrEventId,
          type: "before",
          url: this._xhrUrl,
          size: 0,
          method: this._xhrMethod,
          status: 0,
          custom: { headers: { ...this._xhrRequestHeaders }, size: 0 },
          isSupplement: false
        });
        this.addEventListener("loadend", () => {
          if (!_active) return;
          const responseHeaders = xhrHeaderStringToRecord(this.getAllResponseHeaders());
          const cl = responseHeaders["content-length"];
          const size = cl ? parseInt(cl, 10) || 0 : 0;
          _events.push({
            timestamp: now(),
            id: this._xhrEventId,
            type: "complete",
            url: this._xhrUrl,
            size,
            method: this._xhrMethod,
            status: this.status,
            custom: { headers: responseHeaders, size },
            isSupplement: false
          });
        });
      }
      super.send(body);
    }
  }
  window.XMLHttpRequest = PatchedXHR;
}
function unpatchXHR() {
  if (typeof window === "undefined" || !_originalXHR) return;
  window.XMLHttpRequest = _originalXHR;
  _originalXHR = null;
}
function startNetworkCapture() {
  if (typeof window === "undefined" || _active) return;
  _active = true;
  patchFetch();
  patchXHR();
}
function stopNetworkCapture() {
  _active = false;
  unpatchFetch();
  unpatchXHR();
}
function getNetworkEvents(from, to) {
  return {
    events: _events.filter((e) => e.timestamp >= from && e.timestamp <= to),
    version: 1
  };
}

// src/consoleCapture.ts
var LOG_LEVELS = ["log", "warn", "error", "info", "debug"];
var _logs = [];
var _active2 = false;
var _originals = {};
function formatArgs(args) {
  return args.map((a) => {
    if (typeof a === "string") return a;
    try {
      return JSON.stringify(a);
    } catch (e) {
      return String(a);
    }
  }).join(" ");
}
function startConsoleCapture() {
  if (typeof console === "undefined" || _active2) return;
  _active2 = true;
  for (const level of LOG_LEVELS) {
    const original = console[level];
    if (typeof original !== "function") continue;
    _originals[level] = original.bind(console);
    console[level] = (...args) => {
      if (_active2) {
        _logs.push({
          timestamp: Date.now(),
          level,
          message: formatArgs(args)
        });
      }
      original.apply(console, args);
    };
  }
}
function stopConsoleCapture() {
  _active2 = false;
  for (const level of LOG_LEVELS) {
    const orig = _originals[level];
    if (orig) {
      console[level] = orig;
      delete _originals[level];
    }
  }
}
function getConsoleLogs(from, to) {
  return _logs.filter((e) => e.timestamp >= from && e.timestamp <= to);
}
function getSessionStartTime() {
  return _logs.length > 0 ? _logs[0].timestamp : Date.now();
}

// src/BugseeProvider.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var BugseeContext = (0, import_react.createContext)(null);
function useBugsee() {
  const context = (0, import_react.useContext)(BugseeContext);
  if (!context) throw new Error("useBugsee must be used within a <BugseeProvider>");
  return context;
}
async function captureScreenshot() {
  try {
    const { toCanvas } = await import("html-to-image");
    const canvas = await toCanvas(document.body, {
      pixelRatio: Math.min(window.devicePixelRatio, 2),
      filter: (node) => {
        const tag = node.tagName;
        return tag !== "IFRAME" && tag !== "NOSCRIPT";
      }
    });
    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            canvas.toBlob((pngBlob) => {
              if (!pngBlob) return resolve(null);
              const reader2 = new FileReader();
              reader2.onloadend = () => resolve(reader2.result.split(",")[1]);
              reader2.readAsDataURL(pngBlob);
            }, "image/png");
            return;
          }
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result.split(",")[1]);
          reader.readAsDataURL(blob);
        },
        "image/webp",
        0.75
      );
    });
  } catch (e) {
    return null;
  }
}
function uint8ArrayToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
function BugseeProvider({ config, children }) {
  const [isReportModalOpen, setIsReportModalOpen] = (0, import_react.useState)(false);
  const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
  const [screenshot, setScreenshot] = (0, import_react.useState)(null);
  const [video, setVideo] = (0, import_react.useState)(null);
  const recorderRef = (0, import_react.useRef)(null);
  const sessionStartRef = (0, import_react.useRef)(Date.now());
  const enableScreenshot = config.enableScreenshot !== false;
  const enableVideo = config.enableVideo !== false;
  const enableNetwork = config.enableNetworkCapture !== false;
  const enableConsole = config.enableConsoleCapture !== false;
  const apiClient = (0, import_react.useMemo)(
    () => new BugseeApiClient(config.proxyUrl),
    [config.proxyUrl]
  );
  (0, import_react.useEffect)(() => {
    if (enableNetwork) startNetworkCapture();
    if (enableConsole) startConsoleCapture();
    if (enableVideo) {
      const recorder = new ScreenRecorder();
      recorderRef.current = recorder;
      recorder.start().catch((err) => console.warn("[Bugsee] recorder start failed:", err));
    }
    return () => {
      var _a;
      if (enableNetwork) stopNetworkCapture();
      if (enableConsole) stopConsoleCapture();
      (_a = recorderRef.current) == null ? void 0 : _a.destroy();
    };
  }, [enableNetwork, enableConsole, enableVideo]);
  const openReportModal = (0, import_react.useCallback)(async () => {
    var _a, _b;
    const sessionEnd = Date.now();
    const [videoResult, screenshotBase64] = await Promise.all([
      enableVideo ? (_b = (_a = recorderRef.current) == null ? void 0 : _a.stop()) != null ? _b : Promise.resolve(null) : Promise.resolve(null),
      enableScreenshot ? captureScreenshot() : Promise.resolve(null)
    ]);
    setVideo(videoResult);
    setScreenshot(screenshotBase64);
    setIsReportModalOpen(true);
    sessionStartRef._sessionEnd = sessionEnd;
  }, [enableVideo, enableScreenshot]);
  const closeReportModal = (0, import_react.useCallback)(() => {
    setIsReportModalOpen(false);
    setScreenshot(null);
    setVideo(null);
    if (enableVideo) {
      const recorder = new ScreenRecorder();
      recorderRef.current = recorder;
      recorder.start().catch((err) => console.warn("[Bugsee] recorder restart failed:", err));
    }
  }, [enableVideo]);
  const submitReport = (0, import_react.useCallback)(
    async (report) => {
      var _a;
      setIsSubmitting(true);
      try {
        const payload = {
          ...report,
          screenshot: screenshot != null ? screenshot : void 0,
          video: video ? uint8ArrayToBase64(video.data) : void 0,
          videoMimeType: video == null ? void 0 : video.mimeType,
          videoWidth: video == null ? void 0 : video.width,
          videoHeight: video == null ? void 0 : video.height,
          videoFps: video == null ? void 0 : video.fps
        };
        await apiClient.submitReport(payload);
        (_a = config.onReportSubmitted) == null ? void 0 : _a.call(config, report);
        setScreenshot(null);
        setVideo(null);
        setIsReportModalOpen(false);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        if (config.onError) config.onError(error);
        else throw error;
      } finally {
        setIsSubmitting(false);
      }
    },
    [apiClient, config, screenshot, video]
  );
  const value = (0, import_react.useMemo)(
    () => ({
      config,
      isReportModalOpen,
      openReportModal,
      closeReportModal,
      submitReport,
      isSubmitting,
      screenshot,
      removeScreenshot: () => setScreenshot(null),
      hasVideo: video !== null,
      removeVideo: () => setVideo(null)
    }),
    [config, isReportModalOpen, openReportModal, closeReportModal, submitReport, isSubmitting, screenshot, video]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BugseeContext.Provider, { value, children });
}

// src/BugseeFloatingButton.tsx
var import_react2 = require("react");
var import_react_dom = require("react-dom");
var import_jsx_runtime2 = require("react/jsx-runtime");
var BUTTON_SIZE = 56;
var MARGIN = 16;
var DRAG_THRESHOLD = 6;
function BugIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "svg",
    {
      style: { width: 24, height: 24, fill: "#FFFFFF", pointerEvents: "none" },
      viewBox: "0 0 24 24",
      xmlns: "http://www.w3.org/2000/svg",
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z" })
    }
  );
}
function BugseeFloatingButton() {
  const { openReportModal, config } = useBugsee();
  const [mounted, setMounted] = (0, import_react2.useState)(false);
  const [pos, setPos] = (0, import_react2.useState)({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = (0, import_react2.useState)(false);
  const posRef = (0, import_react2.useRef)({ x: 0, y: 0 });
  const dragState = (0, import_react2.useRef)({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false
  });
  (0, import_react2.useEffect)(() => {
    setMounted(true);
    const position = config.floatingButtonPosition || {};
    const initial = {
      x: position.right != null ? window.innerWidth - BUTTON_SIZE - position.right : window.innerWidth - BUTTON_SIZE - MARGIN,
      y: position.bottom != null ? window.innerHeight - BUTTON_SIZE - position.bottom : window.innerHeight - BUTTON_SIZE - MARGIN
    };
    posRef.current = initial;
    setPos(initial);
  }, [config.floatingButtonPosition]);
  const clampToViewport = (x, y) => ({
    x: Math.max(0, Math.min(window.innerWidth - BUTTON_SIZE, x)),
    y: Math.max(0, Math.min(window.innerHeight - BUTTON_SIZE, y))
  });
  const onPointerDown = (0, import_react2.useCallback)((e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      moved: false
    };
    setIsDragging(true);
  }, []);
  const onPointerMove = (0, import_react2.useCallback)((e) => {
    const d = dragState.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD)) {
      d.moved = true;
    }
    if (d.moved) {
      const clamped = clampToViewport(d.originX + dx, d.originY + dy);
      posRef.current = clamped;
      setPos(clamped);
    }
  }, []);
  const onPointerUp = (0, import_react2.useCallback)(() => {
    const d = dragState.current;
    d.active = false;
    setIsDragging(false);
    if (!d.moved) {
      openReportModal();
    }
  }, [openReportModal]);
  const onPointerCancel = (0, import_react2.useCallback)(() => {
    dragState.current.active = false;
    setIsDragging(false);
  }, []);
  if (!mounted) return null;
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        "aria-label": "Report a bug",
        title: "Report a bug",
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel,
        style: {
          position: "fixed",
          left: pos.x,
          top: pos.y,
          width: BUTTON_SIZE,
          height: BUTTON_SIZE,
          borderRadius: BUTTON_SIZE / 2,
          backgroundColor: "#4A90D9",
          border: "none",
          cursor: isDragging ? "grabbing" : "grab",
          boxShadow: isDragging ? "0 8px 24px rgba(0,0,0,0.45)" : "0 4px 12px rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
          transition: isDragging ? "none" : "box-shadow 0.15s",
          touchAction: "none",
          userSelect: "none",
          WebkitUserSelect: "none"
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BugIcon, {})
      }
    ),
    document.body
  );
}

// src/BugReportModal.tsx
var import_react3 = require("react");
var import_react_dom2 = require("react-dom");

// src/styles.ts
var COLORS = {
  primary: "#4A90D9",
  primaryDark: "#3A7BC8",
  error: "#D32F2F",
  text: "#212121",
  textSecondary: "#757575",
  textMuted: "rgba(0, 0, 0, 0.38)",
  border: "#E0E0E0",
  background: "#FFFFFF",
  backdrop: "rgba(0, 0, 0, 0.5)",
  inputBg: "#FAFAFA",
  disabled: "#BDBDBD",
  fabShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
  modalShadow: "0 8px 32px rgba(0, 0, 0, 0.2)"
};
var styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.backdrop,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1e4,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  modal: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    width: "100%",
    maxWidth: 520,
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: COLORS.modalShadow,
    margin: 16
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    borderBottom: `1px solid ${COLORS.border}`
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 600,
    color: COLORS.text,
    margin: 0
  },
  closeButton: {
    background: "none",
    border: "none",
    fontSize: 24,
    cursor: "pointer",
    color: COLORS.textSecondary,
    padding: 4,
    lineHeight: 1,
    borderRadius: 4
  },
  body: {
    padding: 20,
    overflowY: "auto",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 16
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column"
  },
  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 500,
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5
  },
  requiredStar: {
    color: COLORS.error,
    marginLeft: 2
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    fontSize: 14,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 6,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border-color 0.2s"
  },
  textarea: {
    width: "100%",
    padding: "10px 12px",
    fontSize: 14,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 6,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    outline: "none",
    boxSizing: "border-box",
    minHeight: 90,
    resize: "vertical",
    fontFamily: "inherit",
    transition: "border-color 0.2s"
  },
  select: {
    width: "100%",
    padding: "10px 12px",
    fontSize: 14,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 6,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    outline: "none",
    boxSizing: "border-box",
    cursor: "pointer",
    appearance: "auto",
    fontFamily: "inherit",
    transition: "border-color 0.2s"
  },
  severityRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap"
  },
  severityChip: (active) => ({
    padding: "6px 14px",
    fontSize: 13,
    fontWeight: 500,
    borderRadius: 16,
    border: `1px solid ${active ? COLORS.primary : COLORS.border}`,
    backgroundColor: active ? COLORS.primary : "transparent",
    color: active ? "#FFFFFF" : COLORS.textSecondary,
    cursor: "pointer",
    transition: "all 0.15s",
    textTransform: "capitalize",
    fontFamily: "inherit"
  }),
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 12,
    padding: "12px 20px",
    borderTop: `1px solid ${COLORS.border}`
  },
  cancelButton: {
    padding: "8px 20px",
    fontSize: 14,
    fontWeight: 500,
    borderRadius: 6,
    border: `1px solid ${COLORS.border}`,
    backgroundColor: "transparent",
    color: COLORS.textSecondary,
    cursor: "pointer",
    fontFamily: "inherit"
  },
  submitButton: (disabled) => ({
    padding: "8px 24px",
    fontSize: 14,
    fontWeight: 500,
    borderRadius: 6,
    border: "none",
    backgroundColor: disabled ? COLORS.disabled : COLORS.primary,
    color: "#FFFFFF",
    cursor: disabled ? "default" : "pointer",
    transition: "background-color 0.15s",
    fontFamily: "inherit"
  }),
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    backgroundColor: "rgba(211, 47, 47, 0.08)",
    borderRadius: 6,
    padding: "8px 12px"
  },
  // Attachment previews
  attachmentsRow: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap"
  },
  attachmentItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6
  },
  attachmentThumbWrap: {
    position: "relative"
  },
  attachmentThumb: {
    height: 64,
    width: "auto",
    maxWidth: 80,
    borderRadius: 8,
    border: `1px solid ${COLORS.border}`,
    objectFit: "cover",
    display: "block"
  },
  attachmentPlaceholder: {
    height: 64,
    width: 80,
    borderRadius: 8,
    border: `1px solid ${COLORS.border}`,
    backgroundColor: COLORS.inputBg,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  attachmentRemoveBtn: {
    position: "absolute",
    top: -8,
    right: -8,
    width: 20,
    height: 20,
    borderRadius: "50%",
    background: COLORS.error,
    border: `2px solid ${COLORS.background}`,
    color: "#fff",
    fontSize: 12,
    lineHeight: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontWeight: 700,
    padding: 0
  },
  attachmentLabel: {
    fontSize: 11,
    color: COLORS.textMuted
  },
  customFieldsSection: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    paddingTop: 8,
    borderTop: `1px solid ${COLORS.border}`
  },
  customFieldsSectionTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5
  }
};

// src/BugReportModal.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var SEVERITIES = ["low", "medium", "high", "critical", "blocker"];
function VideoIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "#757575", strokeWidth: "1.5", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m15 10 4.553-2.069A1 1 0 0 1 21 8.82v6.361a1 1 0 0 1-1.447.894L15 14M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z" }) });
}
function CustomField({
  field,
  value,
  onChange
}) {
  if (field.type === "select" && field.options) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.fieldGroup, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { style: styles.label, children: [
        field.label,
        field.required && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: styles.requiredStar, children: "*" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "select",
        {
          style: styles.select,
          value,
          onChange: (e) => onChange(field.key, e.target.value),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "", children: "Select..." }),
            field.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: o, children: o }, o))
          ]
        }
      )
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.fieldGroup, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { style: styles.label, children: [
      field.label,
      field.required && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: styles.requiredStar, children: "*" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "input",
      {
        style: styles.input,
        type: field.type === "number" ? "number" : "text",
        value,
        onChange: (e) => onChange(field.key, e.target.value),
        placeholder: `Enter ${field.label.toLowerCase()}`
      }
    )
  ] });
}
function BugReportModal() {
  const {
    config,
    isReportModalOpen,
    closeReportModal,
    submitReport,
    isSubmitting,
    screenshot,
    removeScreenshot,
    hasVideo,
    removeVideo
  } = useBugsee();
  const [summary, setSummary] = (0, import_react3.useState)("");
  const [description, setDescription] = (0, import_react3.useState)("");
  const [severity, setSeverity] = (0, import_react3.useState)(config.defaultSeverity || "medium");
  const [customFieldValues, setCustomFieldValues] = (0, import_react3.useState)({});
  const [error, setError] = (0, import_react3.useState)(null);
  const [mounted, setMounted] = (0, import_react3.useState)(false);
  const summaryRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    setMounted(true);
  }, []);
  (0, import_react3.useEffect)(() => {
    var _a;
    if (isReportModalOpen) {
      const defaults = {};
      (_a = config.customFields) == null ? void 0 : _a.forEach((f) => {
        defaults[f.key] = f.defaultValue || "";
      });
      setCustomFieldValues(defaults);
      setSummary("");
      setDescription("");
      setSeverity(config.defaultSeverity || "medium");
      setError(null);
      setTimeout(() => {
        var _a2;
        return (_a2 = summaryRef.current) == null ? void 0 : _a2.focus();
      }, 100);
    }
  }, [isReportModalOpen, config.customFields, config.defaultSeverity]);
  const handleCustomFieldChange = (0, import_react3.useCallback)((key, value) => {
    setCustomFieldValues((prev) => ({ ...prev, [key]: value }));
  }, []);
  const validate = () => {
    var _a, _b;
    if (!summary.trim()) return "Summary is required.";
    for (const f of (_a = config.customFields) != null ? _a : []) {
      if (f.required && !((_b = customFieldValues[f.key]) == null ? void 0 : _b.trim())) return `${f.label} is required.`;
    }
    return null;
  };
  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    const sessionStart = getSessionStartTime();
    const sessionEnd = Date.now();
    const logs = getConsoleLogs(sessionStart, sessionEnd);
    const networkEvents = getNetworkEvents(sessionStart, sessionEnd);
    const files = [
      { name: "Logs", type: "log", filename: "logs.json" }
    ];
    if (screenshot) {
      files.push({ name: "Screenshot", type: "screenshot", filename: "screenshot.webp" });
    }
    if (networkEvents.events.length > 0) {
      files.push({ name: "Network Events", type: "network", filename: "events.network.json" });
    }
    if (hasVideo) {
      files.push({ name: "Video", type: "video", filename: "finalVideo_0.mp4" });
    }
    const attrs = {
      browser_ua: navigator.userAgent,
      ...config.appVersion ? { app_version: config.appVersion } : {},
      ...config.attributes
    };
    const payload = {
      summary: summary.trim(),
      description: description.trim(),
      severity,
      customFields: customFieldValues,
      labels: config.labels,
      manifest: {
        version: 1,
        files,
        attrs,
        time: { start: sessionStart, end: sessionEnd }
      },
      logs,
      networkEvents: networkEvents.events.length > 0 ? networkEvents : void 0
    };
    try {
      await submitReport(payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit report.");
    }
  };
  const handleKeyDown = (0, import_react3.useCallback)(
    (e) => {
      if (e.key === "Escape") closeReportModal();
    },
    [closeReportModal]
  );
  (0, import_react3.useEffect)(() => {
    if (isReportModalOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isReportModalOpen, handleKeyDown]);
  if (!mounted || !isReportModalOpen) return null;
  return (0, import_react_dom2.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "div",
      {
        style: styles.overlay,
        onClick: (e) => {
          if (e.target === e.currentTarget) closeReportModal();
        },
        role: "dialog",
        "aria-modal": "true",
        children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.modal, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.header, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { style: styles.headerTitle, children: "Report a Bug" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                style: styles.closeButton,
                onClick: closeReportModal,
                "aria-label": "Close",
                type: "button",
                children: "\xD7"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.body, children: [
            (screenshot || hasVideo) && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.attachmentsRow, children: [
              screenshot && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.attachmentItem, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.attachmentThumbWrap, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "img",
                    {
                      src: `data:image/webp;base64,${screenshot}`,
                      alt: "Screenshot",
                      style: styles.attachmentThumb
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      type: "button",
                      onClick: removeScreenshot,
                      "aria-label": "Remove screenshot",
                      style: styles.attachmentRemoveBtn,
                      children: "\xD7"
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: styles.attachmentLabel, children: "Screenshot" })
              ] }),
              hasVideo && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.attachmentItem, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.attachmentThumbWrap, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: styles.attachmentPlaceholder, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(VideoIcon, {}) }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      type: "button",
                      onClick: removeVideo,
                      "aria-label": "Remove video",
                      style: styles.attachmentRemoveBtn,
                      children: "\xD7"
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: styles.attachmentLabel, children: "Video" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.fieldGroup, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { style: styles.label, children: [
                "Summary",
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: styles.requiredStar, children: "*" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "input",
                {
                  ref: summaryRef,
                  style: styles.input,
                  type: "text",
                  value: summary,
                  onChange: (e) => setSummary(e.target.value),
                  placeholder: "Brief description of the issue"
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.fieldGroup, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("label", { style: styles.label, children: "Description" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "textarea",
                {
                  style: styles.textarea,
                  value: description,
                  onChange: (e) => setDescription(e.target.value),
                  placeholder: "Steps to reproduce..."
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.fieldGroup, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("label", { style: styles.label, children: "Severity" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: styles.severityRow, children: SEVERITIES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "button",
                {
                  type: "button",
                  style: styles.severityChip(s === severity),
                  onClick: () => setSeverity(s),
                  children: s
                },
                s
              )) })
            ] }),
            config.customFields && config.customFields.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.customFieldsSection, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: styles.customFieldsSectionTitle, children: "Additional Fields" }),
              config.customFields.map((field) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                CustomField,
                {
                  field,
                  value: customFieldValues[field.key] || "",
                  onChange: handleCustomFieldChange
                },
                field.key
              ))
            ] }),
            error && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: styles.errorText, children: error })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.footer, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                style: styles.cancelButton,
                onClick: closeReportModal,
                disabled: isSubmitting,
                children: "Cancel"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                style: styles.submitButton(isSubmitting),
                onClick: handleSubmit,
                disabled: isSubmitting,
                children: isSubmitting ? "Submitting..." : "Submit"
              }
            )
          ] })
        ] })
      }
    ),
    document.body
  );
}

// src/Bugsee.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function Bugsee({ config, children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(BugseeProvider, { config, children: [
    children,
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(BugseeFloatingButton, {}),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(BugReportModal, {})
  ] });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BugReportModal,
  Bugsee,
  BugseeApiClient,
  BugseeFloatingButton,
  BugseeProvider,
  ScreenRecorder,
  getConsoleLogs,
  getNetworkEvents,
  startConsoleCapture,
  startNetworkCapture,
  stopConsoleCapture,
  stopNetworkCapture,
  useBugsee
});
//# sourceMappingURL=index.js.map