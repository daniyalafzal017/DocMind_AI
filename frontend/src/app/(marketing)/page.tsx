import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FileText,
  Lock,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { MarketingFooter } from '@/components/layout/marketing-footer';
import { MarketingHeader } from '@/components/layout/marketing-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const features = [
  {
    icon: MessageSquareText,
    title: 'Document-Grounded AI Answers',
    description:
      'Every answer is retrieved directly from your uploaded files with strict workspace grounding.',
  },
  {
    icon: Search,
    title: 'Semantic Vector Retrieval',
    description:
      'Powered by pgvector cosine similarity search and BGE-M3 embeddings to locate meaning—not just keywords.',
  },
  {
    icon: UploadCloud,
    title: 'Multi-Format + Docling OCR',
    description:
      'Drop PDFs, scanned images, Word documents, spreadsheets, CSVs, or plain text files and index them automatically.',
  },
  {
    icon: Zap,
    title: 'Real-Time Streaming',
    description:
      'Watch responses stream word-by-word via Server-Sent Events with smooth, flicker-free rendering.',
  },
  {
    icon: BookOpen,
    title: 'Scoped Knowledge Context',
    description:
      'Query across your entire workspace or narrow the assistant to a single policy, contract, or report.',
  },
  {
    icon: Lock,
    title: 'Strict Workspace Isolation',
    description:
      'Every document, chunk, and conversation is isolated to your authenticated workspace.',
  },
];

const steps = [
  {
    step: '01',
    title: 'Upload Your Documents',
    description:
      'Drag and drop PDFs, scanned docs, DOCX, TXT, CSV, or XLSX files into your private workspace.',
  },
  {
    step: '02',
    title: 'Automatic OCR, Chunking & Embeddings',
    description:
      'DocMind extracts text (with Docling OCR when needed), splits content into smart chunks, and indexes vectors in pgvector.',
  },
  {
    step: '03',
    title: 'Ask & Get Instant Answers',
    description:
      'Ask questions in plain language. DocMind retrieves relevant passages and synthesizes clear, accurate responses.',
  },
];

const formats = [
  { name: 'PDF', detail: 'Native + Docling OCR support', icon: FileText },
  { name: 'DOCX', detail: 'Word documents & policies', icon: FileText },
  { name: 'XLSX', detail: 'Multi-sheet Excel workbooks', icon: FileSpreadsheet },
  { name: 'CSV', detail: 'Structured tabular datasets', icon: FileSpreadsheet },
  { name: 'TXT & IMG', detail: 'Notes, scans & images', icon: FileText },
];

