import { Injectable } from '@nestjs/common';
import {
  ModelError,
  requestCompletion,
} from '@/integration/request-completion';
import { instructions, parseAnswer } from '@/integration/model-dialogue';
import type {
  CompletionResponse,
  ModelQuestion,
  ModelAnswer,
} from '@/integration/knowledge.types';

export abstract class KnowledgeModel {
  abstract readonly source: string | null;
  abstract generate(question: ModelQuestion): Promise<ModelAnswer | null>;
}

@Injectable()
export class DemoKnowledgeModel extends KnowledgeModel {
  readonly source = null;
  generate() {
    return Promise.resolve(null);
  }
}

@Injectable()
export class YandexKnowledgeModel extends KnowledgeModel {
  readonly source = 'YandexGPT';
  async generate(question: ModelQuestion) {
    if (!process.env.YANDEX_API_KEY || !process.env.YANDEX_MODEL_URI)
      throw new ModelError('MODEL_CONFIG');
    const payload = await requestCompletion<CompletionResponse>(
      process.env.YANDEX_API_URL ||
        'https://ai.api.cloud.yandex.net/foundationModels/v1/completion',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Api-Key ' + process.env.YANDEX_API_KEY,
          'x-data-logging-enabled': 'false',
        },
        body: JSON.stringify({
          modelUri: process.env.YANDEX_MODEL_URI,
          completionOptions: {
            stream: false,
            temperature: 0.3,
            maxTokens: '600',
          },
          messages: [
            { role: 'system', text: instructions },
            { role: 'user', text: JSON.stringify(question) },
          ],
          jsonObject: true,
        }),
      },
    );
    return parseAnswer(payload?.result?.alternatives?.[0]?.message?.text);
  }
}
