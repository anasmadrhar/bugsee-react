"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useBugsee } from "./BugseeProvider";
import type { Severity, CustomFieldDefinition } from "./types";
import { readLogsForBugsee, SESSION_START, getSessionEnd } from "@/lib/logger";
import { getNetworkEvents } from "./networkCapture";
import { statsigManager } from "@/lib/statsig";
import { useAuthStore } from "@/stores/auth-store";

// Explicit colors — the app's --primary is transparent so we use raw values
const C = {
  bg:         "#1e2d3d",
  bgInput:    "rgba(255,255,255,0.06)",
  border:     "rgba(255,255,255,0.10)",
  borderFocus:"#3b82f6",
  text:       "#F8FAFC",
  textMuted:  "rgba(248,250,252,0.45)",
  submit:     "#3b82f6",
  submitText: "#ffffff",
  cancel:     "transparent",
  cancelBorder:"rgba(255,255,255,0.18)",
  danger:     "#ef4444",
  headerBorder:"rgba(255,255,255,0.08)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: C.bgInput,
  border: `1px solid ${C.border}`,
  borderRadius: 12,
  padding: "10px 14px",
  fontSize: 14,
  color: C.text,
  outline: "none",
  fontFamily: "inherit",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 500,
  color: C.text,
  marginBottom: 6,
  textAlign: "left",
};

