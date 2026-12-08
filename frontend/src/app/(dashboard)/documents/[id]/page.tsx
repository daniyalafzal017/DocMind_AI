'use client';

import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatBytes, formatDate } from '@/lib/utils';
import { apiClient } from '@/services/api';
import { DocumentRecord } from '@/types';

interface PreviewResponse {
  document: DocumentRecord;
  chunks: Array<{
    id: string;
    chunkIndex: number;
    content: string;
    pageNumber: number | null;
  }>;
}

export default function DocumentPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [page, setPage] = useState<number | undefined>(undefined);

  const { data, isLoading } = useQuery({
    queryKey: ['document-preview', id, page],
    queryFn: async () => {
      const query = page ? `?page=${page}` : '';
      const res = await apiClient.get<{
        success: boolean;
        data: PreviewResponse;
      }>(`/documents/${id}/preview${query}`);
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="h-64 animate-pulse rounded-xl border border-border bg-card" />
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-sm text-muted-foreground">Document not found.</p>
          <Button className="mt-4" asChild>
            <Link href="/documents">Back to Documents</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { document, chunks } = data;
  const totalPages = document.pageCount ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/documents"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Documents
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground">
              {document.originalName}
            </h1>
            <Badge
              variant={document.status === 'INDEXED' ? 'success' : 'warning'}
            >
              {document.status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {formatBytes(document.fileSize)} • {totalPages} page(s) • Uploaded{' '}
            {formatDate(document.createdAt)}
          </p>
        </div>

        {document.status === 'INDEXED' && (
          <Button onClick={() => router.push(`/chat?documentId=${document.id}`)}>
            <MessageSquarePlus className="h-4 w-4" />
            Ask AI about this document
          </Button>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(undefined)}
          >
            All Pages
          </Button>
          <Button
            variant="outline"
            size="icon"
            disabled={!page || page <= 1}
            onClick={() => setPage((p) => Math.max(1, (p ?? 2) - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-xs text-muted-foreground">
            {page ? `Page ${page} of ${totalPages}` : `Showing all chunks`}
          </span>
          <Button
            variant="outline"
            size="icon"
            disabled={page !== undefined && page >= totalPages}
            onClick={() => setPage((p) => (p ? p + 1 : 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Extracted Content Preview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {chunks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No extracted text chunks available for this view.
            </p>
          ) : (
            chunks.map((chunk) => (
              <div
                key={chunk.id}
                className="rounded-xl border border-border bg-background/50 p-4"
              >
                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Chunk #{chunk.chunkIndex + 1}</span>
                  {chunk.pageNumber !== null && (
                    <Badge variant="secondary">Page {chunk.pageNumber}</Badge>
                  )}
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {chunk.content}
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
