import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";

import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { streamChatMessage } from "@/lib/stream-chat";
import { useToast } from "@/components/ui/toast-context";

export function useChatSessions(repositoryId, enabled = true) {
  return useQuery({
    queryKey: queryKeys.chat.sessions(repositoryId),
    queryFn: () => api.listSessions(repositoryId),
    enabled: Boolean(repositoryId) && enabled,
  });
}

export function useChatMessages(sessionId) {
  return useQuery({
    queryKey: queryKeys.chat.messages(sessionId ?? ""),
    queryFn: () => api.getMessages(sessionId),
    enabled: Boolean(sessionId),
  });
}

export function useCreateChatSession(repositoryId) {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (title) => api.createSession(repositoryId, title),
    onSuccess: (session) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.chat.sessions(repositoryId),
      });
      queryClient.setQueryData(queryKeys.chat.messages(session.id), []);
    },
    onError: (error) =>
      toast.show({
        title: "Could not start a new chat",
        description: error.message,
        variant: "error",
      }),
  });
}

/**
 * Sends a message and consumes the SSE reply.
 *
 * The user's message is shown optimistically so the UI never feels like it
 * swallowed the input; the real record replaces it when `user_message`
 * arrives, and it is rolled back if the request fails.
 */
export function useStreamChat(sessionId) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const abortRef = useRef(null);

  const send = useCallback(
    async (rawContent) => {
      const content = rawContent.trim();
      if (!sessionId || !content || streaming) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const tempId = `temp-${Date.now()}`;
      const key = queryKeys.chat.messages(sessionId);

      queryClient.setQueryData(key, (prev) => [
        ...(prev ?? []),
        {
          id: tempId,
          role: "USER",
          content,
          citations: [],
          createdAt: new Date().toISOString(),
        },
      ]);

      setStreaming(true);
      setStreamText("");

      try {
        await streamChatMessage(sessionId, content, {
          signal: controller.signal,
          onUserMessage: (message) =>
            queryClient.setQueryData(key, (prev) => [
              ...(prev ?? []).filter((m) => m.id !== tempId),
              message,
            ]),
          onToken: (token) => setStreamText((prev) => prev + token),
          onAssistantMessage: (message) => {
            queryClient.setQueryData(key, (prev) => [...(prev ?? []), message]);
            setStreamText("");
          },
        });
      } catch (err) {
        if (err?.name === "AbortError") return;
        queryClient.setQueryData(key, (prev) =>
          (prev ?? []).filter((m) => m.id !== tempId),
        );
        setStreamText("");
        toast.show({
          title: "Message failed",
          description: err?.message ?? "Unknown error",
          variant: "error",
        });
      } finally {
        setStreaming(false);
      }
    },
    [sessionId, streaming, queryClient, toast],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
    setStreamText("");
  }, []);

  return { send, stop, streaming, streamText };
}
