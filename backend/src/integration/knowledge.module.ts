import { Module } from '@nestjs/common';

import {
  KnowledgeModel,
  DemoKnowledgeModel,
  YandexKnowledgeModel,
} from '@/integration/knowledge';
import { GroqKnowledgeModel } from '@/integration/groq-knowledge.model';

@Module({
  providers: [
    {
      provide: KnowledgeModel,
      useFactory: () => {
        switch (process.env.LLM_MODE) {
          case 'groq':
            return new GroqKnowledgeModel();
          case 'yandex':
            return new YandexKnowledgeModel();
          case 'demo':
          case undefined:
            return new DemoKnowledgeModel();
          default:
            throw new Error('Unsupported LLM_MODE');
        }
      },
    },
  ],
  exports: [KnowledgeModel],
})
export class KnowledgeModule {}
