'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Check,
  Copy,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn, formatRelativeTime } from '@/lib/utils';
import { API_BASE_URL, apiClient } from '@/services/api';
import {
  ChatMode,
  ConversationRecord,
  DocumentRecord,
  MessageRecord,
} from '@/types';

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-accent-blue text-white shadow-sm">
        <Sparkles className="h-4 w-4 animate-pulse" />
      </div>
      <div className="space-y-1">
        <div className="flex items-center gap-1.5">
          <span className="bg-gradient-to-r from-primary via-accent to-accent-blue bg-clip-text text-sm font-semibold text-transparent">
            DocMind is thinking
          </span>
          <span className="flex items-center gap-1 pl-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-thinking-dot-1" />
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-thinking-dot-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-accent-blue animate-thinking-dot-3" />
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Analyzing your knowledge base and crafting a clear response
        </p>
      </div>
    </div>
  );
}

export function ChatInterface() {
  const searchParams = useSearchParams();
  const initialConversationId = searchParams.get('conversationId');
  const initialDocumentId = searchParams.get('documentId');

  const queryClient = useQueryClient();
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    initialConversationId
  );
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(
    initialDocumentId ? [initialDocumentId] : []
  );
  const [chatMode, setChatMode] = useState<ChatMode>('documents_only');
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [optimisticUserMsg, setOptimisticUserMsg] = useState<string | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean;
        data: ConversationRecord[];
      }>('/chat/conversations');
      return res.data;
    },
  });

  const { data: indexedDocs = [] } = useQuery({
    queryKey: ['documents', 'indexed'],
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean;
        data: DocumentRecord[];
      }>('/documents?status=INDEXED&limit=100');
      return res.data;
    },
  });

  const { data: activeConversation, isLoading: loadingMessages } = useQuery({
    queryKey: ['conversation', activeConversationId],
    enabled: Boolean(activeConversationId),
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean;
        data: { conversation: ConversationRecord };
      }>(`/chat/conversations/${activeConversationId}`);
      return res.data.conversation;
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages, streamingText, optimisticUserMsg]);

  const deleteConvMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/chat/conversations/${id}`),
    onSuccess: (_, deletedId) => {
      if (activeConversationId === deletedId) {
        setActiveConversationId(null);
      }
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      toast.success('Conversation deleted');
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: ({
      conversationId,
      messageId,
      feedback,
    }: {
      conversationId: string;
      messageId: string;
      feedback: 'up' | 'down' | null;
    }) =>
      apiClient.patch(
        `/chat/conversations/${conversationId}/messages/${messageId}/feedback`,
        { feedback }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['conversation', activeConversationId],
      });
    },
  });

  const toggleDocument = (docId: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId)
        ? prev.filter((id) => id !== docId)
        : [...prev, docId]
    );
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const sendPrompt = async (promptText: string, skipUserSave = false) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    let targetConvId = activeConversationId;
    let committedInCache = false;

    try {
      if (!targetConvId) {
        const created = await apiClient.post<{
          success: boolean;
          data: { conversation: ConversationRecord };
        }>('/chat/conversations', {
          selectedDocumentIds: selectedDocIds,
        });
        targetConvId = created.data.conversation.id;
        queryClient.setQueryData(['conversation', targetConvId], {
          ...created.data.conversation,
          messages: [],
        });
        setActiveConversationId(targetConvId);
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      }

      if (!skipUserSave) {
        setInput('');
        setOptimisticUserMsg(trimmed);
      }

      setIsStreaming(true);
      setStreamingText('');

      const controller = new AbortController();
      abortRef.current = controller;

      const response = await fetch(
        `${API_BASE_URL}/chat/conversations/${targetConvId}/stream`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          signal: controller.signal,
          body: JSON.stringify({
            content: trimmed,
            documentIds: selectedDocIds.length > 0 ? selectedDocIds : undefined,
            mode: chatMode,
            skipUserSave,
          }),
        }
      );

      if (!response.ok || !response.body) {
        const errJson = await response.json().catch(() => null);
        throw new Error(
          errJson?.error?.message || 'Failed to stream AI response'
        );
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentEvent = '';
      let userMessageIdFromServer: string | undefined;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const rawData = line.slice(5).trim();
            if (!rawData) continue;
            const parsed = JSON.parse(rawData);

            if (currentEvent === 'sources') {
              userMessageIdFromServer = parsed.userMessageId;
            } else if (currentEvent === 'token') {
              setStreamingText((prev) => prev + (parsed.token ?? ''));
            } else if (currentEvent === 'done' && parsed.message) {
              // Seamlessly merge completed turn into React Query cache BEFORE clearing streaming UI
              queryClient.setQueryData<ConversationRecord | undefined>(
                ['conversation', targetConvId],
                (prev) => {
                  const base: ConversationRecord = prev ?? {
                    id: targetConvId!,
                    workspaceId: '',
                    userId: '',
                    title: trimmed.slice(0, 52),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    messages: [],
                  };
                  const existingMessages = base.messages ?? [];
                  const additions: MessageRecord[] = [];
                  if (!skipUserSave) {
                    additions.push({
                      id: userMessageIdFromServer || `user-${Date.now()}`,
                      conversationId: targetConvId!,
                      role: 'USER',
                      content: trimmed,
                      createdAt: new Date().toISOString(),
                    });
                  }
                  additions.push(parsed.message as MessageRecord);
                  return {
                    ...base,
                    updatedAt: new Date().toISOString(),
                    messages: [...existingMessages, ...additions],
                  };
                }
              );
              committedInCache = true;
            } else if (currentEvent === 'error') {
              toast.error(parsed.message || 'AI generation failed');
            }
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        toast.error(
          err instanceof Error ? err.message : 'Failed to send message'
        );
      }
    } finally {
      if (targetConvId && !committedInCache) {
        await queryClient.invalidateQueries({
          queryKey: ['conversation', targetConvId],
        });
      } else if (targetConvId) {
        queryClient.invalidateQueries({
          queryKey: ['conversation', targetConvId],
        });
      }
      setIsStreaming(false);
      setOptimisticUserMsg(null);
      setStreamingText('');
      abortRef.current = null;
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleRegenerate = () => {
    const messages = activeConversation?.messages ?? [];
    const lastUser = [...messages].reverse().find((m) => m.role === 'USER');
    if (lastUser) {
      sendPrompt(lastUser.content, true);
    }
  };

  const messages: MessageRecord[] = activeConversation?.messages ?? [];

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col gap-4 lg:flex-row">
      {/* Left Conversation History Panel */}
      <aside className="flex w-full flex-col rounded-2xl border border-border bg-card lg:w-72 shrink-0">
        <div className="flex items-center justify-between border-b border-border p-3.5">
          <span className="text-sm font-semibold text-foreground">
            Conversations
          </span>
          <Button
            size="sm"
            onClick={() => {
              setActiveConversationId(null);
              setStreamingText('');
            }}
          >
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2 max-h-40 lg:max-h-none">
          {conversations.length === 0 ? (
            <p className="p-4 text-center text-xs text-muted-foreground">
              No saved conversations yet. Start by asking a question!
            </p>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveConversationId(conv.id)}
                className={cn(
                  'group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors',
                  activeConversationId === conv.id
                    ? 'bg-primary/15 text-primary font-medium'
                    : 'text-foreground hover:bg-muted/70'
                )}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <p className="truncate">{conv.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatRelativeTime(conv.updatedAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConvMutation.mutate(conv.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                  aria-label="Delete conversation"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Chat Area */}
      <section className="flex min-w-0 flex-1 flex-col rounded-2xl border border-border bg-card">
        {/* Document Scope & Mode Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Scope:
            </span>
            <button
              type="button"
              onClick={() => setSelectedDocIds([])}
              className={cn(
                'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                selectedDocIds.length === 0
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border text-muted-foreground hover:bg-muted'
              )}
            >
              All Indexed Docs ({indexedDocs.length})
            </button>
            {indexedDocs.slice(0, 6).map((doc) => {
              const selected = selectedDocIds.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => toggleDocument(doc.id)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer max-w-[180px]',
                    selected
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  )}
                >
                  <FileText className="h-3 w-3 shrink-0" />
                  <span className="truncate">{doc.originalName}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setChatMode('documents_only')}
              className={cn(
                'rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer',
                chatMode === 'documents_only'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Docs Only
            </button>
            <button
              type="button"
              onClick={() => setChatMode('hybrid')}
              className={cn(
                'rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer',
                chatMode === 'hybrid'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Hybrid AI
            </button>
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {loadingMessages && messages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : messages.length === 0 && !optimisticUserMsg ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 via-accent/20 to-accent-blue/20 text-primary">
                <Sparkles className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-foreground">
                Ask DocMind Anything About Your Files
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                {indexedDocs.length === 0
                  ? 'Upload and index at least one document in My Documents to start asking grounded questions.'
                  : `Ready to search across ${
                      selectedDocIds.length > 0
                        ? `${selectedDocIds.length} selected document(s)`
                        : `${indexedDocs.length} indexed document(s)`
                    }.`}
              </p>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex flex-col gap-2',
                    msg.role === 'USER' ? 'items-end' : 'items-start'
                  )}
                >
                  <div
                    className={cn(
                      'max-w-3xl rounded-2xl px-4 py-3 text-sm leading-relaxed',
                      msg.role === 'USER'
                        ? 'bg-gradient-to-r from-primary to-primary-dark text-primary-foreground shadow-xs'
                        : 'border border-border bg-background/70 text-foreground'
                    )}
                  >
                    {msg.role === 'ASSISTANT' ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>

                  {msg.role === 'ASSISTANT' && (
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        title="Copy answer"
                        onClick={() => handleCopy(msg.id, msg.content)}
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                          'h-7 w-7',
                          msg.feedback === 'up' && 'text-emerald-500'
                        )}
                        title="Helpful"
                        onClick={() =>
                          feedbackMutation.mutate({
                            conversationId: activeConversation!.id,
                            messageId: msg.id,
                            feedback: msg.feedback === 'up' ? null : 'up',
                          })
                        }
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                          'h-7 w-7',
                          msg.feedback === 'down' && 'text-destructive'
                        )}
                        title="Not helpful"
                        onClick={() =>
                          feedbackMutation.mutate({
                            conversationId: activeConversation!.id,
                            messageId: msg.id,
                            feedback: msg.feedback === 'down' ? null : 'down',
                          })
                        }
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        title="Regenerate response"
                        onClick={handleRegenerate}
                        disabled={isStreaming}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}

              {optimisticUserMsg && (
                <div className="flex justify-end">
                  <div className="max-w-3xl rounded-2xl bg-gradient-to-r from-primary to-primary-dark px-4 py-3 text-sm text-primary-foreground shadow-xs">
                    {optimisticUserMsg}
                  </div>
                </div>
              )}

              {isStreaming && (
                <div className="flex flex-col items-start gap-2">
                  <div className="max-w-3xl rounded-2xl border border-border bg-background/70 px-4 py-3 text-sm leading-relaxed text-foreground">
                    {streamingText ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {streamingText}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <ThinkingIndicator />
                    )}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Chat Input Bar */}
        <div className="border-t border-border p-3 sm:p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="flex items-end gap-2"
          >
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendPrompt(input);
                }
              }}
              placeholder="Ask a question about your documents... (Enter to send, Shift+Enter for new line)"
              className="flex-1 resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              disabled={isStreaming}
            />
            {isStreaming ? (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="h-11 w-11 shrink-0"
                onClick={handleStop}
                title="Stop generation"
              >
                <Square className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                className="h-11 w-11 shrink-0"
                disabled={!input.trim()}
                title="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
