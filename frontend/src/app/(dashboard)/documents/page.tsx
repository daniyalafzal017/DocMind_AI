'use client';

import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { DocumentList } from '@/components/documents/document-list';
import { DocumentUploader } from '@/components/documents/document-uploader';
import { Input } from '@/components/ui/input';
import { apiClient } from '@/services/api';
import { DocumentRecord } from '@/types';

export default function DocumentsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['documents', { search, statusFilter }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      const res = await apiClient.get<{
        success: boolean;
        data: DocumentRecord[];
      }>(`/documents?${params.toString()}`);
      return res.data;
    },
    refetchInterval: (query) => {
      const docs = query.state.data ?? [];
      const hasActive = docs.some((d) =>
        ['UPLOADED', 'PENDING', 'PROCESSING'].includes(d.status)
      );
      return hasActive ? 3000 : false;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Documents
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload, inspect, and manage documents indexed in your private AI
          knowledge base.
        </p>
      </div>

      <DocumentUploader />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents by name..."
            className="pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground"
        >
          <option value="">All Statuses</option>
          <option value="INDEXED">Indexed</option>
          <option value="PROCESSING">Processing</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      <DocumentList documents={data ?? []} isLoading={isLoading} />
    </div>
  );
}
