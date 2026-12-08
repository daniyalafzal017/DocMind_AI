import { ragPipeline, RagQueryInput, RagResult } from '../rag/rag.pipeline';

export const questionAnsweringService = {
  async answer(input: RagQueryInput): Promise<RagResult> {
    return ragPipeline.execute(input);
  },
};
