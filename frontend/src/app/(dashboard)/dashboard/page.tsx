'use client';

import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Clock,
  FileText,
  HardDrive,
  HelpCircle,
  MessageSquare,
  Sparkles,
  Upload,
} from 'lucide-react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { formatBytes, formatRelativeTime } from '@/lib/utils';
import { apiClient } from '@/services/api';
import { AnalyticsOverview } from '@/types';

export default function DashboardOverviewPage() {
  const { user } = useAuth();

  const { data: overview, isLoading } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean;
        data: AnalyticsOverview;
      }>('/analytics/overview');
      return res.data;
    },
  });

  const { data: activityData } = useQuery({
    queryKey: ['analytics', 'activity', 14],
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean;
        data: {
          activity: Array<{ date: string; questions: number; uploads: number }>;
        };
      }>('/analytics/activity?days=14');
      return res.data.activity;
    },
  });

  const stats = overview?.stats;

  const statCards = [
    {
      label: 'Total Documents',
      value: stats?.totalDocuments ?? 0,
      icon: FileText,
      sub: `${stats?.indexedDocuments ?? 0} indexed`,
    },
    {
      label: 'Conversations',
      value: stats?.totalConversations ?? 0,
      icon: MessageSquare,
      sub: 'Saved threads',
    },
    {
      label: 'Questions Asked',
      value: stats?.questionsAsked ?? 0,
      icon: HelpCircle,
      sub: 'Across your docs',
    },
    {
      label: 'Processing Queue',
      value: stats?.processingDocuments ?? 0,
      icon: Clock,
      sub: formatBytes(stats?.storageUsedBytes ?? 0) + ' used',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {user?.name?.split(' ')[0] ?? 'there'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {user?.workspaceName} — Here&apos;s an overview of your document
            intelligence workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/documents">
              <Upload className="h-4 w-4" />
              Upload Documents
            </Link>
          </Button>
          <Button asChild>
            <Link href="/chat">
              <Sparkles className="h-4 w-4" />
              Ask AI Assistant
            </Link>
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">
                    {card.label}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-foreground">
                    {isLoading ? '—' : card.value}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {card.sub}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Activity Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base font-semibold">
              14-Day Workspace Activity
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Questions asked and documents uploaded
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <HardDrive className="h-3.5 w-3.5 text-primary" />
            {formatBytes(stats?.storageUsedBytes ?? 0)} stored
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData ?? []}>
                <defs>
                  <linearGradient id="docmindPurple" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => String(v).slice(5)}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="questions"
                  name="Questions"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="url(#docmindPurple)"
                />
                <Area
                  type="monotone"
                  dataKey="uploads"
                  name="Uploads"
                  stroke="#A78BFA"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Recent Documents & Recent Conversations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Recent Documents
            </CardTitle>
            <Link
              href="/documents"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {overview?.recentDocuments?.length ? (
              <div className="space-y-3">
                {overview.recentDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-xl border border-border p-3"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-medium text-foreground">
                        {doc.originalName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatBytes(doc.fileSize)} •{' '}
                        {formatRelativeTime(doc.createdAt)}
                      </p>
                    </div>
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
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center">
                <FileText className="mx-auto h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-sm font-medium text-foreground">
                  No documents uploaded yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Upload PDF, DOCX, TXT, CSV, or XLSX files to start indexing.
                </p>
                <Button size="sm" className="mt-4" asChild>
                  <Link href="/documents">Upload your first document</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Recent Conversations
            </CardTitle>
            <Link
              href="/chat"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Open assistant <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {overview?.recentConversations?.length ? (
              <div className="space-y-3">
                {overview.recentConversations.map((conv) => (
                  <Link
                    key={conv.id}
                    href={`/chat?conversationId=${conv.id}`}
                    className="flex items-center justify-between rounded-xl border border-border p-3 transition-colors hover:bg-muted/60"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-medium text-foreground">
                        {conv.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {conv._count?.messages ?? 0} messages •{' '}
                        {formatRelativeTime(conv.updatedAt)}
                      </p>
                    </div>
                    <MessageSquare className="h-4 w-4 shrink-0 text-primary" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-sm font-medium text-foreground">
                  No conversations yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Ask DocMind a question about your uploaded documents.
                </p>
                <Button size="sm" className="mt-4" asChild>
                  <Link href="/chat">Start a conversation</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
