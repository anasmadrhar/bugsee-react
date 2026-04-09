import type { CSSProperties } from "react";

const COLORS = {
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
    zIndex: 10000,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  } satisfies CSSProperties,

  modal: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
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
  } satisfies CSSProperties,

  fieldGroup: {
    marginBottom: 16,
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
    borderRadius: 4,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  } satisfies CSSProperties,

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
    transition: "border-color 0.2s",
  } satisfies CSSProperties,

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
    transition: "border-color 0.2s",
  } satisfies CSSProperties,

  severityRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  } satisfies CSSProperties,

  severityChip: (active: boolean) =>
    ({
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
    }) satisfies CSSProperties,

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
    borderRadius: 4,
    border: `1px solid ${COLORS.border}`,
    backgroundColor: "transparent",
    color: COLORS.textSecondary,
    cursor: "pointer",
  } satisfies CSSProperties,

  submitButton: (disabled: boolean) =>
    ({
      padding: "8px 24px",
      fontSize: 14,
      fontWeight: 500,
      borderRadius: 4,
      border: "none",
      backgroundColor: disabled ? COLORS.disabled : COLORS.primary,
      color: "#FFFFFF",
      cursor: disabled ? "default" : "pointer",
      transition: "background-color 0.15s",
    }) satisfies CSSProperties,

  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 4,
  } satisfies CSSProperties,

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
    transition: "transform 0.15s, box-shadow 0.15s",
  } satisfies CSSProperties,

  fabIcon: {
    width: 24,
    height: 24,
    fill: "#FFFFFF",
  } satisfies CSSProperties,

  customFieldsSection: {
    marginTop: 8,
    paddingTop: 12,
    borderTop: `1px solid ${COLORS.border}`,
  } satisfies CSSProperties,

  customFieldsSectionTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: COLORS.textSecondary,
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  } satisfies CSSProperties,
} as const;
