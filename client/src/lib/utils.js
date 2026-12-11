import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names, with later Tailwind classes winning. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** "3 minutes ago" / "2 days ago" from an ISO timestamp. */
export function timeAgo(iso) {
  if (!iso) return null;
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return null;

  const seconds = Math.round((Date.now() - ms) / 1000);
  if (seconds < 45) return "just now";

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];

  for (const [unit, secondsPerUnit] of units) {
    if (seconds >= secondsPerUnit) {
      return rtf.format(-Math.floor(seconds / secondsPerUnit), unit);
    }
  }
  return rtf.format(-seconds, "second");
}

/** 1200 → "1.2k" */
export function compactNumber(n) {
  if (n == null) return "0";
  return new Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

/** Percentage of files indexed so far, clamped to 0–100. */
export function indexProgress(repo) {
  if (!repo?.filesTotal) return 0;
  return Math.min(100, Math.round((repo.filesProcessed / repo.filesTotal) * 100));
}
