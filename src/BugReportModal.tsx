"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useBugsee } from "./BugseeProvider";
import { styles } from "./styles";
import type { Severity, BugReport, CustomFieldDefinition } from "./types";

const SEVERITIES: Severity[] = ["low", "medium", "high", "critical", "blocker"];

function CustomField({
  field,
  value,
  onChange,
}: {
  field: CustomFieldDefinition;
  value: string;
  onChange: (key: string, value: string) => void;
}) {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    onChange(field.key, e.target.value);
  };

  if (field.type === "select" && field.options) {
    return (
      <div style={styles.fieldGroup}>
        <label style={styles.label}>
          {field.label}
          {field.required && <span style={styles.requiredStar}>*</span>}
        </label>
        <select style={styles.select} value={value} onChange={handleChange}>
          <option value="">Select...</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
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
        onChange={handleChange}
        placeholder={`Enter ${field.label.toLowerCase()}`}
      />
    </div>
  );
}

export function BugReportModal() {
  const { config, isReportModalOpen, closeReportModal, submitReport, isSubmitting } =
    useBugsee();

  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<Severity>(
    config.defaultSeverity || "medium"
  );
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const summaryRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isReportModalOpen) {
      // Initialize custom fields with defaults
      const defaults: Record<string, string> = {};
      config.customFields?.forEach((field) => {
        defaults[field.key] = field.defaultValue || "";
      });
      setCustomFieldValues(defaults);
      setSummary("");
      setDescription("");
      setSeverity(config.defaultSeverity || "medium");
      setError(null);
      // Focus summary on open
      setTimeout(() => summaryRef.current?.focus(), 100);
    }
  }, [isReportModalOpen, config.customFields, config.defaultSeverity]);

  const handleCustomFieldChange = useCallback((key: string, value: string) => {
    setCustomFieldValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  const validate = (): string | null => {
    if (!summary.trim()) return "Summary is required.";
    if (config.customFields) {
      for (const field of config.customFields) {
        if (field.required && !customFieldValues[field.key]?.trim()) {
          return `${field.label} is required.`;
        }
      }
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

    const report: BugReport = {
      summary: summary.trim(),
      description: description.trim(),
      severity,
      customFields: customFieldValues,
      labels: config.labels,
    };

    try {
      await submitReport(report);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit report.");
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closeReportModal();
    }
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") closeReportModal();
    },
    [closeReportModal]
  );

  useEffect(() => {
    if (isReportModalOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isReportModalOpen, handleKeyDown]);

  if (!mounted || !isReportModalOpen) return null;

  return createPortal(
    <div style={styles.overlay} onClick={handleOverlayClick} role="dialog" aria-modal="true">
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
              placeholder="Detailed steps to reproduce the issue..."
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
    document.body
  );
}
