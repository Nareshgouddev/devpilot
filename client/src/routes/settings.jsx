import { ExternalLink, LogOut, Server } from "lucide-react";

import { GithubIcon } from "@/components/icons/github";

import { AppShell } from "@/components/layout/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { getApiBaseUrl } from "@/lib/api";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { useRepos } from "@/hooks/use-repos";

function Row({ label, value, mono = false }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5">
      <span className="text-[13px] text-ink-muted">{label}</span>
      <span
        className={`truncate text-[13px] text-ink ${mono ? "font-mono text-[12px]" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

export function SettingsRoute() {
  const { data: user, isLoading } = useCurrentUser();
  const { data: repos } = useRepos();
  const logout = useLogout();

  return (
    <AppShell title="Settings">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <section>
          <h2 className="mb-3 text-[13px] font-medium text-ink-muted">Account</h2>
          <Card>
            {isLoading ? (
              <CardBody>
                <Skeleton className="h-12" />
              </CardBody>
            ) : (
              <>
                <CardBody className="flex items-center gap-4">
                  <Avatar
                    src={user?.avatarUrl}
                    name={user?.displayName}
                    className="size-12"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-ink">
                      {user?.displayName}
                    </p>
                    <p className="truncate text-[13px] text-ink-muted">
                      @{user?.githubUsername}
                    </p>
                  </div>
                  {user?.githubUsername && (
                    <Button
                      as="a"
                      href={`https://github.com/${user.githubUsername}`}
                      target="_blank"
                      rel="noreferrer"
                      variant="secondary"
                      size="sm"
                    >
                      <GithubIcon className="size-3.5" />
                      Profile
                      <ExternalLink className="size-3" />
                    </Button>
                  )}
                </CardBody>
                <div className="divide-y divide-line border-t border-line">
                  <Row label="GitHub ID" value={user?.githubId ?? "—"} mono />
                  <Row label="Repositories synced" value={repos?.length ?? 0} />
                </div>
              </>
            )}
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-[13px] font-medium text-ink-muted">Connection</h2>
          <Card>
            <CardBody className="flex items-start gap-3.5">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 ring-line">
                <Server className="size-4 text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink">Backend API</p>
                <p className="mt-0.5 break-all font-mono text-[12px] text-ink-muted">
                  {getApiBaseUrl()}
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-ink-faint">
                  Set <code className="font-mono">VITE_API_URL</code> in{" "}
                  <code className="font-mono">.env.local</code> to point at a different
                  backend, then restart the dev server.
                </p>
              </div>
            </CardBody>
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-[13px] font-medium text-ink-muted">Session</h2>
          <Card>
            <CardBody className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-ink">Sign out</p>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  Ends your session on this device.
                </p>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
              >
                {logout.isPending ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <LogOut className="size-3.5" />
                )}
                Sign out
              </Button>
            </CardBody>
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
