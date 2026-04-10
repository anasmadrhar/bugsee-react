import type { CSSProperties } from "react";

const COLORS = {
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
  modalShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
};

export const styles = {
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
    zIndex: 10_000,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  } satisfies CSSProperties,

  modal: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    width: "100%",
    maxWidth: 520,
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: COLORS.modalShadow,
    margin: 16,
  } satisfies CSSProperties,

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    borderBottom: `1px solid ${COLORS.border}`,
  } satisfies CSSProperties,

  headerTitle: {
    fontSize: 18,
    fontWeight: 600,
    color: COLORS.text,
    margin: 0,
  } satisfies CSSProperties,

  closeButton: {
    background: "none",
    border: "none",
    fontSize: 24,
    cursor: "pointer",
    color: COLORS.textSecondary,
    padding: 4,
    lineHeight: 1,
    borderRadius: 4,
  } satisfies CSSProperties,

  body: {
    padding: 20,
    overflowY: "auto",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 16,
  } satisfies CSSProperties,

  fieldGroup: {
    display: "flex",
    flexDirection: "column",
  } satisfies CSSProperties,

  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 500,
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  } satisfies CSSProperties,

  requiredStar: {
    color: COLORS.error,
    marginLeft: 2,
  } satisfies CSSProperties,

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
    transition: "border-color 0.2s",
  } satisfies CSSProperties,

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
    transition: "border-color 0.2s",
  } satisfies CSSProperties,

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
    transition: "border-color 0.2s",
  } satisfies CSSProperties,

  severityRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  } satisfies CSSProperties,

  severityChip: (active: boolean): CSSProperties => ({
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
    fontFamily: "inherit",
  }),

  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 12,
    padding: "12px 20px",
    borderTop: `1px solid ${COLORS.border}`,
  } satisfies CSSProperties,

  cancelButton: {
    padding: "8px 20px",
    fontSize: 14,
    fontWeight: 500,
    borderRadius: 6,
    border: `1px solid ${COLORS.border}`,
    backgroundColor: "transparent",
    color: COLORS.textSecondary,
    cursor: "pointer",
    fontFamily: "inherit",
  } satisfies CSSProperties,

  submitButton: (disabled: boolean): CSSProperties => ({
    padding: "8px 24px",
    fontSize: 14,
    fontWeight: 500,
    borderRadius: 6,
    border: "none",
    backgroundColor: disabled ? COLORS.disabled : COLORS.primary,
    color: "#FFFFFF",
    cursor: disabled ? "default" : "pointer",
    transition: "background-color 0.15s",
    fontFamily: "inherit",
  }),

  errorText: {
    color: COLORS.error,
    fontSize: 13,
    backgroundColor: "rgba(211, 47, 47, 0.08)",
    borderRadius: 6,
    padding: "8px 12px",
  } satisfies CSSProperties,

  // Attachment previews
  attachmentsRow: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
  } satisfies CSSProperties,

  attachmentItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
  } satisfies CSSProperties,

  attachmentThumbWrap: {
    position: "relative",
  } satisfies CSSProperties,

  attachmentThumb: {
    height: 64,
    width: "auto",
    maxWidth: 80,
    borderRadius: 8,
    border: `1px solid ${COLORS.border}`,
    objectFit: "cover",
    display: "block",
  } satisfies CSSProperties,

  attachmentPlaceholder: {
    height: 64,
    width: 80,
    borderRadius: 8,
    border: `1px solid ${COLORS.border}`,
    backgroundColor: COLORS.inputBg,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  } satisfies CSSProperties,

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
    padding: 0,
  } satisfies CSSProperties,

  attachmentLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
  } satisfies CSSProperties,

  customFieldsSection: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    paddingTop: 8,
    borderTop: `1px solid ${COLORS.border}`,
  } satisfies CSSProperties,

  customFieldsSectionTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  } satisfies CSSProperties,
} as const;
