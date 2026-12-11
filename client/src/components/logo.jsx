import { cn } from "@/lib/utils";

/** The DevPilot mark: a stylised compass needle in a rounded square. */
export function Logo({ className }) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-[9px]",
        "bg-gradient-to-br from-accent to-[#5b47d6]",
        "shadow-[0_0_0_1px_#ffffff1a_inset,0_6px_18px_-8px_#7c6aff]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-4.5" fill="none" aria-hidden="true">
        <path
          d="M12 3.2 15.1 12 12 20.8 8.9 12 12 3.2Z"
          fill="white"
          fillOpacity="0.95"
        />
        <path d="M12 3.2 15.1 12H8.9L12 3.2Z" fill="white" />
      </svg>
    </span>
  );
}

export function Wordmark({ className }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Logo />
      <span className="text-[15px] font-semibold tracking-tight text-ink">
        DevPilot
      </span>
    </span>
  );
}
