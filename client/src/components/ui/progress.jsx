import { cn } from "@/lib/utils";

export function Progress({ value = 0, className, tone = "accent" }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-3", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500 ease-out",
          tone === "accent" && "bg-gradient-to-r from-accent to-[#9d8bff]",
          tone === "ok" && "bg-ok",
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
