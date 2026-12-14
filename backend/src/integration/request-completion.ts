import type { ModelFailure } from '@/integration/knowledge.types';

export class ModelError extends Error {
  constructor(readonly code: ModelFailure) {
    super(code);
  }
}

export async function requestCompletion<T>(
  url: string,
  options: RequestInit,
): Promise<T> {
  const signal = AbortSignal.timeout(6000);
  try {
    const response = await fetch(url, {
      ...options,
      signal,
      redirect: 'error',
    });
    if (response.status === 401 || response.status === 403)
      throw new ModelError('MODEL_AUTH');
    if (response.status === 429) throw new ModelError('MODEL_LIMIT');
    if (!response.ok) throw new ModelError('MODEL_UNAVAILABLE');
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ModelError) throw error;
    if (signal.aborted) throw new ModelError('MODEL_TIMEOUT');
    if (error instanceof SyntaxError) throw new ModelError('MODEL_CONTRACT');
    throw new ModelError('MODEL_UNAVAILABLE');
  }
}
