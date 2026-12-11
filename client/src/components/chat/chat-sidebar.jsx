import { MessageSquarePlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn, timeAgo } from "@/lib/utils";

export function ChatSidebar({
  sessions,
  activeId,
  onSelect,
  onCreate,
  creating,
  loading,
}) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-surface/30 md:flex">
      <div className="border-b border-line p-3">
        <Button
          variant="secondary"
          size="sm"
          className="w-full justify-center"
          onClick={onCreate}
          disabled={creating}
        >
          {creating ? <Spinner className="size-3.5" /> : <MessageSquarePlus className="size-3.5" />}
          New chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <p className="px-2 py-3 text-xs text-ink-faint">Loading chats…</p>
        ) : sessions.length === 0 ? (
          <p className="px-2 py-3 text-xs leading-relaxed text-ink-faint">
            No conversations yet.
          </p>
        ) : (
          <div className="flex flex-col gap-0.5">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSelect(session.id)}
                className={cn(
                  "rounded-[10px] px-3 py-2 text-left transition-colors",
                  session.id === activeId
                    ? "bg-surface-2 text-ink ring-line"
                    : "text-ink-muted hover:bg-surface-2/60 hover:text-ink",
                )}
              >
                <p className="truncate text-[13px] font-medium">{session.title}</p>
                <p className="mt-0.5 text-[11px] text-ink-faint">
                  {timeAgo(session.createdAt)}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
