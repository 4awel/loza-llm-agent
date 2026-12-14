import { createServer, Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { GroqKnowledgeModel } from '@/integration/groq-knowledge.model';
import { YandexKnowledgeModel } from '@/integration/knowledge';

import { topics } from '@/integration/knowledge-base';
import { publicWords } from '@/core/use-case/chat/model-question';

describe('HTTP-адаптеры помощника', () => {
  const env = { ...process.env };
  let server: Server;
  let status: number;
  let payload: unknown;
  let requestBody: string;
  let requestPath: string | undefined;
  let authorization: string | undefined;
  beforeAll(async () => {
    server = createServer((req, res) => {
      requestPath = req.url;
      authorization = req.headers.authorization;
      requestBody = '';
      req.on('data', (chunk: Buffer) => {
        requestBody += chunk.toString();
      });
      req.on('end', () => {
        if (status === 0) return;
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(payload));
      });
    });
    await new Promise<void>((resolve) =>
      server.listen(0, '127.0.0.1', resolve),
    );
    const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
    process.env.LLM_URL = url + '/openai/v1/';
    process.env.LLM_MODEL = 'qwen/qwen3.8-27b';
    process.env.LLM_API_KEY = 'local-test';
    process.env.YANDEX_API_URL = url;
    process.env.YANDEX_MODEL_URI = 'test';
    process.env.YANDEX_API_KEY = 'local-test';
  });
  beforeEach(() => {
    status = 200;
    payload = {};
  });
  afterAll(async () => {
    process.env = env;
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });
  const groqResponse = (content: string) => ({
    choices: [{ message: { content }, finish_reason: 'stop' }],
  });
  const input = { question: 'как работает сервис', terms: ['сервис'] };
  const answer = {
    answer: 'Подарите лозу и передайте получателю ссылку для активации.',
    articles: ['gift', 'activation'],
  };
  it('получает текст Groq и несколько ссылок на справочник без отправки реквизитов', async () => {
    payload = groqResponse(JSON.stringify(answer));
    const text =
      'Как подарить и активировать сертификат? Денис, LZ-102, пароль qwerty.';
    const query = { question: publicWords(text), terms: topics(text) };
    expect(query.question).toBe('как подарить и активировать сертификат');
    expect(await new GroqKnowledgeModel().generate(query)).toEqual(answer);
    expect(requestPath).toBe('/openai/v1/chat/completions');
    expect(authorization).toBe('Bearer local-test');
    expect(JSON.parse(requestBody)).toMatchObject({
      model: 'qwen/qwen3.8-27b',
      reasoning_effort: 'none',
      messages: [
        { role: 'system' },
        { role: 'user', content: JSON.stringify(query) },
      ],
    });
    expect(requestBody).not.toMatch(/Денис|LZ-102|qwerty|local-test/);
  });
  it('различает беседу и отсутствие подтверждённых сведений', async () => {
    const model = new GroqKnowledgeModel();
    const greeting = {
      answer: 'Здравствуйте! Как я могу Вам помочь?',
      articles: [],
    };
    payload = groqResponse(JSON.stringify(greeting));
    expect(await model.generate({ question: 'привет', terms: [] })).toEqual(
      greeting,
    );
    payload = groqResponse(JSON.stringify({ answer: '', articles: [] }));
    expect(await model.generate(input)).toBeNull();
  });
  it.each([
    'не JSON',
    '{"answer":"Ответ","articles":["delete"]}',
    '{"answer":"Ответ","articles":["constructor"]}',
    '{"answer":"Ответ","articles":["gift","gift"]}',
    '{"answer":"Введите пароль","articles":[]}',
    '{"answer":"Заказ LZ-103 оплачен","articles":[]}',
    '{"answer":"Откройте https://example.com","articles":["service"]}',
    '{"articles":["gift"]}',
    '{}',
  ])('отклоняет ответ %s', async (content) => {
    payload = groqResponse(content);
    await expect(new GroqKnowledgeModel().generate(input)).rejects.toThrow(
      'MODEL_CONTRACT',
    );
  });
  it.each([
    [401, 'MODEL_AUTH'],
    [403, 'MODEL_AUTH'],
    [429, 'MODEL_LIMIT'],
    [503, 'MODEL_UNAVAILABLE'],
  ] as const)('обрабатывает HTTP %i', async (code, reason) => {
    status = code;
    await expect(new GroqKnowledgeModel().generate(input)).rejects.toThrow(
      reason,
    );
  });
  it('ограничивает время ожидания Groq', async () => {
    status = 0;
    await expect(new GroqKnowledgeModel().generate(input)).rejects.toThrow(
      'MODEL_TIMEOUT',
    );
  }, 10000);
  it('получает текст YandexGPT и проверяет тот же контракт', async () => {
    payload = {
      result: { alternatives: [{ message: { text: JSON.stringify(answer) } }] },
    };
    const model = new YandexKnowledgeModel();
    expect(await model.generate(input)).toEqual(answer);
    expect(authorization).toBe('Api-Key local-test');
    expect(JSON.parse(requestBody)).toMatchObject({
      jsonObject: true,
      messages: [
        { role: 'system' },
        { role: 'user', text: JSON.stringify(input) },
      ],
    });
    payload = { result: { alternatives: [{ message: { text: 'service' } }] } };
    await expect(model.generate(input)).rejects.toThrow('MODEL_CONTRACT');
  });
});
