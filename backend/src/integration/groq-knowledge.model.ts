import { Injectable } from '@nestjs/common';
import { KnowledgeModel } from '@/integration/knowledge';
import { instructions, parseAnswer } from '@/integration/model-dialogue';
import type {
  GroqCompletion,
  ModelQuestion,
} from '@/integration/knowledge.types';
import {
  ModelError,
  requestCompletion,
} from '@/integration/request-completion';

@Injectable()
export class GroqKnowledgeModel extends KnowledgeModel {
  readonly source = 'Groq · ' + (process.env.LLM_MODEL || 'модель не указана');

  async generate(question: ModelQuestion) {
    const { LLM_MODEL, LLM_URL, LLM_API_KEY } = process.env;
    if (!LLM_MODEL || !LLM_URL || !LLM_API_KEY)
      throw new ModelError('MODEL_CONFIG');
    const response = await requestCompletion<GroqCompletion>(
      LLM_URL.replace(/\/+$/, '') + '/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + LLM_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: LLM_MODEL,
          messages: [
            { role: 'system', content: instructions },
            { role: 'user', content: JSON.stringify(question) },
          ],
          response_format: { type: 'json_object' },
          ...(LLM_MODEL === 'qwen/qwen3.8-27b' && { reasoning_effort: 'none' }),
          temperature: 0.3,
          max_completion_tokens: 600,
        }),
      },
    );
    const choice = response?.choices?.[0];
    if (choice?.finish_reason !== 'stop')
      throw new ModelError('MODEL_CONTRACT');
    return parseAnswer(choice.message?.content);
  }
}
