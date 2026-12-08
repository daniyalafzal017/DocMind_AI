'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatBytes } from '@/lib/utils';
import { apiClient } from '@/services/api';

export default function AnalyticsPage() {
  const { data: docStats } = useQuery({
    queryKey: ['analytics', 'documents'],
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean;
        data: {
          byStatus: Array<{ status: string; count: number; totalSize: number }>;
          byMimeType: Array<{
            mimeType: string;
            count: number;
            totalSize: number;
          }>;
        };
      }>('/analytics/documents');
      return res.data;
    },
  });

  const { data: activity = [] } = useQuery({
    queryKey: ['analytics', 'activity', 30],
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean;
        data: {
          activity: Array<{ date: string; questions: number; uploads: number }>;
        };
      }>('/analytics/activity?days=30');
      return res.data.activity;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Insights into your document corpus, indexing status, and AI usage.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Documents by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={docStats?.byStatus ?? []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Documents"
                    fill="#8B5CF6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Storage by Format</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {docStats?.byMimeType?.length ? (
              docStats.byMimeType.map((item) => (
                <div
                  key={item.mimeType}
                  className="flex items-center justify-between rounded-xl border border-border p-3 text-sm"
                >
                  <span className="truncate font-medium pr-3">
                    {item.mimeType}
                  </span>
                  <span className="shrink-0 text-muted-foreground">
                    {item.count} file(s) • {formatBytes(item.totalSize)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No document metrics available yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">30-Day Question Volume</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => String(v).slice(5)}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="questions"
                  name="Questions"
                  fill="#7C3AED"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
