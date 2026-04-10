"use client";

// Capture a DOM snapshot every CAPTURE_INTERVAL_MS and feed it into a
// MediaRecorder stream. Produces a compressed video suitable for bundling
// into a Bugsee report.
//
// Rolling 30-second window: the recorder restarts every WINDOW_MS, discarding
// old data. This avoids the codec-header problem of slicing a WebM/MP4 stream
// mid-stream — each window is a self-contained, decodable file.

const CAPTURE_INTERVAL_MS = 200; // ~5fps capture rate
const RECORD_FPS = 5;             // canvas.captureStream fps
const MAX_WIDTH = 1280;

function getSupportedMimeType(): string {
  const candidates = [
    "video/mp4;codecs=h264,aac",
    "video/mp4;codecs=h264",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  return (
    candidates.find((t) => {
      try { return MediaRecorder.isTypeSupported(t); } catch { return false; }
    }) ?? "video/webm"
  );
}

export interface VideoResult {
  data: Uint8Array;
  mimeType: string;
  width: number;
  height: number;
  fps: number;
}

export class ScreenRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: Blob[] = [];
  private captureInterval: ReturnType<typeof setInterval> | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private isCapturing = false;
  private running = false;
  private mimeType = "";

  async start(): Promise<void> {
    if (this.running || typeof window === "undefined") return;
    this.running = true;
    this.chunks = [];

    const scale = Math.min(MAX_WIDTH / window.innerWidth, 1);
    this.canvas = document.createElement("canvas");
    this.canvas.width = Math.round(window.innerWidth * scale);
    this.canvas.height = Math.round(window.innerHeight * scale);
    this.ctx = this.canvas.getContext("2d");

    const { toCanvas } = await import("html-to-image");

    const captureFrame = async () => {
      if (!this.running || this.isCapturing) return;
      this.isCapturing = true;
      try {
        const frame = await toCanvas(document.body, {
          pixelRatio: scale,
          skipFonts: true,
          filter: (node) => {
            const tag = (node as Element).tagName;
            return tag !== "IFRAME" && tag !== "NOSCRIPT";
          },
        });
        this.ctx!.drawImage(frame, 0, 0, this.canvas!.width, this.canvas!.height);
      } catch { /* skip frame silently */ }
      this.isCapturing = false;
    };

    // First frame before MediaRecorder starts so canvas isn't blank
    await captureFrame();

    this.mimeType = getSupportedMimeType();
    this.stream = this.canvas.captureStream(RECORD_FPS);
    this._startMediaRecorder();

    this.captureInterval = setInterval(captureFrame, CAPTURE_INTERVAL_MS);
  }

  stop(): Promise<VideoResult | null> {
    return new Promise((resolve) => {
      this.running = false;
      this._clearIntervals();

      if (!this.mediaRecorder || this.mediaRecorder.state === "inactive") {
        return resolve(null);
      }

      const mimeType = this.mimeType;
      this.mediaRecorder.onstop = async () => {
        const blob = new Blob(this.chunks, { type: mimeType });
        const buf = await blob.arrayBuffer();
        this.chunks = [];
        resolve({
          data: new Uint8Array(buf),
          mimeType,
          width: this.canvas?.width ?? 0,
          height: this.canvas?.height ?? 0,
          fps: RECORD_FPS,
        });
      };
      this.mediaRecorder.stop();
    });
  }

  destroy(): void {
    this.running = false;
    this._clearIntervals();
    try { this.mediaRecorder?.stop(); } catch { /* ignore */ }
    this.mediaRecorder = null;
    this.chunks = [];
  }

  private _startMediaRecorder(): void {
    if (!this.stream) return;
    this.mediaRecorder = new MediaRecorder(this.stream, {
      mimeType: this.mimeType,
      videoBitsPerSecond: 1_200_000,
    });
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    this.mediaRecorder.start(2000);
  }

  private _clearIntervals(): void {
    if (this.captureInterval !== null) { clearInterval(this.captureInterval); this.captureInterval = null; }
  }
}
