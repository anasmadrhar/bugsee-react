import type { LogEntry } from "./types";

const LOG_LEVELS = ["log", "warn", "error", "info", "debug"] as const;
type LogLevel = (typeof LOG_LEVELS)[number];

const _logs: LogEntry[] = [];
let _active = false;
const _originals: Partial<Record<LogLevel, (...args: unknown[]) => void>> = {};

function formatArgs(args: unknown[]): string {
  return args
    .map((a) => {
      if (typeof a === "string") return a;
      try {
        return JSON.stringify(a);
      } catch {
        return String(a);
      }
    })
    .join(" ");
}

export function startConsoleCapture(): void {
  if (typeof console === "undefined" || _active) return;
  _active = true;

  for (const level of LOG_LEVELS) {
    const original = console[level];
    if (typeof original !== "function") continue;

    _originals[level] = original.bind(console);

    console[level] = (...args: unknown[]) => {
      if (_active) {
        _logs.push({
          timestamp: Date.now(),
          level,
          message: formatArgs(args),
        });
      }
      original.apply(console, args);
    };
  }
}

export function stopConsoleCapture(): void {
  _active = false;
  for (const level of LOG_LEVELS) {
    const orig = _originals[level];
    if (orig) {
      console[level] = orig as typeof console.log;
      delete _originals[level];
    }
  }
}

export function getConsoleLogs(from: number, to: number): LogEntry[] {
  return _logs.filter((e) => e.timestamp >= from && e.timestamp <= to);
}

export function getSessionStartTime(): number {
  return _logs.length > 0 ? _logs[0].timestamp : Date.now();
}
