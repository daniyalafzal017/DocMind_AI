import { modelFactory } from '../providers/model.factory';
import {
  SUMMARIZATION_SYSTEM_PROMPT,
  buildSummarizationPrompt,
} from '../prompts/summarization.prompt';
import { tokenCounter } from '../utils/token-counter';

export const documentSummaryService = {
  async summarize(documentName: string, content: string): Promise<string> {
    const bounded = tokenCounter.truncateToTokenBudget(content, 6000);
    const llm = modelFactory.getLLMProvider();
    const result = await llm.generate({
      systemPrompt: SUMMARIZATION_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: buildSummarizationPrompt(documentName, bounded),
        },
      ],
      maxTokens: 1024,
      temperature: 0.2,
    });
    return result.text;
  },
};
