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
      'Every answer is retrieved directly from your uploaded files with inline document and page citations.',
  },
  {
    icon: Search,
    title: 'Semantic Vector Retrieval',
    description:
      'Powered by pgvector cosine similarity search to locate meaning—not just exact keyword matches.',
  },
  {
    icon: UploadCloud,
    title: 'Multi-Format Ingestion',
    description:
      'Drop PDFs, Word documents, spreadsheets, CSVs, or plain text files and index them automatically.',
  },
  {
    icon: Zap,
    title: 'Real-Time Streaming',
    description:
      'Watch responses stream word-by-word via Server-Sent Events with instant source attribution.',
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
      'Drag and drop PDFs, DOCX, TXT, CSV, or XLSX files into your private workspace.',
  },
  {
    step: '02',
    title: 'Automatic Chunking & Embeddings',
    description:
      'DocMind extracts text, preserves page numbers, splits content into smart chunks, and indexes vectors in pgvector.',
  },
  {
    step: '03',
    title: 'Ask & Verify with Citations',
    description:
      'Ask questions in plain language. Claude synthesizes accurate answers backed by verifiable source cards.',
  },
];

const formats = [
  { name: 'PDF', detail: 'Page-aware extraction & citations', icon: FileText },
  { name: 'DOCX', detail: 'Word documents & policies', icon: FileText },
  { name: 'XLSX', detail: 'Multi-sheet Excel workbooks', icon: FileSpreadsheet },
  { name: 'CSV', detail: 'Structured tabular datasets', icon: FileSpreadsheet },
  { name: 'TXT', detail: 'Notes, logs & markdown', icon: FileText },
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
    q: 'Which AI models power DocMind?',
    a: 'DocMind uses Anthropic Claude for reasoning and response generation, paired with a dedicated local or compatible embedding provider for semantic vector search.',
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
        {/* 1. Hero Section */}
        <section className="relative overflow-hidden px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-gradient-to-b from-primary/10 via-secondary/10 to-transparent" />
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <Badge className="mb-5 px-3 py-1 text-xs font-semibold">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Dareem Document Intelligence Platform
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Your Documents Have Answers.{' '}
                <span className="bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
                  Let AI Find Them.
                </span>
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground sm:text-xl">
                Upload your documents, ask questions in natural language, and
                get intelligent answers backed by your own knowledge.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" asChild className="w-full sm:w-auto">
                  <Link href="/register">
                    Get Started Free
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

            {/* Product Dashboard Preview */}
            <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-border bg-card p-3 shadow-xl sm:p-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    DocMind AI Assistant — Company_Policies.pdf
                  </span>
                </div>
                <Badge variant="success">Indexed • 24 Pages</Badge>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div className="space-y-2 rounded-xl border border-border bg-background/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Selected Knowledge
                  </p>
                  <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-medium text-foreground">
                    <FileText className="h-4 w-4 text-primary" />
                    Company_Policies.pdf
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                    <FileSpreadsheet className="h-4 w-4" />
                    Q4_Financials.xlsx
                  </div>
                </div>
                <div className="space-y-3 rounded-xl border border-border bg-background/40 p-4 md:col-span-2">
                  <div className="ml-auto max-w-md rounded-2xl bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                    What is the company&apos;s annual leave policy?
                  </div>
                  <div className="space-y-2 rounded-2xl border border-border bg-card p-4 text-sm text-foreground">
                    <p>
                      Full-time employees are entitled to{' '}
                      <strong>20 days of paid annual leave</strong> per calendar
                      year, accruing monthly from the start date. Unused leave
                      up to 5 days may be carried forward with manager approval.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Badge variant="default">
                        Company_Policies.pdf — Page 12
                      </Badge>
                      <Badge variant="secondary">94.2% match</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Product Introduction */}
        <section className="border-y border-border bg-card/60 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Your Documents. Your Knowledge. One AI Assistant.
            </p>
            <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              Built for teams who need answers they can actually verify
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Stop digging through folders and 100-page PDFs. DocMind turns your
              workspace into an interactive, citation-backed knowledge engine.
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
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <Card key={feat.title} className="transition-shadow hover:shadow-md">
                    <CardContent className="p-6">
                      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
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
                From raw file upload to cited AI answers in three automated
                steps.
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border bg-card p-6"
                >
                  <span className="text-3xl font-extrabold text-primary/40">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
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
                Modular parsers extract clean text and metadata from the formats
                your organization already uses.
              </p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {formats.map((fmt) => {
                const Icon = fmt.icon;
                return (
                  <Card key={fmt.name}>
                    <CardContent className="flex flex-col items-center p-5 text-center">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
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
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Database className="h-5 w-5" />
                </div>
                <h3 className="text-2xl font-bold text-foreground">
                  AI-Powered Semantic Search
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Instead of brittle keyword matching, DocMind converts your
                  document chunks and questions into dense vector embeddings
                  stored in PostgreSQL with pgvector. Cosine similarity ranks
                  the most relevant passages before Claude synthesizes a
                  grounded response.
                </p>
                <ul className="mt-5 space-y-2 text-sm text-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Configurable chunk size &amp; overlap
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Similarity threshold filtering to reduce noise
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Page-level citation tracking
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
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
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Zero API keys exposed to the browser
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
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
          <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-primary to-primary-dark px-6 py-14 text-center text-white shadow-lg sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight">
              Ready to unlock the knowledge inside your documents?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/90 sm:text-base">
              Create your free Dareem DocMind workspace in seconds and ask your
              first document-grounded question today.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                variant="secondary"
                asChild
                className="bg-white text-primary-dark hover:bg-white/90"
              >
                <Link href="/register">Get Started Free</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="border-white/40 bg-transparent text-white hover:bg-white/10"
              >
                <Link href="/login">Sign In</Link>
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
