import { cn } from "@/lib/utils";

export function Card({ className, hoverable = false, ...props }) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-surface ring-line",
        hoverable &&
          "transition-[background-color,box-shadow] duration-200 hover:bg-surface-2 hover:shadow-[0_0_0_1px_#2d2d3d]",
        className,
      )}
      {...props}
    />
  );
}

export function CardBody({ className, ...props }) {
  return <div className={cn("p-5", className)} {...props} />;
}
