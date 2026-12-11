import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

export function NotFoundRoute() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-5 px-5 text-center">
      <p className="font-mono text-5xl font-semibold text-accent">404</p>
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-2 text-sm text-ink-muted">
          That route doesn't exist in DevPilot.
        </p>
      </div>
      <Button as={Link} to="/">
        Back to home
      </Button>
    </div>
  );
}
