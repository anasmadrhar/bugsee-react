"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useBugsee } from "./BugseeProvider";
import { getConsoleLogs, getSessionStartTime } from "./consoleCapture";
import { getNetworkEvents } from "./networkCapture";
import { styles } from "./styles";
import type { Severity, CustomFieldDefinition, ReportPayload, ManifestFile } from "./types";

const SEVERITIES: Severity[] = ["low", "medium", "high", "critical", "blocker"];

function VideoIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#757575" strokeWidth="1.5">
      <path d="m15 10 4.553-2.069A1 1 0 0 1 21 8.82v6.361a1 1 0 0 1-1.447.894L15 14M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z" />
    </svg>
  );
}

function CustomField({
  field,
  value,
  onChange,
}: {
  field: CustomFieldDefinition;
  value: string;
  onChange: (key: string, value: string) => void;
}) {
  if (field.type === "select" && field.options) {
    return (
      <div style={styles.fieldGroup}>
        <label style={styles.label}>
          {field.label}
          {field.required && <span style={styles.requiredStar}>*</span>}
        </label>
        <select
          style={styles.select}
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
        >
          <option value="">Select...</option>
          {field.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div style={styles.fieldGroup}>
      <label style={styles.label}>
        {field.label}
        {field.required && <span style={styles.requiredStar}>*</span>}
      </label>
      <input
        style={styles.input}
        type={field.type === "number" ? "number" : "text"}
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
        placeholder={`Enter ${field.label.toLowerCase()}`}
      />
    </div>
  );
}

export function BugReportModal() {
  const {
    config,
    isReportModalOpen,
    closeReportModal,
    submitReport,
    isSubmitting,
    screenshot,
    removeScreenshot,
    hasVideo,
    removeVideo,
  } = useBugsee();

  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<Severity>(config.defaultSeverity || "medium");
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const summaryRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isReportModalOpen) {
      const defaults: Record<string, string> = {};
      config.customFields?.forEach((f) => {
        defaults[f.key] = f.defaultValue || "";
      });
      setCustomFieldValues(defaults);
      setSummary("");
      setDescription("");
      setSeverity(config.defaultSeverity || "medium");
      setError(null);
      setTimeout(() => summaryRef.current?.focus(), 100);
    }
  }, [isReportModalOpen, config.customFields, config.defaultSeverity]);

  const handleCustomFieldChange = useCallback((key: string, value: string) => {
    setCustomFieldValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  const validate = (): string | null => {
    if (!summary.trim()) return "Summary is required.";
    for (const f of config.customFields ?? []) {
      if (f.required && !customFieldValues[f.key]?.trim()) return `${f.label} is required.`;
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

    // Build manifest files list
    const files: ManifestFile[] = [
      { name: "Logs", type: "log", filename: "logs.json" },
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

    const attrs: Record<string, unknown> = {
      browser_ua: navigator.userAgent,
      ...(config.appVersion ? { app_version: config.appVersion } : {}),
      ...config.attributes,
    };

    const payload: ReportPayload = {
      summary: summary.trim(),
      description: description.trim(),
      severity,
      customFields: customFieldValues,
      labels: config.labels,
      manifest: {
        version: 1,
        files,
        attrs,
        time: { start: sessionStart, end: sessionEnd },
      },
      logs,
      networkEvents: networkEvents.events.length > 0 ? networkEvents : undefined,
    };

    try {
      await submitReport(payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit report.");
    }
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") closeReportModal();
    },
    [closeReportModal],
  );

  useEffect(() => {
    if (isReportModalOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isReportModalOpen, handleKeyDown]);

  if (!mounted || !isReportModalOpen) return null;

  return createPortal(
    <div
      style={styles.overlay}
      onClick={(e) => { if (e.target === e.currentTarget) closeReportModal(); }}
      role="dialog"
      aria-modal="true"
    >
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.headerTitle}>Report a Bug</h2>
          <button
            style={styles.closeButton}
            onClick={closeReportModal}
            aria-label="Close"
            type="button"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={styles.body}>
          {/* Attachments */}
          {(screenshot || hasVideo) && (
            <div style={styles.attachmentsRow}>
              {screenshot && (
                <div style={styles.attachmentItem}>
                  <div style={styles.attachmentThumbWrap}>
                    <img
                      src={`data:image/webp;base64,${screenshot}`}
                      alt="Screenshot"
                      style={styles.attachmentThumb}
                    />
                    <button
                      type="button"
                      onClick={removeScreenshot}
                      aria-label="Remove screenshot"
                      style={styles.attachmentRemoveBtn}
                    >×</button>
                  </div>
                  <span style={styles.attachmentLabel}>Screenshot</span>
                </div>
              )}
              {hasVideo && (
                <div style={styles.attachmentItem}>
                  <div style={styles.attachmentThumbWrap}>
                    <div style={styles.attachmentPlaceholder}>
                      <VideoIcon />
                    </div>
                    <button
                      type="button"
                      onClick={removeVideo}
                      aria-label="Remove video"
                      style={styles.attachmentRemoveBtn}
                    >×</button>
                  </div>
                  <span style={styles.attachmentLabel}>Video</span>
                </div>
              )}
            </div>
          )}

          {/* Summary */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>
              Summary<span style={styles.requiredStar}>*</span>
            </label>
            <input
              ref={summaryRef}
              style={styles.input}
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief description of the issue"
            />
          </div>

          {/* Description */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Description</label>
            <textarea
              style={styles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Steps to reproduce..."
            />
          </div>

          {/* Severity */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Severity</label>
            <div style={styles.severityRow}>
              {SEVERITIES.map((s) => (
                <button
                  key={s}
                  type="button"
                  style={styles.severityChip(s === severity)}
                  onClick={() => setSeverity(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Fields */}
          {config.customFields && config.customFields.length > 0 && (
            <div style={styles.customFieldsSection}>
              <div style={styles.customFieldsSectionTitle}>Additional Fields</div>
              {config.customFields.map((field) => (
                <CustomField
                  key={field.key}
                  field={field}
                  value={customFieldValues[field.key] || ""}
                  onChange={handleCustomFieldChange}
                />
              ))}
            </div>
          )}

          {/* Error */}
          {error && <div style={styles.errorText}>{error}</div>}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <button
            type="button"
            style={styles.cancelButton}
            onClick={closeReportModal}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            style={styles.submitButton(isSubmitting)}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
