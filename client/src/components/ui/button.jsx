import { cn } from "@/lib/utils";

const VARIANTS = {
  primary:
    "bg-accent text-white hover:bg-accent-hover shadow-[0_1px_0_0_#ffffff20_inset,0_8px_24px_-12px_#7c6aff99] disabled:hover:bg-accent",
  secondary:
    "bg-surface-2 text-ink ring-line hover:bg-surface-3 disabled:hover:bg-surface-2",
  ghost: "text-ink-muted hover:text-ink hover:bg-surface-2",
  danger: "bg-bad/10 text-bad ring-1 ring-bad/25 hover:bg-bad/15",
  outline: "text-ink ring-1 ring-line-strong hover:bg-surface-2",
};

const SIZES = {
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg",
  md: "h-9.5 px-4 text-sm gap-2 rounded-[10px]",
  lg: "h-11 px-5 text-[15px] gap-2 rounded-xl",
  icon: "size-9 rounded-[10px] justify-center",
};

export function Button({
  as: Tag = "button",
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}) {
  return (
    <Tag
      className={cn(
        "inline-flex items-center font-medium whitespace-nowrap select-none",
        "transition-[background-color,color,box-shadow,transform] duration-150",
        "active:scale-[0.985]",
        "disabled:pointer-events-none disabled:opacity-45",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
