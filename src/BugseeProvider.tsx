"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import type { BugseeConfig, BugseeContextValue, BugReport } from "./types";
import { BugseeApiClient } from "./api";

const BugseeContext = createContext<BugseeContextValue | null>(null);

export function useBugsee(): BugseeContextValue {
  const context = useContext(BugseeContext);
  if (!context) {
    throw new Error("useBugsee must be used within a <BugseeProvider>");
  }
  return context;
}

interface BugseeProviderProps {
  config: BugseeConfig;
  children: React.ReactNode;
}

export function BugseeProvider({ config, children }: BugseeProviderProps) {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const apiClient = useMemo(
    () => new BugseeApiClient(config.appToken, config.apiUrl),
    [config.appToken, config.apiUrl]
  );

  const openReportModal = useCallback(() => setIsReportModalOpen(true), []);
  const closeReportModal = useCallback(() => setIsReportModalOpen(false), []);

  const submitReport = useCallback(
    async (report: BugReport) => {
      setIsSubmitting(true);
      try {
        await apiClient.submitReport(report);
        config.onReportSubmitted?.(report);
        setIsReportModalOpen(false);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        if (config.onError) {
          config.onError(error);
        } else {
          throw error;
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [apiClient, config]
  );

  const value = useMemo<BugseeContextValue>(
    () => ({
      config,
      isReportModalOpen,
      openReportModal,
      closeReportModal,
      submitReport,
      isSubmitting,
    }),
    [config, isReportModalOpen, openReportModal, closeReportModal, submitReport, isSubmitting]
  );

  return <BugseeContext.Provider value={value}>{children}</BugseeContext.Provider>;
}
