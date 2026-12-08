import { BookOpen, FileText, MessageSquare, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function HelpPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Help &amp; Support
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Quick guide to getting the most out of DocMind by Dareem.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4 text-primary" />
              1. Supported Formats
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Upload PDF, DOCX, TXT, CSV, or XLSX files up to 25 MB each. Once
            uploaded, DocMind automatically extracts text, chunks it, and
            indexes embeddings.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-primary" />
              2. Scoped Questions
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            In the AI Assistant, choose &ldquo;All Indexed Docs&rdquo; or click
            specific documents to narrow retrieval to just those files.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="h-4 w-4 text-primary" />
              3. Verifying Citations
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Every document-grounded answer includes source badges showing the
            document name and page number. Hover over a badge to preview the
            retrieved excerpt.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-primary" />
              4. Workspace Privacy
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Your uploaded files and conversations are isolated to your
            workspace. Deleting a document immediately removes its stored file
            and vector chunks.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
