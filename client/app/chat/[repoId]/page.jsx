"use client";

import { use } from "react";
import { ChatView } from "@/components/chat/chat-view";
import { RequireAuth } from "@/components/providers/require-auth";
export default function ChatPage({ params }) {
  const { repoId } = use(params);
  return (
    <RequireAuth>
      <ChatView repoId={repoId} />
    </RequireAuth>
  );
}
