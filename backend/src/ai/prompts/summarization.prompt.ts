export const SUMMARIZATION_SYSTEM_PROMPT = `You are DocMind by Dareem. Summarize the provided document excerpts accurately and concisely.
Highlight key topics, main findings, and important figures without inventing any information not present in the text.`;

export function buildSummarizationPrompt(documentName: string, content: string): string {
  return `Summarize the following document "${documentName}":

<document_content>
${content}
</document_content>

Provide:
1. A 2-3 sentence executive summary.
2. Key takeaways (bullet points).
3. Notable entities, dates, or figures mentioned.`;
}
