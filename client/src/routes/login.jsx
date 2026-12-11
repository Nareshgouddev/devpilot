import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, TriangleAlert } from "lucide-react";

import { GithubIcon } from "@/components/icons/github";

import { Button } from "@/components/ui/button";
import { FullPageLoader } from "@/components/layout/full-page-loader";
import { Wordmark } from "@/components/logo";
import { getGitHubLoginUrl } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-auth";

export function LoginRoute() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data: user, isLoading } = useCurrentUser();

  const next = params.get("next") || "/dashboard";
  const error = params.get("error");

  // Already signed in? Don't make them click again.
  useEffect(() => {
    if (!isLoading && user) navigate(next, { replace: true });
  }, [user, isLoading, next, navigate]);

  if (isLoading) return <FullPageLoader message="Checking your session…" />;

  /*
   * A full page navigation, not fetch(): the OAuth handshake has to happen in
   * the browser's top-level context so GitHub can redirect back and the
   * backend can set its session cookie.
   */
  const signIn = () => {
    window.location.href = getGitHubLoginUrl();
  };

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-5">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_30%,transparent_100%)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/4 size-[28rem] -translate-x-1/2 rounded-full opacity-20 blur-[110px]"
        style={{ background: "radial-gradient(circle,#7c6aff,transparent 70%)" }}
      />

      <Link
        to="/"
        className="absolute left-5 top-5 inline-flex items-center gap-1.5 text-[13px] text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Back
      </Link>

      <div className="animate-in-up relative w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <Wordmark />
          <h1 className="mt-7 text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Sign in with GitHub to sync your repositories and start asking
            questions about them.
          </p>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-bad/8 p-3 ring-1 ring-bad/20">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-bad" />
            <p className="text-[13px] leading-relaxed text-bad">
              {error === "oauth_failed"
                ? "GitHub sign-in did not complete. Please try again."
                : "Your session could not be established. Please try again."}
            </p>
          </div>
        )}

        <Button size="lg" className="mt-7 w-full justify-center" onClick={signIn}>
          <GithubIcon className="size-4" />
          Continue with GitHub
        </Button>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-ink-faint">
          DevPilot requests read access to your repositories so it can index
          them. Your access token is encrypted before it is stored.
        </p>
      </div>
    </div>
  );
}
