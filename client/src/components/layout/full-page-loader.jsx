import { Spinner } from "@/components/ui/spinner";

export function FullPageLoader({ message = "Loading…" }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3">
      <Spinner className="size-5 text-accent" />
      <p className="text-sm text-ink-muted">{message}</p>
    </div>
  );
}
