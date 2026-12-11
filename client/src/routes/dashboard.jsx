import { useMemo, useState } from "react";
import { FolderGit2, RefreshCw, Search, TriangleAlert } from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RepoCard } from "@/components/repos/repo-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useRepos, useStartIndexing, useSyncRepos } from "@/hooks/use-repos";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "READY", label: "Ready" },
  { key: "INDEXING", label: "Indexing" },
  { key: "PENDING", label: "Not indexed" },
  { key: "FAILED", label: "Failed" },
];

export function DashboardRoute() {
  const { data: repos, isLoading, isError, error } = useRepos();
  const sync = useSyncRepos();
  const startIndex = useStartIndexing();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const visible = useMemo(() => {
    const list = repos ?? [];
    const q = query.trim().toLowerCase();
    return list.filter((repo) => {
      const matchesFilter = filter === "all" || repo.indexStatus === filter;
      const matchesQuery =
        !q ||
        repo.fullName.toLowerCase().includes(q) ||
        (repo.description ?? "").toLowerCase().includes(q) ||
        (repo.language ?? "").toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [repos, query, filter]);

  const counts = useMemo(() => {
    const list = repos ?? [];
    return {
      all: list.length,
      READY: list.filter((r) => r.indexStatus === "READY").length,
      INDEXING: list.filter((r) => r.indexStatus === "INDEXING").length,
      PENDING: list.filter((r) => r.indexStatus === "PENDING").length,
      FAILED: list.filter((r) => r.indexStatus === "FAILED").length,
    };
  }, [repos]);

  return (
    <AppShell
      title="Repositories"
      actions={
        <Button
          size="sm"
          variant="secondary"
          onClick={() => sync.mutate()}
          disabled={sync.isPending}
        >
          {sync.isPending ? (
            <Spinner className="size-3.5" />
          ) : (
            <RefreshCw className="size-3.5" />
          )}
          Sync
        </Button>
      }
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search repositories…"
            className="h-9.5 w-full rounded-[10px] bg-surface pl-9 pr-3 text-[13px] text-ink outline-none ring-line placeholder:text-ink-faint focus:shadow-[0_0_0_1px_#7c6aff66]"
          />
        </div>

        <div className="flex gap-1 overflow-x-auto">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={cn(
                "shrink-0 rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition-colors",
                filter === key
                  ? "bg-surface-2 text-ink ring-line"
                  : "text-ink-muted hover:bg-surface-2/60 hover:text-ink",
              )}
            >
              {label}
              <span className="ml-1.5 tabular-nums text-ink-faint">{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load repositories"
          description={error?.message ?? "Is the backend running on port 8080?"}
          action={
            <Button size="sm" variant="secondary" onClick={() => sync.mutate()}>
              Try again
            </Button>
          }
        />
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title={repos?.length ? "No matches" : "No repositories yet"}
          description={
            repos?.length
              ? "Try a different search term or filter."
              : "Sync with GitHub to pull in the repositories you can access."
          }
          action={
            !repos?.length && (
              <Button size="sm" onClick={() => sync.mutate()} disabled={sync.isPending}>
                <RefreshCw className="size-3.5" />
                Sync with GitHub
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((repo) => (
            <RepoCard
              key={repo.id}
              repo={repo}
              isIndexing={startIndex.isPending}
              onIndex={(id) => startIndex.mutate(id)}
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}
