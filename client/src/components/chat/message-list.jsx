import { useEffect, useRef } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Citations } from "@/components/chat/citations";
import { Logo } from "@/components/logo";
import { Markdown } from "@/components/chat/markdown";
import { cn } from "@/lib/utils";

function Row({ role, children }) {
  const isUser = role === "USER";
  return (
    <div className={cn("flex gap-3.5", isUser && "flex-row-reverse")}>
      {isUser ? (
        <Avatar name="You" className="mt-0.5 size-7" />
      ) : (
        <Logo className="mt-0.5 size-7 rounded-lg" />
      )}
      <div
        className={cn(
          "min-w-0 max-w-[min(42rem,85%)] rounded-2xl px-4 py-3 text-[14px]",
          isUser
            ? "bg-accent text-white"
            : "bg-surface text-ink ring-line",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function MessageList({ messages, streamText, streaming }) {
  const endRef = useRef(null);

  // Keep the newest content in view as tokens arrive.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streamText]);

  return (
    <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
      {messages.map((message) => (
        <Row key={message.id} role={message.role}>
          {message.role === "USER" ? (
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <>
              <Markdown>{message.content}</Markdown>
              <Citations citations={message.citations} />
            </>
          )}
        </Row>
      ))}

      {streaming && (
        <Row role="ASSISTANT">
          {streamText ? (
            <div className="stream-caret">
              <Markdown>{streamText}</Markdown>
            </div>
          ) : (
            <span className="flex items-center gap-1.5 py-0.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-1.5 animate-bounce rounded-full bg-ink-faint"
                  style={{ animationDelay: `${i * 140}ms` }}
                />
              ))}
            </span>
          )}
        </Row>
      )}

      <div ref={endRef} />
    </div>
  );
}
