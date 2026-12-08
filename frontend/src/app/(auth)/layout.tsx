import { Logo } from '@/components/common/logo';
import { ThemeToggle } from '@/components/common/theme-toggle';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      {/* Ambient Purple + Orange + Light Blue Glows */}
      <div className="pointer-events-none absolute -top-32 -left-24 -z-10 h-96 w-96 rounded-full bg-primary/20 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute top-1/3 -right-24 -z-10 h-80 w-80 rounded-full bg-accent/15 blur-3xl animate-float-reverse" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 -z-10 h-80 w-80 rounded-full bg-accent-blue/20 blur-3xl animate-float-slow" />

      <header className="flex items-center justify-between px-6 py-4">
        <Logo href="/" />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        {children}
      </main>
    </div>
  );
}
