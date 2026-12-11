import { Navigate, useLocation } from "react-router-dom";

import { useCurrentUser } from "@/hooks/use-auth";
import { FullPageLoader } from "@/components/layout/full-page-loader";

/**
 * Client-side route guard.
 *
 * A Vite SPA has no server middleware, so protection lives here: every
 * private route asks the backend who it is and redirects if the answer
 * is "nobody". `next` lets login send the user back where they meant to go.
 */
export function RequireAuth({ children }) {
  const { data: user, isLoading, isError } = useCurrentUser();
  const location = useLocation();

  if (isLoading) return <FullPageLoader message="Checking your session…" />;

  if (isError || !user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  return children;
}
