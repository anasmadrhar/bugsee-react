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
import type { BugseeConfig, BugseeContextValue, BugReport } from "./types";
import { BugseeApiClient } from "./api";
import { ScreenRecorder, type VideoResult } from "./screenRecorder";
import { startNetworkCapture, stopNetworkCapture } from "./networkCapture";
import { markSessionEnd } from "@/lib/logger";

const BugseeContext = createContext<BugseeContextValue | null>(null);

function isDevEnvironment(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (
    host === "localhost" ||
    host === "pwa.wefaaq.net" ||
    host.endsWith(".pwa.wefaaq.net")
  );
}

export function useBugsee(): BugseeContextValue {
  const context = useContext(BugseeContext);
  if (!context) throw new Error("useBugsee must be used within a <BugseeProvider>");
  return context;
}

interface BugseeProviderProps {
  config: BugseeConfig;
  children: React.ReactNode;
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
        (blob) => {
          if (!blob) {
            canvas.toBlob((pngBlob) => {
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
  } catch (err) {
    console.error("[Bugsee] captureScreenshot failed:", err);
    return null;
  }
}

export function BugseeProvider({ config, children }: BugseeProviderProps) {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [video, setVideo] = useState<VideoResult | null>(null);
  const recorderRef = useRef<ScreenRecorder | null>(null);

  const apiClient = useMemo(() => new BugseeApiClient(), []);

  useEffect(() => {
    if (!isDevEnvironment()) return;
    startNetworkCapture();
    const recorder = new ScreenRecorder();
    recorderRef.current = recorder;
    recorder.start().catch((err) => console.warn("[Bugsee] recorder start failed:", err));
    return () => {
      stopNetworkCapture();
      recorder.destroy();
    };
  }, []);

  const openReportModal = useCallback(async () => {
    // Mark session end and capture media before the modal renders
    markSessionEnd();
    const [videoResult, screenshotBase64] = await Promise.all([
      recorderRef.current?.stop() ?? Promise.resolve(null),
      captureScreenshot(),
    ]);
    setVideo(videoResult);
    setScreenshot(screenshotBase64);
    setIsReportModalOpen(true);
  }, []);

  const closeReportModal = useCallback(() => {
    setIsReportModalOpen(false);
    setScreenshot(null);
    setVideo(null);
    if (!isDevEnvironment()) return;
    // Restart recording for next potential report
    const recorder = new ScreenRecorder();
    recorderRef.current = recorder;
    recorder.start().catch((err) => console.warn("[Bugsee] recorder restart failed:", err));
  }, []);

  const submitReport = useCallback(
    async (report: BugReport & { manifest: any; logs: any }) => {
      setIsSubmitting(true);
      try {
        const r = report as any;
        await apiClient.submitReport({
          ...report,
          screenshot: screenshot ?? undefined,
          video: video ? Buffer.from(video.data).toString("base64") : undefined,
          videoMimeType: video?.mimeType,
          videoWidth: video?.width,
          videoHeight: video?.height,
          videoFps: video?.fps,
          networkEvents: r.networkEvents ?? undefined,
        });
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

  return (
    <BugseeContext.Provider value={value}>{children}</BugseeContext.Provider>
  );
}
