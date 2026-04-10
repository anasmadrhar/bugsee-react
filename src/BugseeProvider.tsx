"use client";

import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import type {
  BugseeConfig,
  BugseeContextValue,
  ReportPayload,
  VideoResult,
  ManifestFile,
} from "./types";
import { BugseeApiClient } from "./api";
import { ScreenRecorder } from "./screenRecorder";
import { startNetworkCapture, stopNetworkCapture, getNetworkEvents } from "./networkCapture";
import { startConsoleCapture, stopConsoleCapture, getConsoleLogs } from "./consoleCapture";

const BugseeContext = createContext<BugseeContextValue | null>(null);

export function useBugsee(): BugseeContextValue {
  const context = useContext(BugseeContext);
  if (!context) throw new Error("useBugsee must be used within a <BugseeProvider>");
  return context;
}

async function captureScreenshot(): Promise<string | null> {
  try {
    const { toCanvas } = await import("html-to-image");
    const canvas = await toCanvas(document.body, {
      pixelRatio: Math.min(window.devicePixelRatio, 2),
      filter: (node) => {
        const tag = (node as Element).tagName;
        return tag !== "IFRAME" && tag !== "NOSCRIPT";
      },
    });
    return new Promise((resolve) => {
      canvas.toBlob(
        (blob: Blob | null) => {
          if (!blob) {
            // Fallback to PNG if WebP unsupported
            canvas.toBlob((pngBlob: Blob | null) => {
              if (!pngBlob) return resolve(null);
              const reader = new FileReader();
              reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
              reader.readAsDataURL(pngBlob);
            }, "image/png");
            return;
          }
          const reader = new FileReader();
          reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
          reader.readAsDataURL(blob);
        },
        "image/webp",
        0.75,
      );
    });
  } catch {
    // html-to-image not installed or capture failed
    return null;
  }
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

interface BugseeProviderProps {
  config: BugseeConfig;
  children: React.ReactNode;
}

export function BugseeProvider({ config, children }: BugseeProviderProps) {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [video, setVideo] = useState<VideoResult | null>(null);
  const recorderRef = useRef<ScreenRecorder | null>(null);
  const sessionStartRef = useRef(Date.now());

  const enableScreenshot = config.enableScreenshot !== false;
  const enableVideo = config.enableVideo !== false;
  const enableNetwork = config.enableNetworkCapture !== false;
  const enableConsole = config.enableConsoleCapture !== false;

  const apiClient = useMemo(
    () => new BugseeApiClient(config.proxyUrl),
    [config.proxyUrl],
  );

  // Start capture modules on mount
  useEffect(() => {
    if (enableNetwork) startNetworkCapture();
    if (enableConsole) startConsoleCapture();

    if (enableVideo) {
      const recorder = new ScreenRecorder();
      recorderRef.current = recorder;
      recorder.start().catch((err) => console.warn("[Bugsee] recorder start failed:", err));
    }

    return () => {
      if (enableNetwork) stopNetworkCapture();
      if (enableConsole) stopConsoleCapture();
      recorderRef.current?.destroy();
    };
  }, [enableNetwork, enableConsole, enableVideo]);

  const openReportModal = useCallback(async () => {
    const sessionEnd = Date.now();
    const [videoResult, screenshotBase64] = await Promise.all([
      enableVideo ? (recorderRef.current?.stop() ?? Promise.resolve(null)) : Promise.resolve(null),
      enableScreenshot ? captureScreenshot() : Promise.resolve(null),
    ]);
    setVideo(videoResult);
    setScreenshot(screenshotBase64);
    setIsReportModalOpen(true);
    // Store sessionEnd for the report
    (sessionStartRef as any)._sessionEnd = sessionEnd;
  }, [enableVideo, enableScreenshot]);

  const closeReportModal = useCallback(() => {
    setIsReportModalOpen(false);
    setScreenshot(null);
    setVideo(null);

    // Restart video recording for next report
    if (enableVideo) {
      const recorder = new ScreenRecorder();
      recorderRef.current = recorder;
      recorder.start().catch((err) => console.warn("[Bugsee] recorder restart failed:", err));
    }
  }, [enableVideo]);

  const submitReport = useCallback(
    async (report: ReportPayload) => {
      setIsSubmitting(true);
      try {
        const payload: ReportPayload = {
          ...report,
          screenshot: screenshot ?? undefined,
          video: video ? uint8ArrayToBase64(video.data) : undefined,
          videoMimeType: video?.mimeType,
          videoWidth: video?.width,
          videoHeight: video?.height,
          videoFps: video?.fps,
        };

        await apiClient.submitReport(payload);
        config.onReportSubmitted?.(report);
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
    [apiClient, config, screenshot, video],
  );

  const value = useMemo<BugseeContextValue>(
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
      removeVideo: () => setVideo(null),
    }),
    [config, isReportModalOpen, openReportModal, closeReportModal, submitReport, isSubmitting, screenshot, video],
  );

  return <BugseeContext.Provider value={value}>{children}</BugseeContext.Provider>;
}

// Re-export capture utilities for use in the modal
export { getConsoleLogs, getSessionStartTime } from "./consoleCapture";
export { getNetworkEvents } from "./networkCapture";
