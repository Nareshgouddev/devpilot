import { Link } from "react-router-dom";
import {
  ExternalLink,
  GitBranch,
  Lock,
  MessagesSquare,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { LanguageDot } from "@/components/repos/language-dot";
import { Progress } from "@/components/ui/progress";
import { RepoStatusBadge } from "@/components/repos/repo-status";
import { compactNumber, indexProgress, timeAgo } from "@/lib/utils";

export function RepoCard({ repo, onIndex, isIndexing }) {
  const ready = repo.indexStatus === "READY";
  const running = repo.indexStatus === "INDEXING";
  const failed = repo.indexStatus === "FAILED";
  const progress = indexProgress(repo);

  return (
    <Card hoverable className="flex flex-col">
      <CardBody className="flex flex-1 flex-col gap-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-sm font-semibold text-ink">{repo.name}</h3>
              {repo.isPrivate && (
                <Lock className="size-3 shrink-0 text-ink-faint" aria-label="Private" />
              )}
            </div>
            <p className="mt-0.5 truncate text-[11px] text-ink-faint">{repo.owner}</p>
          </div>
          <RepoStatusBadge status={repo.indexStatus} />
        </div>

        <p className="line-clamp-2 min-h-8 text-[13px] leading-relaxed text-ink-muted">
          {repo.description || "No description provided."}
        </p>

        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          <LanguageDot language={repo.language} />
          <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
            <GitBranch className="size-3" />
            {repo.defaultBranch}
          </span>
          {ready && repo.chunkCount > 0 && (
            <span className="text-[11px] text-ink-muted">
              {compactNumber(repo.chunkCount)} chunks
            </span>
          )}
          {ready && repo.indexedAt && (
            <span className="text-[11px] text-ink-faint">
              indexed {timeAgo(repo.indexedAt)}
            </span>
          )}
        </div>

        {running && (
          <div className="space-y-1.5">
            <Progress value={progress} />
            <p className="text-[11px] tabular-nums text-ink-faint">
              {repo.filesProcessed} / {repo.filesTotal || "…"} files · {progress}%
            </p>
          </div>
        )}

        {failed && repo.errorMessage && (
          <p className="line-clamp-2 rounded-lg bg-bad/8 px-2.5 py-2 text-[11px] leading-relaxed text-bad ring-1 ring-bad/20">
            {repo.errorMessage}
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-1">
          {ready ? (
            <Button as={Link} to={`/chat/${repo.id}`} size="sm" className="flex-1 justify-center">
              <MessagesSquare className="size-3.5" />
              Chat
            </Button>
          ) : (
            <Button
              size="sm"
              variant={failed ? "secondary" : "primary"}
              className="flex-1 justify-center"
              disabled={running || isIndexing}
              onClick={() => onIndex(repo.id)}
            >
              {running ? (
                <>
                  <RefreshCw className="size-3.5 animate-spin" />
                  Indexing
                </>
              ) : (
                <>
                  <Sparkles className="size-3.5" />
                  {failed ? "Retry index" : "Index"}
                </>
              )}
            </Button>
          )}

          {ready && (
            <Button
              size="sm"
              variant="secondary"
              disabled={isIndexing}
              onClick={() => onIndex(repo.id)}
              title="Re-index this repository"
            >
              <RefreshCw className="size-3.5" />
            </Button>
          )}

          {repo.htmlUrl && (
            <Button
              as="a"
              href={repo.htmlUrl}
              target="_blank"
              rel="noreferrer"
              size="sm"
              variant="ghost"
              title="Open on GitHub"
            >
              <ExternalLink className="size-3.5" />
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
