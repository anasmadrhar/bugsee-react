import * as react_jsx_runtime from 'react/jsx-runtime';
import React from 'react';

type Severity = "low" | "medium" | "high" | "critical" | "blocker";
interface CustomFieldDefinition {
    key: string;
    label: string;
    type: "text" | "select" | "number";
    required?: boolean;
    options?: string[];
    defaultValue?: string;
}
interface BugReport {
    summary: string;
    description: string;
    severity: Severity;
    customFields: Record<string, string>;
    labels?: string[];
}
interface ReportPayload extends BugReport {
    manifest: ReportManifest;
    logs: LogEntry[];
    screenshot?: string;
    video?: string;
    videoMimeType?: string;
    videoWidth?: number;
    videoHeight?: number;
    videoFps?: number;
    networkEvents?: {
        events: NetworkEvent[];
        version: 1;
    };
}
interface ReportManifest {
    version: 1;
    files: ManifestFile[];
    attrs: Record<string, unknown>;
    time: {
        start: number;
        end: number;
    };
}
interface ManifestFile {
    name: string;
    type: "log" | "screenshot" | "network" | "video";
    filename: string;
}
interface LogEntry {
    timestamp: number;
    level: "log" | "warn" | "error" | "info" | "debug";
    message: string;
}
interface NetworkEvent {
    timestamp: number;
    id: string;
    type: "before" | "complete";
    url: string;
    size: number;
    method: string;
    status: number;
    custom: {
        headers: Record<string, string>;
        size: number;
    };
    isSupplement: boolean;
}
interface BugseeConfig {
    /** Bugsee app token for authentication */
    appToken: string;
    /** URL of the proxy endpoint (default: "/api/bugsee/report") */
    proxyUrl?: string;
    /** Default severity for new reports */
    defaultSeverity?: Severity;
    /** Custom field definitions for the report form */
    customFields?: CustomFieldDefinition[];
    /** Labels to attach to reports */
    labels?: string[];
    /** Application version string to include in reports */
    appVersion?: string;
    /** Custom attributes to include in the report manifest */
    attributes?: Record<string, unknown>;
    /** Enable screenshot capture on report open (default: true, requires html-to-image) */
    enableScreenshot?: boolean;
    /** Enable background screen recording (default: true, requires html-to-image) */
    enableVideo?: boolean;
    /** Enable network request/response capture (default: true) */
    enableNetworkCapture?: boolean;
    /** Enable console log capture (default: true) */
    enableConsoleCapture?: boolean;
    /** FAB position override */
    floatingButtonPosition?: {
        bottom?: number;
        right?: number;
    };
    /** Callback after successful report submission */
    onReportSubmitted?: (report: BugReport) => void;
    /** Error callback — if not set, errors are thrown */
    onError?: (error: Error) => void;
}
interface VideoResult {
    data: Uint8Array;
    mimeType: string;
    width: number;
    height: number;
    fps: number;
}
interface BugseeContextValue {
    config: BugseeConfig;
    isReportModalOpen: boolean;
    openReportModal: () => Promise<void>;
    closeReportModal: () => void;
    submitReport: (report: ReportPayload) => Promise<void>;
    isSubmitting: boolean;
    screenshot: string | null;
    removeScreenshot: () => void;
    hasVideo: boolean;
    removeVideo: () => void;
}
interface ApiResponse {
    success: boolean;
    report_id?: string;
    error?: string;
}

interface BugseeProps {
    config: BugseeConfig;
    children: React.ReactNode;
}
/**
 * All-in-one wrapper that provides the Bugsee context, renders the floating
 * action button and the bug report modal. Wrap your app (or a subtree) with
 * this component for the quickest setup.
 *
 * @example
 * ```tsx
 * <Bugsee config={{ appToken: "YOUR_TOKEN" }}>
 *   <App />
 * </Bugsee>
 * ```
 */
declare function Bugsee({ config, children }: BugseeProps): react_jsx_runtime.JSX.Element;

declare function startConsoleCapture(): void;
declare function stopConsoleCapture(): void;
declare function getConsoleLogs(from: number, to: number): LogEntry[];

declare function startNetworkCapture(): void;
declare function stopNetworkCapture(): void;
declare function getNetworkEvents(from: number, to: number): {
    events: NetworkEvent[];
    version: 1;
};

declare function useBugsee(): BugseeContextValue;
interface BugseeProviderProps {
    config: BugseeConfig;
    children: React.ReactNode;
}
declare function BugseeProvider({ config, children }: BugseeProviderProps): react_jsx_runtime.JSX.Element;

declare function BugseeFloatingButton(): React.ReactPortal | null;

declare function BugReportModal(): React.ReactPortal | null;

declare class BugseeApiClient {
    private proxyUrl;
    constructor(proxyUrl?: string);
    submitReport(report: ReportPayload): Promise<ApiResponse>;
}

declare class ScreenRecorder {
    private mediaRecorder;
    private stream;
    private chunks;
    private captureInterval;
    private canvas;
    private ctx;
    private isCapturing;
    private running;
    private mimeType;
    start(): Promise<void>;
    stop(): Promise<VideoResult | null>;
    destroy(): void;
    private _startMediaRecorder;
    private _clearIntervals;
}

export { type ApiResponse, type BugReport, BugReportModal, Bugsee, BugseeApiClient, type BugseeConfig, type BugseeContextValue, BugseeFloatingButton, BugseeProvider, type CustomFieldDefinition, type LogEntry, type ManifestFile, type NetworkEvent, type ReportManifest, type ReportPayload, ScreenRecorder, type Severity, type VideoResult, getConsoleLogs, getNetworkEvents, startConsoleCapture, startNetworkCapture, stopConsoleCapture, stopNetworkCapture, useBugsee };
