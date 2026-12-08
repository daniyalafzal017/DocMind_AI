/**
 * Lightweight token estimator (~4 characters per token for English prose)
 * used for context window budgeting before calling Claude.
 */
export const tokenCounter = {
  estimateTokens(text: string): number {
    if (!text) return 0;
    return Math.ceil(text.length / 4);
  },

  truncateToTokenBudget(text: string, maxTokens: number): string {
    const maxChars = maxTokens * 4;
    if (text.length <= maxChars) return text;
    return `${text.slice(0, maxChars)}...`;
  },
};
