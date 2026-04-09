"use client";
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  BugReportModal: () => BugReportModal,
  Bugsee: () => Bugsee,
  BugseeApiClient: () => BugseeApiClient,
  BugseeFloatingButton: () => BugseeFloatingButton,
  BugseeProvider: () => BugseeProvider,
  useBugsee: () => useBugsee
});
module.exports = __toCommonJS(index_exports);

// src/BugseeProvider.tsx
var import_react = require("react");

// src/api.ts
var SDK_VERSION = "0.1.0";
var DEFAULT_API_URL = "https://api.bugsee.com";
var SEVERITY_MAP = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
  blocker: 5
};
var BugseeApiClient = class {
  constructor(appToken, apiUrl) {
    this.appToken = appToken;
    this.apiUrl = apiUrl || DEFAULT_API_URL;
  }
  async submitReport(report) {
    const payload = {
      summary: report.summary,
      description: report.description,
      severity: SEVERITY_MAP[report.severity],
      custom_fields: report.customFields,
      labels: report.labels || [],
      platform: "web",
      sdk_version: SDK_VERSION
    };
    const response = await fetch(`${this.apiUrl}/api/v1/reports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Bugsee-Token": this.appToken
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(`Bugsee API error (${response.status}): ${errorText}`);
    }
    return response.json();
  }
};

// src/BugseeProvider.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var BugseeContext = (0, import_react.createContext)(null);
function useBugsee() {
  const context = (0, import_react.useContext)(BugseeContext);
  if (!context) {
    throw new Error("useBugsee must be used within a <BugseeProvider>");
  }
  return context;
}
function BugseeProvider({ config, children }) {
  const [isReportModalOpen, setIsReportModalOpen] = (0, import_react.useState)(false);
  const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
  const apiClient = (0, import_react.useMemo)(
    () => new BugseeApiClient(config.appToken, config.apiUrl),
    [config.appToken, config.apiUrl]
  );
  const openReportModal = (0, import_react.useCallback)(() => setIsReportModalOpen(true), []);
  const closeReportModal = (0, import_react.useCallback)(() => setIsReportModalOpen(false), []);
  const submitReport = (0, import_react.useCallback)(
    async (report) => {
      var _a;
      setIsSubmitting(true);
      try {
        await apiClient.submitReport(report);
        (_a = config.onReportSubmitted) == null ? void 0 : _a.call(config, report);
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
  const value = (0, import_react.useMemo)(
    () => ({
      config,
      isReportModalOpen,
      openReportModal,
      closeReportModal,
      submitReport,
      isSubmitting
    }),
    [config, isReportModalOpen, openReportModal, closeReportModal, submitReport, isSubmitting]
  );
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BugseeContext.Provider, { value, children });
}

// src/BugseeFloatingButton.tsx
var import_react2 = require("react");
var import_react_dom = require("react-dom");

// src/styles.ts
var COLORS = {
  primary: "#4A90D9",
  primaryDark: "#3A7BC8",
  error: "#D32F2F",
  text: "#212121",
  textSecondary: "#757575",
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
    borderRadius: 8,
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
    flex: 1
  },
  fieldGroup: {
    marginBottom: 16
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
    borderRadius: 4,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s"
  },
  textarea: {
    width: "100%",
    padding: "10px 12px",
    fontSize: 14,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 4,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    outline: "none",
    boxSizing: "border-box",
    minHeight: 100,
    resize: "vertical",
    fontFamily: "inherit",
    transition: "border-color 0.2s"
  },
  select: {
    width: "100%",
    padding: "10px 12px",
    fontSize: 14,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 4,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    outline: "none",
    boxSizing: "border-box",
    cursor: "pointer",
    appearance: "auto",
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
    textTransform: "capitalize"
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
    borderRadius: 4,
    border: `1px solid ${COLORS.border}`,
    backgroundColor: "transparent",
    color: COLORS.textSecondary,
    cursor: "pointer"
  },
  submitButton: (disabled) => ({
    padding: "8px 24px",
    fontSize: 14,
    fontWeight: 500,
    borderRadius: 4,
    border: "none",
    backgroundColor: disabled ? COLORS.disabled : COLORS.primary,
    color: "#FFFFFF",
    cursor: disabled ? "default" : "pointer",
    transition: "background-color 0.15s"
  }),
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 4
  },
  fab: {
    position: "fixed",
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    border: "none",
    cursor: "pointer",
    boxShadow: COLORS.fabShadow,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    transition: "transform 0.15s, box-shadow 0.15s"
  },
  fabIcon: {
    width: 24,
    height: 24,
    fill: "#FFFFFF"
  },
  customFieldsSection: {
    marginTop: 8,
    paddingTop: 12,
    borderTop: `1px solid ${COLORS.border}`
  },
  customFieldsSectionTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: COLORS.textSecondary,
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5
  }
};

// src/BugseeFloatingButton.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function BugIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { style: styles.fabIcon, viewBox: "0 0 24 24", xmlns: "http://www.w3.org/2000/svg", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z" }) });
}
function BugseeFloatingButton() {
  var _a, _b;
  const { config, openReportModal } = useBugsee();
  const [hovered, setHovered] = (0, import_react2.useState)(false);
  const [mounted, setMounted] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    setMounted(true);
  }, []);
  const position = config.floatingButtonPosition || {};
  const bottom = (_a = position.bottom) != null ? _a : 24;
  const right = (_b = position.right) != null ? _b : 24;
  if (!mounted) return null;
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        style: {
          ...styles.fab,
          bottom,
          right,
          transform: hovered ? "scale(1.08)" : "scale(1)",
          boxShadow: hovered ? "0 6px 16px rgba(0, 0, 0, 0.35)" : "0 4px 12px rgba(0, 0, 0, 0.3)"
        },
        onClick: openReportModal,
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        "aria-label": "Report a bug",
        title: "Report a bug",
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BugIcon, {})
      }
    ),
    document.body
  );
}

// src/BugReportModal.tsx
var import_react3 = require("react");
var import_react_dom2 = require("react-dom");
var import_jsx_runtime3 = require("react/jsx-runtime");
var SEVERITIES = ["low", "medium", "high", "critical", "blocker"];
function CustomField({
  field,
  value,
  onChange
}) {
  const handleChange = (e) => {
    onChange(field.key, e.target.value);
  };
  if (field.type === "select" && field.options) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.fieldGroup, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { style: styles.label, children: [
        field.label,
        field.required && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: styles.requiredStar, children: "*" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("select", { style: styles.select, value, onChange: handleChange, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: "", children: "Select..." }),
        field.options.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("option", { value: opt, children: opt }, opt))
      ] })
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
        onChange: handleChange,
        placeholder: `Enter ${field.label.toLowerCase()}`
      }
    )
  ] });
}
function BugReportModal() {
  const { config, isReportModalOpen, closeReportModal, submitReport, isSubmitting } = useBugsee();
  const [summary, setSummary] = (0, import_react3.useState)("");
  const [description, setDescription] = (0, import_react3.useState)("");
  const [severity, setSeverity] = (0, import_react3.useState)(
    config.defaultSeverity || "medium"
  );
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
      (_a = config.customFields) == null ? void 0 : _a.forEach((field) => {
        defaults[field.key] = field.defaultValue || "";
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
    var _a;
    if (!summary.trim()) return "Summary is required.";
    if (config.customFields) {
      for (const field of config.customFields) {
        if (field.required && !((_a = customFieldValues[field.key]) == null ? void 0 : _a.trim())) {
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
    const report = {
      summary: summary.trim(),
      description: description.trim(),
      severity,
      customFields: customFieldValues,
      labels: config.labels
    };
    try {
      await submitReport(report);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit report.");
    }
  };
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      closeReportModal();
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
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: styles.overlay, onClick: handleOverlayClick, role: "dialog", "aria-modal": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: styles.modal, children: [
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
              placeholder: "Detailed steps to reproduce the issue..."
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
    ] }) }),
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
  useBugsee
});
//# sourceMappingURL=index.js.map