const faqs = [
  {
    q: 'How does DocMind prevent AI hallucinations?',
    a: 'DocMind uses Retrieval-Augmented Generation (RAG) in Documents-Only mode by default. If your uploaded files do not contain enough evidence to answer a question, DocMind tells you clearly instead of guessing.',
  },
  {
    q: 'Are my uploaded documents shared with other users?',
    a: 'Never. All documents, vector embeddings, and conversations are strictly scoped by workspace and user authentication checks on every API request.',
  },
  {
    q: 'Can DocMind read scanned PDFs and images?',
    a: 'Yes. DocMind integrates Docling OCR to automatically extract text and tables from scanned PDFs and uploaded images.',
  },
  {
    q: 'Can I ask about a specific file instead of all documents?',
    a: 'Yes. Inside the AI Assistant you can search across all indexed documents or select one or multiple specific documents for targeted Q&A.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MarketingHeader />

      <main className="flex-1">
        {/* 1. Hero Section with Purple + Orange + Light Blue Ambient Animations */}
        <section className="relative overflow-hidden px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24">
          {/* Animated Ambient Glows */}
          <div className="pointer-events-none absolute -top-24 left-1/4 -z-10 h-80 w-80 rounded-full bg-primary/25 blur-3xl animate-float-slow" />
          <div className="pointer-events-none absolute top-10 right-1/5 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl animate-float-reverse" />
          <div className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-accent-blue/20 blur-3xl animate-float-slow" />

          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center animate-fade-up">
              <Badge className="mb-5 border border-primary/25 bg-gradient-to-r from-primary/15 via-accent/15 to-accent-blue/15 px-3.5 py-1 text-xs font-semibold text-foreground">
                <Sparkles className="mr-1.5 h-3.5 w-3.5 text-accent" />
                Dareem Document Intelligence Platform
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Your Documents Have Answers.{' '}
                <span className="bg-gradient-to-r from-primary via-accent to-accent-blue bg-clip-text text-transparent">
                  Let AI Find Them.
                </span>
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground sm:text-xl">
                Upload your documents, ask questions in natural language, and
                get intelligent answers backed by your own knowledge.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" asChild className="w-full sm:w-auto">
                  <Link href="/login">
                    Sign In to Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="w-full sm:w-auto"
                >
                  <Link href="#features">Explore Features</Link>
                </Button>
              </div>
            </div>

            {/* Animated Product Dashboard Preview */}
            <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-border/80 bg-card/90 p-3 shadow-2xl backdrop-blur-sm sm:p-5 animate-fade-up">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-accent" />
                  <span className="h-3 w-3 rounded-full bg-primary" />
                  <span className="h-3 w-3 rounded-full bg-accent-blue" />
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    DocMind AI Assistant — Company_Policies.pdf
                  </span>
                </div>
                <Badge className="bg-accent-blue/15 text-sky-700 dark:text-sky-300">
                  Indexed • 24 Pages
                </Badge>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div className="space-y-2 rounded-xl border border-border bg-background/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Selected Knowledge
                  </p>
                  <div className="flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-medium text-foreground">
                    <FileText className="h-4 w-4 text-primary" />
                    Company_Policies.pdf
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                    <FileSpreadsheet className="h-4 w-4 text-accent" />
                    Q4_Financials.xlsx
                  </div>
                </div>
                <div className="space-y-3 rounded-xl border border-border bg-background/40 p-4 md:col-span-2">
                  <div className="ml-auto max-w-md rounded-2xl bg-gradient-to-r from-primary to-primary-dark px-4 py-2.5 text-sm text-white shadow-xs">
                    What is the company&apos;s annual leave policy?
                  </div>
                  <div className="space-y-2 rounded-2xl border border-border bg-card p-4 text-sm text-foreground">
                    <p>
                      Full-time employees are entitled to{' '}
                      <strong>20 days of paid annual leave</strong> per calendar
                      year, accruing monthly from the start date. Unused leave
                      up to 5 days may be carried forward with manager approval.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Product Introduction */}
        <section className="border-y border-border bg-card/60 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl text-center">
            <p className="bg-gradient-to-r from-primary via-accent to-accent-blue bg-clip-text text-xs font-semibold uppercase tracking-widest text-transparent">
              Your Documents. Your Knowledge. One AI Assistant.
            </p>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              Built for teams who need answers they can actually trust
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Stop digging through folders and 100-page PDFs. DocMind turns your
              workspace into an interactive, private knowledge engine.
            </p>
          </div>
        </section>

        {/* 3. Key Features */}
        <section id="features" className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                Everything you need for Document Intelligence
              </h2>
              <p className="mt-3 text-muted-foreground">
                Designed from the ground up around accuracy, speed, and
                multi-tenant security.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feat, idx) => {
                const Icon = feat.icon;
                const colorStyles = [
                  'bg-primary/15 text-primary',
                  'bg-accent/15 text-accent',
                  'bg-accent-blue/15 text-sky-600 dark:text-accent-blue',
                ][idx % 3];

                return (
                  <Card
                    key={feat.title}
                    className="transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                  >
                    <CardContent className="p-6">
                      <div
                        className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${colorStyles}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {feat.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {feat.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. How DocMind Works */}
        <section
          id="how-it-works"
          className="border-y border-border bg-card/50 px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                How DocMind Works
              </h2>
              <p className="mt-3 text-muted-foreground">
                From raw file upload to grounded AI answers in three automated
                steps.
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((item, idx) => {
                const stepColors = [
                  'text-primary/60',
                  'text-accent/70',
                  'text-accent-blue/80',
                ][idx % 3];
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-sm"
                  >
                    <span className={`text-3xl font-extrabold ${stepColors}`}>
                      {item.step}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Supported Formats */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                Supported Document Formats
              </h2>
              <p className="mt-3 text-muted-foreground">
                Modular parsers and Docling OCR extract clean text from the
                formats your organization already uses.
              </p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {formats.map((fmt) => {
                const Icon = fmt.icon;
                return (
                  <Card key={fmt.name}>
                    <CardContent className="flex flex-col items-center p-5 text-center">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary/15 via-accent/10 to-accent-blue/15 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-foreground">
                        {fmt.name}
                      </span>
                      <span className="mt-1 text-xs text-muted-foreground">
                        {fmt.detail}
                      </span>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. AI-Powered Search & 7. Security */}
        <section className="border-y border-border bg-card/50 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
            <Card>
              <CardContent className="p-8">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-blue/15 text-sky-600 dark:text-accent-blue">
                  <Database className="h-5 w-5" />
                </div>
                <h3 className="text-2xl font-bold text-foreground">
                  AI-Powered Semantic Search
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Instead of brittle keyword matching, DocMind converts your
                  document chunks and questions into dense BGE-M3 embeddings
                  stored in Neon pgvector. Cosine similarity ranks the most
                  relevant passages before generating a grounded response.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Configurable chunk size &amp; overlap
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent" />
                    Similarity threshold filtering to reduce noise
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent-blue" />
                    Docling OCR for scanned PDFs and images
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-2xl font-bold text-foreground">
                  Enterprise-Grade Security &amp; Privacy
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Your knowledge stays yours. Authentication uses bcrypt password
                  hashing and HTTP-only secure cookies, while every database and
                  vector query enforces strict workspace ownership checks.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Prompt-injection defense treating docs as untrusted data
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent" />
                    Zero API keys exposed to the browser
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent-blue" />
                    Full deletion removes both chunks and stored files
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 8. FAQ */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-center text-3xl font-bold tracking-tight text-foreground">
              Frequently Asked Questions
            </h2>
            <div className="mt-10 grid gap-4">
              {faqs.map((item) => (
                <Card key={item.q}>
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-foreground">{item.q}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.a}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Final CTA */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-primary to-primary-dark px-6 py-14 text-center text-white shadow-xl sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight">
              Ready to unlock the knowledge inside your documents?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/90 sm:text-base">
              Sign in to your Dareem DocMind workspace and start asking
              document-grounded questions today.
            </p>
            <div className="mt-8 flex justify-center">
              <Button
                size="lg"
                variant="secondary"
                asChild
                className="bg-white text-primary-dark hover:bg-white/90"
              >
                <Link href="/login">
                  Sign In to Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Footer */}
      <MarketingFooter />
    </div>
  );
}
