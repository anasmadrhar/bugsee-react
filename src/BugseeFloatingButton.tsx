"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useBugsee } from "./BugseeProvider";
import { styles } from "./styles";

function BugIcon() {
  return (
    <svg style={styles.fabIcon} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z" />
    </svg>
  );
}

export function BugseeFloatingButton() {
  const { config, openReportModal } = useBugsee();
  const [hovered, setHovered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const position = config.floatingButtonPosition || {};
  const bottom = position.bottom ?? 24;
  const right = position.right ?? 24;

  if (!mounted) return null;

  return createPortal(
    <button
      type="button"
      style={{
        ...styles.fab,
        bottom,
        right,
        transform: hovered ? "scale(1.08)" : "scale(1)",
        boxShadow: hovered
          ? "0 6px 16px rgba(0, 0, 0, 0.35)"
          : "0 4px 12px rgba(0, 0, 0, 0.3)",
      }}
      onClick={openReportModal}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Report a bug"
      title="Report a bug"
    >
      <BugIcon />
    </button>,
    document.body
  );
}
