"use client";

import React from "react";
import type { BugseeConfig } from "./types";
import { BugseeProvider } from "./BugseeProvider";
import { BugseeFloatingButton } from "./BugseeFloatingButton";
import { BugReportModal } from "./BugReportModal";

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
export function Bugsee({ config, children }: BugseeProps) {
  return (
    <BugseeProvider config={config}>
      {children}
      <BugseeFloatingButton />
      <BugReportModal />
    </BugseeProvider>
  );
}

