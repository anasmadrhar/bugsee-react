import type { NetworkEvent } from "./types";

const _events: NetworkEvent[] = [];
let _active = false;

let _originalFetch: typeof fetch | null = null;
let _originalXHR: typeof XMLHttpRequest | null = null;

function now(): number {
  return Date.now();
}

function uuid(): string {
  return crypto.randomUUID();
}

function normaliseHeaders(
  headers: HeadersInit | undefined,
): Record<string, string> {
  if (!headers) return {};
  if (headers instanceof Headers) {
    const result: Record<string, string> = {};
    headers.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }
  if (Array.isArray(headers)) {
    return Object.fromEntries(headers);
  }
  return { ...(headers as Record<string, string>) };
}

function responseHeadersToRecord(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {};
  headers.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

function xhrHeaderStringToRecord(raw: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!raw) return result;
  for (const line of raw.split("\r\n")) {
    const idx = line.indexOf(": ");
    if (idx === -1) continue;
    result[line.slice(0, idx).toLowerCase()] = line.slice(idx + 2);
  }
  return result;
}

// --- Fetch interception ---

function patchFetch(): void {
  if (typeof window === "undefined") return;
  _originalFetch = window.fetch.bind(window);

  window.fetch = async function patchedFetch(
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> {
    if (!_active) return _originalFetch!(input, init);

    const id = uuid();
    const method = (init?.method ?? "GET").toUpperCase();
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : (input as Request).url;

    _events.push({
      timestamp: now(),
      id,
      type: "before",
      url,
      size: 0,
      method,
      status: 0,
      custom: { headers: normaliseHeaders(init?.headers), size: 0 },
      isSupplement: false,
    });

    const response = await _originalFetch!(input, init);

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
      isSupplement: false,
    });

    return response;
  };
}

function unpatchFetch(): void {
  if (typeof window === "undefined" || !_originalFetch) return;
  window.fetch = _originalFetch;
  _originalFetch = null;
}

// --- XHR interception ---

function patchXHR(): void {
  if (typeof window === "undefined") return;
  _originalXHR = window.XMLHttpRequest;
  const OriginalXHR = _originalXHR;

  class PatchedXHR extends OriginalXHR {
    private _xhrMethod = "GET";
    private _xhrUrl = "";
    private _xhrRequestHeaders: Record<string, string> = {};
    private _xhrEventId = "";

    override open(
      method: string,
      url: string | URL,
      async = true,
      username?: string | null,
      password?: string | null,
    ): void {
      this._xhrMethod = method.toUpperCase();
      this._xhrUrl = typeof url === "string" ? url : url.href;
      this._xhrRequestHeaders = {};
      super.open(method, url, async, username ?? undefined, password ?? undefined);
    }

    override setRequestHeader(name: string, value: string): void {
      this._xhrRequestHeaders[name.toLowerCase()] = value;
      super.setRequestHeader(name, value);
    }

    override send(body?: Document | XMLHttpRequestBodyInit | null): void {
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
          isSupplement: false,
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
            isSupplement: false,
          });
        });
      }
      super.send(body);
    }
  }

  window.XMLHttpRequest = PatchedXHR as unknown as typeof XMLHttpRequest;
}

function unpatchXHR(): void {
  if (typeof window === "undefined" || !_originalXHR) return;
  window.XMLHttpRequest = _originalXHR;
  _originalXHR = null;
}

// --- Public API ---

export function startNetworkCapture(): void {
  if (typeof window === "undefined" || _active) return;
  _active = true;
  patchFetch();
  patchXHR();
}

export function stopNetworkCapture(): void {
  _active = false;
  unpatchFetch();
  unpatchXHR();
}

export function getNetworkEvents(
  from: number,
  to: number,
): { events: NetworkEvent[]; version: 1 } {
  return {
    events: _events.filter((e) => e.timestamp >= from && e.timestamp <= to),
    version: 1,
  };
}
