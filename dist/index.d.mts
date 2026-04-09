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
interface BugseeConfig {
    appToken: string;
    apiUrl?: string;
    defaultSeverity?: Severity;
    customFields?: CustomFieldDefinition[];
    labels?: string[];
    onReportSubmitted?: (report: BugReport) => void;
    onError?: (error: Error) => void;
    floatingButtonPosition?: {
        bottom?: number;
        right?: number;
    };
}
interface BugseeContextValue {
    config: BugseeConfig;
    isReportModalOpen: boolean;
    openReportModal: () => void;
    closeReportModal: () => void;
    submitReport: (report: BugReport) => Promise<void>;
    isSubmitting: boolean;
}
interface ApiReportPayload {
    summary: string;
    description: string;
    severity: number;
    custom_fields: Record<string, string>;
    labels: string[];
    platform: string;
    sdk_version: string;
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

declare function useBugsee(): BugseeContextValue;
interface BugseeProviderProps {
    config: BugseeConfig;
    children: React.ReactNode;
}
declare function BugseeProvider({ config, children }: BugseeProviderProps): react_jsx_runtime.JSX.Element;

declare function BugseeFloatingButton(): react_jsx_runtime.JSX.Element;

declare function BugReportModal(): react_jsx_runtime.JSX.Element | null;

declare class BugseeApiClient {
    private appToken;
    private apiUrl;
    constructor(appToken: string, apiUrl?: string);
    submitReport(report: BugReport): Promise<ApiResponse>;
}

export { type ApiReportPayload, type ApiResponse, type BugReport, BugReportModal, Bugsee, BugseeApiClient, type BugseeConfig, type BugseeContextValue, BugseeFloatingButton, BugseeProvider, type CustomFieldDefinition, type Severity, useBugsee };
