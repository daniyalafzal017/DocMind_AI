import { ChatMode, LLMMessage } from '../types/ai.types';
import { buildDocumentQuestionPrompt } from '../prompts/document.prompt';
import { getSystemPromptForMode } from '../prompts/system.prompt';
import { tokenCounter } from './token-counter';

const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_TOKENS = 3000;

export const promptBuilder = {
  buildMessages(params: {
    question: string;
    contextBlock: string;
    history: LLMMessage[];
    mode: ChatMode;
  }): { systemPrompt: string; messages: LLMMessage[] } {
    const hasContext = params.contextBlock.trim().length > 0;
    const systemPrompt = getSystemPromptForMode(params.mode, hasContext);

    // Keep recent conversation turns within token budget
    const recentHistory = params.history.slice(-MAX_HISTORY_MESSAGES);
    const trimmedHistory: LLMMessage[] = [];
    let historyTokens = 0;

    for (let i = recentHistory.length - 1; i >= 0; i--) {
      const msg = recentHistory[i];
      const est = tokenCounter.estimateTokens(msg.content);
      if (historyTokens + est > MAX_HISTORY_TOKENS) break;
      trimmedHistory.unshift(msg);
      historyTokens += est;
    }

    const currentTurnContent = buildDocumentQuestionPrompt({
      question: params.question,
      contextBlock: params.contextBlock,
    });

    return {
      systemPrompt,
      messages: [
        ...trimmedHistory,
        {
          role: 'user',
          content: currentTurnContent,
        },
      ],
    };
  },
};
