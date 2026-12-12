import { ApiError, getApiBaseUrl, parseError } from "@/lib/api";

/**
 * Reads the SSE stream from POST /api/chat/sessions/{id}/messages.
 *
 * ChatStreamHandler (backend) emits exactly five event names. Adding one
 * here means adding it there too:
 *   user_message      → the persisted user message (JSON ChatMessage)
 *   token             → one chunk of the reply (a JSON-encoded string)
 *   assistant_message → the saved reply with citations (JSON ChatMessage)
 *   done              → stream finished
 *   error             → {message}; the stream failed after the response was
 *                       committed, so this is the only way the reason reaches
 *                       us. Throwing here surfaces it instead of a bare
 *                       "message failed" when the socket drops.
 *
 * We parse by hand rather than using EventSource because EventSource can
 * only issue GET requests and cannot send a JSON body.
 */
export async function streamChatMessage(sessionId, content, handlers = {}) {
  const res = await fetch(
    `${getApiBaseUrl()}/api/chat/sessions/${sessionId}/messages`,
    {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
      signal: handlers.signal,
    },
  );

  if (!res.ok) throw new ApiError(res.status, await parseError(res));
  if (!res.body) throw new Error("No response body for the SSE stream");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finished = false;
  let streamError = null;

  const finish = () => {
    if (finished) return;
    finished = true;
    handlers.onDone?.();
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE frames are separated by a blank line.
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        if (!frame.trim()) continue;

        let event = "message";
        const dataLines = [];

        for (const line of frame.split("\n")) {
          if (line.startsWith("event:")) event = line.slice(6).trim();
          else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
        }

        const data = dataLines.join("\n");
        if (!data) continue;

        try {
          if (event === "token") handlers.onToken?.(JSON.parse(data));
          else if (event === "user_message") handlers.onUserMessage?.(JSON.parse(data));
          else if (event === "assistant_message") handlers.onAssistantMessage?.(JSON.parse(data));
          else if (event === "done") finish();
          else if (event === "error") {
            streamError = new ApiError(500, JSON.parse(data).message || "The assistant failed to reply");
          }
        } catch {
          // A malformed frame shouldn't kill an otherwise healthy stream.
        }
      }
    }
  } finally {
    reader.releaseLock?.();
  }

  if (streamError) throw streamError;

  finish();
}
