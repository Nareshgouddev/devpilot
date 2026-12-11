import { cn } from "@/lib/utils";

export function Avatar({ src, name, className }) {
  const initials = (name ?? "?")
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center overflow-hidden rounded-full",
        "bg-surface-3 text-[11px] font-semibold text-ink-muted ring-line",
        className,
      )}
    >
      {src ? (
        <img src={src} alt={name ?? ""} className="size-full object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}
