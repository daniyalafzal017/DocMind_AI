'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Eye,
  EyeOff,
  FileSearch,
  Lock,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError, apiClient } from '@/services/api';
import { User } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await apiClient.post<{
        success: boolean;
        data: { user: User };
      }>('/auth/login', values);

      queryClient.setQueryData(['auth', 'me'], res.data.user);
      toast.success('Welcome back to DocMind');
      router.push('/dashboard');
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Unable to sign in';
      setServerError(message);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-3xl border border-border/80 bg-card/95 shadow-2xl backdrop-blur-md md:grid-cols-5 animate-fade-up">
      {/* Left Brand Showcase Panel */}
      <div className="relative hidden flex-col justify-between bg-gradient-to-br from-primary to-primary-dark p-8 text-white md:col-span-2 md:flex">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-accent-blue" />
            Dareem DocMind AI
          </div>
          <h2 className="text-2xl font-bold leading-snug">
            Your Documents.
            <br />
            Your Knowledge.
            <br />
            One AI Assistant.
          </h2>
          <p className="text-xs leading-relaxed text-white/85">
            Sign in to access your private document intelligence workspace,
            OCR-indexed files, and semantic AI search.
          </p>
        </div>

        <div className="space-y-3 text-xs text-white/90">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15">
              <FileSearch className="h-3.5 w-3.5" />
            </div>
            <span>Semantic pgvector + BGE-M3 retrieval</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15">
              <ShieldCheck className="h-3.5 w-3.5" />
            </div>
            <span>Strict workspace isolation &amp; HTTP-only sessions</span>
          </div>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="p-6 sm:p-10 md:col-span-3">
        <div className="mb-6 space-y-1.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 via-accent/15 to-accent-blue/15 text-primary md:hidden">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Sign in to DocMind
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your workspace credentials to continue
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
              {serverError}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium">
              Email address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              className="h-11"
              {...register('email')}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                autoComplete="current-password"
                className="h-11 pr-10"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border accent-primary"
              {...register('rememberMe')}
            />
            Remember me for 30 days
          </label>

          <Button
            type="submit"
            className="h-11 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Protected workspace access by Dareem. Contact your administrator for
          account provisioning.
        </p>
      </div>
    </div>
  );
}
