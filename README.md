# bugsee-react

React bug reporting library with Bugsee backend integration. Provides a floating action button and modal form for submitting bug reports with custom fields support.

## Installation

```bash
npm install bugsee-react
```

## Quick Start

Wrap your app with the `<Bugsee>` component. This renders both the floating action button (bottom-right) and the report modal automatically.

```tsx
import { Bugsee } from "bugsee-react";

function App() {
  return (
    <Bugsee config={{ appToken: "YOUR_BUGSEE_APP_TOKEN" }}>
      <YourApp />
    </Bugsee>
  );
}
```

## Configuration

```tsx
import { Bugsee } from "bugsee-react";
import type { BugseeConfig } from "bugsee-react";

const config: BugseeConfig = {
  appToken: "YOUR_BUGSEE_APP_TOKEN",
  apiUrl: "https://api.bugsee.com",           // optional, custom API URL
  defaultSeverity: "medium",                   // optional, default severity level
  labels: ["web", "production"],               // optional, labels to attach to reports
  floatingButtonPosition: { bottom: 24, right: 24 }, // optional, FAB position
  customFields: [                              // optional, additional form fields
    {
      key: "environment",
      label: "Environment",
      type: "select",
      required: true,
      options: ["Production", "Staging", "Development"],
    },
    {
      key: "browser",
      label: "Browser",
      type: "text",
    },
    {
      key: "build_number",
      label: "Build Number",
      type: "number",
    },
  ],
  onReportSubmitted: (report) => {
    console.log("Report submitted:", report);
  },
  onError: (error) => {
    console.error("Report failed:", error);
  },
};

function App() {
  return (
    <Bugsee config={config}>
      <YourApp />
    </Bugsee>
  );
}
```

## Advanced Usage

For more control, use the individual components and hook:

```tsx
import {
  BugseeProvider,
  BugseeFloatingButton,
  BugReportModal,
  useBugsee,
} from "bugsee-react";

// Custom trigger button
function MyReportButton() {
  const { openReportModal } = useBugsee();
  return <button onClick={openReportModal}>Report Bug</button>;
}

function App() {
  return (
    <BugseeProvider config={{ appToken: "YOUR_TOKEN" }}>
      <YourApp />
      <MyReportButton />
      <BugReportModal />
    </BugseeProvider>
  );
}
```

## API

### Components

| Component | Description |
|---|---|
| `<Bugsee>` | All-in-one wrapper (provider + FAB + modal) |
| `<BugseeProvider>` | Context provider only |
| `<BugseeFloatingButton>` | Floating action button |
| `<BugReportModal>` | Bug report form modal |

### Hook

`useBugsee()` returns:

| Property | Type | Description |
|---|---|---|
| `config` | `BugseeConfig` | Current configuration |
| `isReportModalOpen` | `boolean` | Modal visibility state |
| `openReportModal` | `() => void` | Open the report modal |
| `closeReportModal` | `() => void` | Close the report modal |
| `submitReport` | `(report) => Promise<void>` | Submit a report programmatically |
| `isSubmitting` | `boolean` | Whether a report is being submitted |

### Types

```ts
type Severity = "low" | "medium" | "high" | "critical" | "blocker";

interface CustomFieldDefinition {
  key: string;
  label: string;
  type: "text" | "select" | "number";
  required?: boolean;
  options?: string[];        // for "select" type
  defaultValue?: string;
}

interface BugReport {
  summary: string;
  description: string;
  severity: Severity;
  customFields: Record<string, string>;
  labels?: string[];
}
```
