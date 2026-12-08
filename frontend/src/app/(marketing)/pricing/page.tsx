import { Check } from 'lucide-react';
import Link from 'next/link';
import { MarketingFooter } from '@/components/layout/marketing-footer';
import { MarketingHeader } from '@/components/layout/marketing-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const tiers = [
  {
    name: 'Starter',
    price: '$0',
    description: 'For individuals exploring AI document intelligence.',
    features: [
      'Personal workspace',
      'PDF, DOCX, TXT, CSV & XLSX support',
      'Semantic search & cited answers',
      'Light & dark mode',
    ],
    cta: 'Sign In to Workspace',
    href: '/login',
  },
  {
    name: 'Pro Team',
    price: '$29',
    description: 'For growing teams managing larger knowledge bases.',
    features: [
      'Expanded document storage',
      'Priority indexing queue',
      'Workspace analytics & activity logs',
      'Configurable RAG retrieval settings',
    ],
    cta: 'Sign In to Workspace',
    href: '/login',
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MarketingHeader />
      <main className="mx-auto flex-1 max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Simple, Transparent Plans
          </h1>
          <p className="mt-3 text-muted-foreground">
            Start free and scale your document intelligence workspace as your
            team grows.
          </p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {tiers.map((tier) => (
            <Card key={tier.name}>
              <CardHeader>
                <CardTitle className="text-xl">{tier.name}</CardTitle>
                <p className="text-3xl font-extrabold text-foreground">
                  {tier.price}
                  <span className="text-sm font-normal text-muted-foreground">
                    /month
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {tier.description}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2 text-sm">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild className="w-full">
                  <Link href={tier.href}>{tier.cta}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
