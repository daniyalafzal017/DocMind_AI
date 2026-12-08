'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Download,
  Eye,
  FileText,
  MessageSquarePlus,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatBytes, formatDate } from '@/lib/utils';
import { API_BASE_URL, apiClient } from '@/services/api';
import { DocumentRecord } from '@/types';

export function DocumentList({
  documents,
  isLoading,
}: {
  documents: DocumentRecord[];
  isLoading: boolean;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/documents/${id}`),
    onSuccess: () => {
      toast.success('Document deleted');
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const reprocessMutation = useMutation({
    mutationFn: (id: string) => apiClient.post(`/documents/${id}/reprocess`),
    onSuccess: () => {
      toast.success('Document queued for reprocessing');
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, originalName }: { id: string; originalName: string }) =>
      apiClient.patch(`/documents/${id}`, { originalName }),
    onSuccess: () => {
      toast.success('Document renamed');
      setRenamingId(null);
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-muted-foreground/60" />
          <h3 className="mt-3 text-base font-semibold text-foreground">
            No documents found
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload your first document above to start building your AI knowledge
            base.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {documents.map((doc) => {
        const isProcessing =
          doc.status === 'PENDING' ||
          doc.status === 'PROCESSING' ||
          doc.status === 'UPLOADED';

        return (
          <Card key={doc.id} className="transition-shadow hover:shadow-sm">
            <CardContent className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 flex-1 space-y-1.5">
                  {renamingId === doc.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (renameValue.trim()) {
                          renameMutation.mutate({
                            id: doc.id,
                            originalName: renameValue.trim(),
                          });
                        }
                      }}
                      className="flex items-center gap-2"
                    >
                      <Input
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        className="h-8 max-w-sm"
                        autoFocus
                      />
                      <Button type="submit" size="sm">
                        Save
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setRenamingId(null)}
                      >
                        Cancel
                      </Button>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/documents/${doc.id}`}
                        className="truncate text-base font-semibold text-foreground hover:text-primary"
                      >
                        {doc.originalName}
                      </Link>
                      <Badge
                        variant={
                          doc.status === 'INDEXED'
                            ? 'success'
                            : doc.status === 'FAILED'
                              ? 'destructive'
                              : 'warning'
                        }
                      >
                        {doc.status}
                      </Badge>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>{formatBytes(doc.fileSize)}</span>
                    {doc.pageCount ? (
                      <span>{doc.pageCount} page(s)</span>
                    ) : null}
                    {doc._count?.chunks ? (
                      <span>{doc._count.chunks} indexed chunks</span>
                    ) : null}
                    <span>Uploaded {formatDate(doc.createdAt)}</span>
                  </div>

                  {isProcessing && (
                    <div className="max-w-xs pt-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-primary transition-all duration-300"
                          style={{ width: `${doc.processingProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {doc.status === 'FAILED' && doc.processingError && (
                    <p className="text-xs text-destructive">
                      Error: {doc.processingError}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {doc.status === 'INDEXED' && (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() =>
                        router.push(`/chat?documentId=${doc.id}`)
                      }
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      Ask AI
                    </Button>
                  )}
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/documents/${doc.id}`}>
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Link>
                  </Button>
                  {doc.status === 'FAILED' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => reprocessMutation.mutate(doc.id)}
                      disabled={reprocessMutation.isPending}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    title="Rename document"
                    onClick={() => {
                      setRenamingId(doc.id);
                      setRenameValue(doc.originalName);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" title="Download" asChild>
                    <a
                      href={`${API_BASE_URL}/documents/${doc.id}/download`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    title="Delete document"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete "${doc.originalName}"? This will remove all indexed chunks.`
                        )
                      ) {
                        deleteMutation.mutate(doc.id);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
