import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { NestFactory } from '@nestjs/core';
import { KnowledgeModule } from '@/integration/knowledge.module';
import { KnowledgeModel } from '@/integration/knowledge';
import { ModelError } from '@/integration/request-completion';

async function check() {
  if (existsSync('.env')) loadEnvFile('.env');
  const app = await NestFactory.createApplicationContext(KnowledgeModule, {
    logger: false,
    abortOnError: false,
  });
  try {
    const model = app.get(KnowledgeModel);
    if (!model.source) throw new ModelError('MODEL_CONFIG');
    const result = await model.generate({
      question:
        'объясни простыми словами как подарить и активировать сертификат',
      terms: ['подарок', 'активация'],
    });
    if (!result?.articles.length) throw new ModelError('MODEL_CONTRACT');
    console.info(model.source, '·', result.articles.join(', '));
    console.info(result.answer);
  } finally {
    await app.close();
  }
}

void check().catch((error: unknown) => {
  console.error(
    'Нет подтверждённого ответа ИИ ·',
    error instanceof ModelError ? error.code : 'MODEL_UNAVAILABLE',
  );
  process.exitCode = 1;
});
