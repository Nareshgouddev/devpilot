import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MessageSquarePlus,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { Composer } from "@/components/chat/composer";
import { EmptyState } from "@/components/ui/empty-state";
import { Logo } from "@/components/logo";
import { MessageList } from "@/components/chat/message-list";
import { Progress } from "@/components/ui/progress";
import { RepoStatusBadge } from "@/components/repos/repo-status";
import { Skeleton } from "@/components/ui/skeleton";
import { indexProgress } from "@/lib/utils";
import {
  useChatMessages,
  useChatSessions,
  useCreateChatSession,
  useStreamChat,
} from "@/hooks/use-chat";
import { useIndexStatus, useRepository, useStartIndexing } from "@/hooks/use-repos";

const SUGGESTIONS = [
  "What does this project do, and how is it structured?",
  "Where does authentication happen?",
  "How do I run this locally?",
  "What are the main entry points?",
];

/** Shown until the repository finishes indexing. */
function NotReady({ repo, status, onIndex, indexing }) {
  const state = status ?? repo?.indexStatus;
  const running = state === "INDEXING";
  const failed = state === "FAILED";
  const progress = indexProgress(repo);

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        {running ? (
          <>
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-accent-soft ring-1 ring-accent/20">
              <Sparkles className="size-5 animate-pulse text-accent" />
            </div>
            <h2 className="mt-4 text-[15px] font-semibold">Indexing this repository</h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Reading, chunking and embedding the source. You can leave this page —
              it keeps running.
            </p>
            <div className="mt-5 space-y-2">
              <Progress value={progress} />
              <p className="text-[12px] tabular-nums text-ink-faint">
                {repo?.filesProcessed ?? 0} / {repo?.filesTotal || "…"} files · {progress}%
              </p>
            </div>
          </>
        ) : (
          <EmptyState
            icon={failed ? TriangleAlert : Sparkles}
            title={failed ? "Indexing failed" : "This repository isn't indexed yet"}
            description={
              failed
                ? repo?.errorMessage || "Something went wrong while indexing."
                : "Index it first — chat needs embedded code to search through."
            }
            action={
              <Button size="sm" onClick={onIndex} disabled={indexing}>
                <Sparkles className="size-3.5" />
                {failed ? "Retry indexing" : "Start indexing"}
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}

export function ChatRoute() {
  const { repoId } = useParams();

  const repoQuery = useRepository(repoId);
  const repo = repoQuery.data;

  const pending =
    repo?.indexStatus === "INDEXING" || repo?.indexStatus === "PENDING";
  const statusQuery = useIndexStatus(repoId, pending);
  const status = statusQuery.data?.indexStatus ?? repo?.indexStatus;
  const ready = status === "READY";

  const startIndex = useStartIndexing();

  const sessionsQuery = useChatSessions(repoId, ready);
  const createSession = useCreateChatSession(repoId);
  const [selectedId, setSelectedId] = useState(null);

  const sessions = sessionsQuery.data ?? [];
  const sessionId = selectedId ?? sessions[0]?.id ?? null;

  const messagesQuery = useChatMessages(sessionId);
  const { send, stop, streaming, streamText } = useStreamChat(sessionId);

  // Create the first session automatically, exactly once.
  const bootstrapped = useRef(false);
  useEffect(() => {
    if (!ready || !sessionsQuery.isSuccess || bootstrapped.current) return;
    if (sessions.length > 0) return;
    bootstrapped.current = true;
    createSession.mutate(undefined, {
      onSuccess: (session) => setSelectedId(session.id),
    });
  }, [ready, sessionsQuery.isSuccess, sessions.length, createSession]);

  const messages = messagesQuery.data ?? [];
  const showSuggestions = ready && !streaming && messages.length === 0;

  return (
    <div className="flex h-svh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur-xl">
        <Button as={Link} to="/dashboard" variant="ghost" size="icon" title="Back">
          <ArrowLeft className="size-4" />
        </Button>
        <Logo className="size-7 rounded-lg" />
        <div className="min-w-0 flex-1">
          {repoQuery.isLoading ? (
            <Skeleton className="h-4 w-44" />
          ) : (
            <>
              <p className="truncate text-[13px] font-medium text-ink">
                {repo?.fullName ?? "Repository"}
              </p>
              <p className="truncate text-[11px] text-ink-faint">
                {repo?.chunkCount ? `${repo.chunkCount} chunks indexed` : "DevPilot chat"}
              </p>
            </>
          )}
        </div>
        {status && <RepoStatusBadge status={status} />}
        {ready && (
          <Button
            variant="secondary"
            size="sm"
            className="hidden md:inline-flex"
            disabled={createSession.isPending}
            onClick={() =>
              createSession.mutate(undefined, {
                onSuccess: (session) => setSelectedId(session.id),
              })
            }
          >
            <MessageSquarePlus className="size-3.5" />
            New
          </Button>
        )}
      </header>

      {repoQuery.isError ? (
        <EmptyState
          className="flex-1"
          icon={TriangleAlert}
          title="Repository not found"
          description={repoQuery.error?.message}
          action={
            <Button as={Link} to="/dashboard" size="sm">
              Back to repositories
            </Button>
          }
        />
      ) : !ready ? (
        <NotReady
          repo={repo}
          status={status}
          indexing={startIndex.isPending}
          onIndex={() => startIndex.mutate(repoId)}
        />
      ) : (
        <div className="flex min-h-0 flex-1">
          <ChatSidebar
            sessions={sessions}
            activeId={sessionId}
            loading={sessionsQuery.isLoading}
            creating={createSession.isPending}
            onSelect={setSelectedId}
            onCreate={() =>
              createSession.mutate(undefined, {
                onSuccess: (session) => setSelectedId(session.id),
              })
            }
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto">
              {messagesQuery.isLoading ? (
                <div className="space-y-5 p-6">
                  <Skeleton className="h-16 w-2/3" />
                  <Skeleton className="ml-auto h-10 w-1/2" />
                </div>
              ) : showSuggestions ? (
                <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center px-6 text-center">
                  <Logo className="size-11 rounded-xl" />
                  <h2 className="mt-5 text-lg font-semibold tracking-tight">
                    Ask anything about {repo?.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    Answers are drawn only from the indexed source, and every reply
                    lists the files it used.
                  </p>
                  <div className="mt-7 grid w-full gap-2">
                    {SUGGESTIONS.map((text) => (
                      <button
                        key={text}
                        onClick={() => send(text)}
                        className="rounded-xl bg-surface px-4 py-3 text-left text-[13px] text-ink-muted ring-line transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <MessageList
                  messages={messages}
                  streamText={streamText}
                  streaming={streaming}
                />
              )}
            </div>

            <Composer
              onSend={send}
              onStop={stop}
              streaming={streaming}
              disabled={!sessionId}
            />
          </div>
        </div>
      )}
    </div>
  );
}
