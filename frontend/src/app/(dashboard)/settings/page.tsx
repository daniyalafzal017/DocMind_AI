'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTheme } from 'next-themes';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { apiClient } from '@/services/api';
import { ChatMode } from '@/types';

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();

  const [chatMode, setChatMode] = useState<ChatMode>(
    user?.preferences?.chatMode ?? 'documents_only'
  );
  const [streamResponses, setStreamResponses] = useState<boolean>(
    user?.preferences?.streamResponses ?? true
  );

  const saveMutation = useMutation({
    mutationFn: (payload: {
      theme?: string;
      preferences?: { chatMode?: ChatMode; streamResponses?: boolean };
    }) => apiClient.patch('/users/preferences', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast.success('Settings saved');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleThemeSelect = (nextTheme: 'light' | 'dark') => {
    setTheme(nextTheme);
    saveMutation.mutate({ theme: nextTheme });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize appearance and AI assistant behavior for your workspace.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>
            Choose between Light and Dark mode. Saved across sessions.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button
            variant={theme === 'light' ? 'default' : 'outline'}
            onClick={() => handleThemeSelect('light')}
          >
            Light Mode
          </Button>
          <Button
            variant={theme === 'dark' ? 'default' : 'outline'}
            onClick={() => handleThemeSelect('dark')}
          >
            Dark Mode
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI Assistant Preferences</CardTitle>
          <CardDescription>
            Configure default grounding mode and streaming behavior.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Default Chat Mode</label>
            <select
              value={chatMode}
              onChange={(e) => setChatMode(e.target.value as ChatMode)}
              className="flex h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
            >
              <option value="documents_only">
                Documents Only (Strict RAG grounding)
              </option>
              <option value="hybrid">
                Hybrid (Documents first, general AI allowed)
              </option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={streamResponses}
              onChange={(e) => setStreamResponses(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Stream AI responses in real time
          </label>

          <Button
            onClick={() =>
              saveMutation.mutate({
                preferences: { chatMode, streamResponses },
              })
            }
            disabled={saveMutation.isPending}
          >
            Save Preferences
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
