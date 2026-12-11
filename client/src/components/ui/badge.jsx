import { cn } from "@/lib/utils";

const TONES = {
  neutral: "bg-surface-3 text-ink-muted ring-1 ring-line",
  accent: "bg-accent-soft text-[#b3a6ff] ring-1 ring-accent/30",
  ok: "bg-ok/10 text-ok ring-1 ring-ok/25",
  warn: "bg-warn/10 text-warn ring-1 ring-warn/25",
  bad: "bg-bad/10 text-bad ring-1 ring-bad/25",
};

export function Badge({ tone = "neutral", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5",
        "text-[11px] font-medium tracking-wide",
        TONES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
