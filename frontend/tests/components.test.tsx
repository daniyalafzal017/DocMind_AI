import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'next-themes';
import { describe, expect, it, vi } from 'vitest';
import { Logo } from '@/components/common/logo';
import { DocumentUploader } from '@/components/documents/document-uploader';
import LoginPage from '@/app/(auth)/login/page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/dashboard',
}));

function renderWithProviders(ui: React.ReactNode) {
  const client = new QueryClient();
  return render(
    <ThemeProvider attribute="class" defaultTheme="light">
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>
    </ThemeProvider>
  );
}

describe('DocMind Frontend Components', () => {
  it('renders Dareem DocMind branding in Logo', () => {
    renderWithProviders(<Logo />);
    expect(screen.getByText('DocMind')).toBeInTheDocument();
    expect(screen.getByText('by Dareem')).toBeInTheDocument();
  });

  it('renders Login form with email, password, and submit button', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByText('Sign in to DocMind')).toBeInTheDocument();
    expect(screen.getByLabelText('Email address')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
  });

  it('renders DocumentUploader drag-and-drop zone', () => {
    renderWithProviders(<DocumentUploader />);
    expect(
      screen.getByText(/Drag & drop documents here/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Supports PDF, DOCX, TXT, CSV, XLSX/i)
    ).toBeInTheDocument();
  });
});
