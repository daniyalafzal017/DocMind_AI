import { Suspense } from 'react';
import { ChatInterface } from '@/components/chat/chat-interface';

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <ChatInterface />
    </Suspense>
  );
}
