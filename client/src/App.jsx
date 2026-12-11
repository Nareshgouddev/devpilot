import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthCallbackRoute } from "@/routes/auth-callback";
import { FullPageLoader } from "@/components/layout/full-page-loader";
import { LandingRoute } from "@/routes/landing";
import { LoginRoute } from "@/routes/login";
import { NotFoundRoute } from "@/routes/not-found";
import { QueryProvider } from "@/providers/query-provider";
import { RequireAuth } from "@/providers/require-auth";
import { ToastProvider } from "@/components/ui/toast";

/*
 * Signed-in routes load on demand. Chat in particular drags in the markdown
 * renderer and syntax highlighter, which nobody needs on the landing page.
 */
const ChatRoute = lazy(() =>
  import("@/routes/chat").then((m) => ({ default: m.ChatRoute })),
);
const DashboardRoute = lazy(() =>
  import("@/routes/dashboard").then((m) => ({ default: m.DashboardRoute })),
);
const OverviewRoute = lazy(() =>
  import("@/routes/overview").then((m) => ({ default: m.OverviewRoute })),
);
const SettingsRoute = lazy(() =>
  import("@/routes/settings").then((m) => ({ default: m.SettingsRoute })),
);

export default function App() {
  return (
    <BrowserRouter>
      <QueryProvider>
        <ToastProvider>
          <Suspense fallback={<FullPageLoader />}>
            <Routes>
              {/* Public */}
              <Route path="/" element={<LandingRoute />} />
              <Route path="/login" element={<LoginRoute />} />
              <Route path="/auth/callback" element={<AuthCallbackRoute />} />

              {/* Private — guarded client-side; there is no SPA middleware */}
              <Route
                path="/dashboard"
                element={
                  <RequireAuth>
                    <DashboardRoute />
                  </RequireAuth>
                }
              />
              <Route
                path="/dashboard/overview"
                element={
                  <RequireAuth>
                    <OverviewRoute />
                  </RequireAuth>
                }
              />
              <Route
                path="/dashboard/settings"
                element={
                  <RequireAuth>
                    <SettingsRoute />
                  </RequireAuth>
                }
              />
              <Route
                path="/chat/:repoId"
                element={
                  <RequireAuth>
                    <ChatRoute />
                  </RequireAuth>
                }
              />

              <Route
                path="/chat"
                element={<Navigate to="/dashboard" replace />}
              />
              <Route path="*" element={<NotFoundRoute />} />
            </Routes>
          </Suspense>
        </ToastProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}
