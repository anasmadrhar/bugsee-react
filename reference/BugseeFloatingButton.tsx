"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useBugsee } from "./BugseeProvider";

const BUTTON_SIZE = 56;
const MARGIN = 16;
// Minimum pointer movement (px) before treating interaction as a drag vs. a click
const DRAG_THRESHOLD = 6;

function BugIcon() {
  return (
    <svg
      style={{ width: 24, height: 24, fill: "#FFFFFF", pointerEvents: "none" }}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z" />
    </svg>
  );
}

function isDevEnvironment(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (
    host === "localhost" ||
    host === "pwa.wefaaq.net" ||
    host.endsWith(".pwa.wefaaq.net")
  );
}

export function BugseeFloatingButton() {
  const { openReportModal } = useBugsee();
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // Refs to avoid stale closures in pointer handlers
  const posRef = useRef({ x: 0, y: 0 });
  const dragState = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  useEffect(() => {
    setMounted(true);
    if (!isDevEnvironment()) return;
    setShow(true);
    const initial = {
      x: window.innerWidth - BUTTON_SIZE - MARGIN,
      y: window.innerHeight - BUTTON_SIZE - MARGIN,
    };
    posRef.current = initial;
    setPos(initial);
  }, []);

  const clampToViewport = (x: number, y: number) => ({
    x: Math.max(0, Math.min(window.innerWidth - BUTTON_SIZE, x)),
    y: Math.max(0, Math.min(window.innerHeight - BUTTON_SIZE, y)),
  });

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      moved: false,
    };
    setIsDragging(true);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragState.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD)) {
      d.moved = true;
    }
    if (d.moved) {
      const clamped = clampToViewport(d.originX + dx, d.originY + dy);
      posRef.current = clamped;
      setPos(clamped);
    }
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragState.current;
    d.active = false;
    setIsDragging(false);
    if (!d.moved) {
      openReportModal();
    }
  }, [openReportModal]);

  const onPointerCancel = useCallback(() => {
    dragState.current.active = false;
    setIsDragging(false);
  }, []);

  if (!mounted || !show) return null;

  return createPortal(
    <button
      type="button"
      aria-label="Report a bug"
      title="Report a bug"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        borderRadius: BUTTON_SIZE / 2,
        backgroundColor: "#4A90D9",
        border: "none",
        cursor: isDragging ? "grabbing" : "grab",
        boxShadow: isDragging
          ? "0 8px 24px rgba(0,0,0,0.45)"
          : "0 4px 12px rgba(0,0,0,0.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        // Disable transitions during drag so the button tracks the pointer instantly
        transition: isDragging ? "none" : "box-shadow 0.15s",
        touchAction: "none",   // prevent scroll hijack on touch devices
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
    >
      <BugIcon />
    </button>,
    document.body,
  );
}
