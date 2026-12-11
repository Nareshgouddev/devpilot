import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { FullPageLoader } from "@/components/layout/full-page-loader";
import { queryKeys } from "@/lib/query-keys";
import { useCurrentUser } from "@/hooks/use-auth";

/**
 * Where the backend drops the browser after a successful GitHub login
 * (app.frontend-url + /auth/callback).
 *
 * The session cookie is already set by now; we just confirm who we are and
 * move on. The cached "null" from before sign-in has to be cleared first,
 * or useCurrentUser would answer from a stale cache.
 */
export function AuthCallbackRoute() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.removeQueries({ queryKey: queryKeys.auth.all });
  }, [queryClient]);

  const { data: user, isLoading, isFetched } = useCurrentUser();

  useEffect(() => {
    if (isLoading || !isFetched) return;
    navigate(user ? "/dashboard" : "/login?error=session", { replace: true });
  }, [user, isLoading, isFetched, navigate]);

  return <FullPageLoader message="Finishing sign-in…" />;
}
