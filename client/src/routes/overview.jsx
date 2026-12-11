import { Link } from "react-router-dom";
import {
  Boxes,
  CheckCircle2,
  FolderGit2,
  Loader2,
  MessagesSquare,
  TriangleAlert,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LanguageDot } from "@/components/repos/language-dot";
import { Progress } from "@/components/ui/progress";
import { RepoStatusBadge } from "@/components/repos/repo-status";
import { Skeleton } from "@/components/ui/skeleton";
import { compactNumber, indexProgress, timeAgo } from "@/lib/utils";
import { useCurrentUser } from "@/hooks/use-auth";
import { useRepos } from "@/hooks/use-repos";

function Stat({ icon: Icon, label, value, tone = "text-accent" }) {
  return (
    <Card>
      <CardBody className="flex items-center gap-3.5">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 ring-line">
          <Icon className={`size-4 ${tone}`} />
        </div>
        <div className="min-w-0">
          <p className="text-xl font-semibold tabular-nums tracking-tight text-ink">
            {value}
          </p>
          <p className="truncate text-[12px] text-ink-muted">{label}</p>
        </div>
      </CardBody>
    </Card>
  );
}

export function OverviewRoute() {
  const { data: user } = useCurrentUser();
  const { data: repos, isLoading } = useRepos();

  const list = repos ?? [];
  const ready = list.filter((r) => r.indexStatus === "READY");
  const indexing = list.filter((r) => r.indexStatus === "INDEXING");
  const failed = list.filter((r) => r.indexStatus === "FAILED");
  const chunks = list.reduce((sum, r) => sum + (r.chunkCount ?? 0), 0);

  const recent = [...ready]
    .sort((a, b) => new Date(b.indexedAt ?? 0) - new Date(a.indexedAt ?? 0))
    .slice(0, 5);

  const firstName = user?.displayName?.split(" ")[0] ?? "there";

  return (
    <AppShell title="Overview">
      <div className="mb-7">
        <h2 className="text-xl font-semibold tracking-tight">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {ready.length > 0
            ? `${ready.length} ${ready.length === 1 ? "repository is" : "repositories are"} ready to answer questions.`
            : "Index a repository to start asking questions about it."}
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-21 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={FolderGit2} label="Repositories synced" value={list.length} />
          <Stat icon={CheckCircle2} label="Ready to chat" value={ready.length} tone="text-ok" />
          <Stat icon={Boxes} label="Indexed chunks" value={compactNumber(chunks)} />
          <Stat
            icon={indexing.length ? Loader2 : TriangleAlert}
            label={indexing.length ? "Currently indexing" : "Failed"}
            value={indexing.length || failed.length}
            tone={indexing.length ? "text-accent" : "text-bad"}
          />
        </div>
      )}

      {indexing.length > 0 && (
        <section className="mt-7">
          <h3 className="mb-3 text-[13px] font-medium text-ink-muted">In progress</h3>
          <div className="flex flex-col gap-3">
            {indexing.map((repo) => (
              <Card key={repo.id}>
                <CardBody className="py-4">
                  <div className="mb-2.5 flex items-center justify-between gap-3">
                    <p className="truncate text-[13px] font-medium">{repo.fullName}</p>
                    <span className="shrink-0 text-[11px] tabular-nums text-ink-faint">
                      {repo.filesProcessed} / {repo.filesTotal || "…"} files
                    </span>
                  </div>
                  <Progress value={indexProgress(repo)} />
                </CardBody>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[13px] font-medium text-ink-muted">Ready to chat</h3>
          <Button as={Link} to="/dashboard" variant="ghost" size="sm">
            All repositories
          </Button>
        </div>

        {isLoading ? (
          <Skeleton className="h-40 rounded-2xl" />
        ) : recent.length === 0 ? (
          <Card>
            <EmptyState
              icon={MessagesSquare}
              title="Nothing indexed yet"
              description="Pick a repository and index it — then you can ask it anything."
              action={
                <Button as={Link} to="/dashboard" size="sm">
                  Choose a repository
                </Button>
              }
            />
          </Card>
        ) : (
          <Card className="divide-y divide-line overflow-hidden">
            {recent.map((repo) => (
              <Link
                key={repo.id}
                to={`/chat/${repo.id}`}
                className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">
                    {repo.fullName}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <LanguageDot language={repo.language} />
                    <span className="text-[11px] text-ink-faint">
                      {compactNumber(repo.chunkCount)} chunks
                    </span>
                    {repo.indexedAt && (
                      <span className="text-[11px] text-ink-faint">
                        {timeAgo(repo.indexedAt)}
                      </span>
                    )}
                  </div>
                </div>
                <RepoStatusBadge status={repo.indexStatus} />
              </Link>
            ))}
          </Card>
        )}
      </section>
    </AppShell>
  );
}