const SEVERITIES: Severity[] = ["low", "medium", "high", "critical", "blocker"];

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={labelStyle}>
        {label}{required && <span style={{ color: C.danger, marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

function CustomField({ field, value, onChange }: {
  field: CustomFieldDefinition;
  value: string;
  onChange: (key: string, value: string) => void;
}) {
  if (field.type === "select" && field.options) {
    return (
      <Field label={field.label} required={field.required}>
        <select
          dir="ltr"
          style={{ ...inputStyle, appearance: "auto" }}
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
        >
          <option value="">Select…</option>
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
    );
  }
  return (
    <Field label={field.label} required={field.required}>
      <input
        dir="ltr"
        style={inputStyle}
        type={field.type === "number" ? "number" : "text"}
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
        placeholder={`Enter ${field.label.toLowerCase()}`}
      />
    </Field>
  );
}

export function BugReportModal() {
  const {
    config, isReportModalOpen, closeReportModal, submitReport, isSubmitting,
    screenshot, removeScreenshot, hasVideo, removeVideo,
  } = useBugsee();

  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<Severity>(config.defaultSeverity || "high");
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const summaryRef = useRef<HTMLInputElement>(null);
  const udid = useAuthStore((state) => state.udid);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (isReportModalOpen) {
      const defaults: Record<string, string> = {};
      config.customFields?.forEach((f) => { defaults[f.key] = f.defaultValue || ""; });
      setCustomFieldValues(defaults);
      setSummary("");
      setDescription("");
      setSeverity(config.defaultSeverity || "high");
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
    const err = validate();
    if (err) { setError(err); return; }
    setError(null);

    const sessionEnd = getSessionEnd();
    const { logsPayload, timeRange } = await readLogsForBugsee();
    const networkEvents = getNetworkEvents(SESSION_START, sessionEnd);

    const manifestFiles: any[] = [{ name: "Logs", type: "log", filename: "logs.json" }];
    if (screenshot) manifestFiles.push({ name: "Screenshot", type: "screenshot", filename: "screenshot.webp" });
    if (networkEvents.events.length > 0) manifestFiles.push({ name: "Network Events", type: "network", filename: "events.network.json" });
    if (hasVideo) manifestFiles.push({ name: "Video", type: "video", filename: "finalVideo_0.mp4" });

    const statsigReplayUrl = statsigManager.getSessionReplayUrl();
    const attrs: Record<string, unknown> = {
      udid: udid ?? "not_logged_in",
      app_version: process.env.APP_VERSION ?? "unknown",
      browser_ua: navigator.userAgent,
    };
    if (statsigReplayUrl) attrs.statsig_replay = statsigReplayUrl;

    try {
      await submitReport({
        summary: summary.trim(), description: description.trim(), severity,
        customFields: customFieldValues, labels: config.labels,
        manifest: { version: 1, files: manifestFiles, attrs, time: timeRange },
        logs: logsPayload,
        networkEvents: networkEvents.events.length > 0 ? networkEvents : undefined,
      } as any);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit report.");
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") closeReportModal();
  }, [closeReportModal]);

  useEffect(() => {
    if (isReportModalOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isReportModalOpen, handleKeyDown]);

  if (!mounted || !isReportModalOpen) return null;

  return createPortal(
    <div
      dir="ltr"
      onClick={(e) => { if (e.target === e.currentTarget) closeReportModal(); }}
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        display: "flex", alignItems: "flex-end", justifyContent: "center",
        background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)",
        padding: 16,
      }}
    >
      <div style={{
        width: "100%", maxWidth: 460, borderRadius: 20,
        background: C.bg, border: `1px solid ${C.border}`,
        boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
        display: "flex", flexDirection: "column", maxHeight: "90vh",
        fontFamily: "system-ui, sans-serif",
      }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px 14px", borderBottom: `1px solid ${C.headerBorder}` }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: C.text }}>Report a Bug</span>
          <button
            type="button"
            onClick={closeReportModal}
            aria-label="Close"
            style={{ background: "none", border: "none", cursor: "pointer", color: C.textMuted, padding: 6, borderRadius: 8, lineHeight: 0, display: "flex" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Attachments */}
          {(screenshot || hasVideo) && (
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {screenshot && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <div style={{ position: "relative" }}>
                    <img
                      src={`data:image/webp;base64,${screenshot}`}
                      alt="Screenshot"
                      style={{ height: 64, width: "auto", maxWidth: 80, borderRadius: 10, border: `1px solid ${C.border}`, objectFit: "cover", display: "block" }}
                    />
                    <button
                      type="button"
                      onClick={removeScreenshot}
                      aria-label="Remove screenshot"
                      style={{
                        position: "absolute", top: -10, right: -10,
                        width: 22, height: 22, borderRadius: "50%",
                        background: C.danger, border: "2px solid " + C.bg,
                        color: "#fff", fontSize: 14, lineHeight: 1,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", fontWeight: 700, padding: 0,
                      }}
                    >×</button>
                  </div>
                  <span style={{ fontSize: 11, color: C.textMuted }}>Screenshot</span>
                </div>
              )}
              {hasVideo && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <div style={{ position: "relative" }}>
                    <div style={{ height: 64, width: 80, borderRadius: 10, border: `1px solid ${C.border}`, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={C.textMuted} strokeWidth="1.5">
                        <path d="m15 10 4.553-2.069A1 1 0 0 1 21 8.82v6.361a1 1 0 0 1-1.447.894L15 14M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z"/>
                      </svg>
                    </div>
                    <button
                      type="button"
                      onClick={removeVideo}
                      aria-label="Remove video"
                      style={{
                        position: "absolute", top: -10, right: -10,
                        width: 22, height: 22, borderRadius: "50%",
                        background: C.danger, border: "2px solid " + C.bg,
                        color: "#fff", fontSize: 14, lineHeight: 1,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", fontWeight: 700, padding: 0,
                      }}
                    >×</button>
                  </div>
                  <span style={{ fontSize: 11, color: C.textMuted }}>Video</span>
                </div>
              )}
            </div>
          )}

          {/* Summary */}
          <Field label="Summary" required>
            <input
              ref={summaryRef}
              dir="ltr"
              style={inputStyle}
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief description of the issue"
            />
          </Field>

          {/* Description */}
          <Field label="Description">
            <textarea
              dir="ltr"
              style={{ ...inputStyle, height: 90, resize: "none" }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Steps to reproduce…"
            />
          </Field>

          {/* Severity */}
          <Field label="Severity">
            <select
              dir="ltr"
              style={{ ...inputStyle, cursor: "pointer" }}
              value={severity}
              onChange={(e) => setSeverity(e.target.value as Severity)}
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s} style={{ background: C.bg, color: C.text }}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </Field>

          {/* Custom fields */}
          {config.customFields && config.customFields.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.08em" }}>Additional Fields</span>
              {config.customFields.map((field) => (
                <CustomField key={field.key} field={field} value={customFieldValues[field.key] || ""} onChange={handleCustomFieldChange} />
              ))}
            </div>
          )}

          {error && (
            <div style={{ fontSize: 13, color: C.danger, background: "rgba(239,68,68,0.12)", borderRadius: 10, padding: "8px 12px" }}>{error}</div>
          )}
        </div>

        {/* Footer */}
        <div style={{ display: "flex", gap: 10, padding: "14px 20px 20px", borderTop: `1px solid ${C.headerBorder}` }}>
          <button
            type="button"
            onClick={closeReportModal}
            disabled={isSubmitting}
            style={{
              flex: 1, borderRadius: 12, padding: "11px 0",
              background: C.cancel, border: `1px solid ${C.cancelBorder}`,
              color: C.text, fontSize: 14, fontWeight: 500,
              cursor: isSubmitting ? "not-allowed" : "pointer", opacity: isSubmitting ? 0.5 : 1,
              fontFamily: "inherit",
            }}
          >Cancel</button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            style={{
              flex: 1, borderRadius: 12, padding: "11px 0",
              background: isSubmitting ? "#2563eb99" : C.submit,
              border: "none", color: C.submitText,
              fontSize: 14, fontWeight: 600,
              cursor: isSubmitting ? "not-allowed" : "pointer",
              fontFamily: "inherit",
            }}
          >{isSubmitting ? "Submitting…" : "Submit"}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
