// Components
export { Bugsee } from "./Bugsee";
export { BugseeProvider, useBugsee } from "./BugseeProvider";
export { BugseeFloatingButton } from "./BugseeFloatingButton";
export { BugReportModal } from "./BugReportModal";

// API client
export { BugseeApiClient } from "./api";

// Capture utilities
export { startNetworkCapture, stopNetworkCapture, getNetworkEvents } from "./networkCapture";
export { startConsoleCapture, stopConsoleCapture, getConsoleLogs } from "./consoleCapture";
export { ScreenRecorder } from "./screenRecorder";

// Types
export type {
  Severity,
  CustomFieldDefinition,
  BugReport,
  ReportPayload,
  ReportManifest,
  ManifestFile,
  LogEntry,
  NetworkEvent,
  VideoResult,
  BugseeConfig,
  BugseeContextValue,
  ApiResponse,
} from "./types";
