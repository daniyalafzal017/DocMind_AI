import { MarketingFooter } from '@/components/layout/marketing-footer';
import { MarketingHeader } from '@/components/layout/marketing-header';
import { Card, CardContent } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MarketingHeader />
      <main className="mx-auto flex-1 max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          About Dareem &amp; DocMind
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Dareem builds practical, trustworthy AI software that helps teams
          turn static files into living, searchable knowledge.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-foreground">
                Our Mission
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                General-purpose chatbots guess when they don&apos;t know. DocMind
                is engineered to stay grounded in your actual documents and
                always show its sources.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-foreground">
                Architecture Principles
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Strict workspace isolation, modular document parsers, dedicated
                vector embeddings with pgvector, and streaming Claude responses.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
