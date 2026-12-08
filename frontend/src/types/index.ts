export type DocumentStatus =
  | 'UPLOADED'
  | 'PENDING'
  | 'PROCESSING'
  | 'INDEXED'
  | 'FAILED'
  | 'DELETED';

export type ChatMode = 'documents_only' | 'hybrid';

export interface User {
  id: string;
  name: string;
  email: string;
  workspaceId: string;
  workspaceName: string;
  theme: string;
  preferences?: {
    chatMode?: ChatMode;
    streamResponses?: boolean;
    defaultTopK?: number;
  };
}

export interface DocumentRecord {
  id: string;
  workspaceId: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  status: DocumentStatus;
  pageCount: number | null;
  processingProgress: number;
  processingError: string | null;
  extractedTextMetadata?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    chunks: number;
  };
}

export interface CitationSource {
  documentId: string;
  documentName: string;
  pageNumber: number | null;
  chunkIndex: number;
  similarity: number;
  excerpt: string;
}

export interface MessageRecord {
  id: string;
  conversationId: string;
  role: 'USER' | 'ASSISTANT' | 'SYSTEM';
  content: string;
  sources?: CitationSource[] | null;
  tokenUsage?: { inputTokens: number; outputTokens: number } | null;
  feedback?: 'up' | 'down' | null;
  createdAt: string;
}

export interface ConversationRecord {
  id: string;
  workspaceId: string;
  userId: string;
  title: string;
  selectedDocumentIds?: string[] | null;
  createdAt: string;
  updatedAt: string;
  messages?: MessageRecord[];
  _count?: {
    messages: number;
  };
}

export interface AnalyticsOverview {
  stats: {
    totalDocuments: number;
    indexedDocuments: number;
    processingDocuments: number;
    totalConversations: number;
    questionsAsked: number;
    storageUsedBytes: number;
  };
  recentDocuments: DocumentRecord[];
  recentConversations: ConversationRecord[];
}
