'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
export function usePolling<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function run() {
      try {
        const value = await load(controller.signal);
        if (!controller.signal.aborted) {
          setData(value);
          setError('');
        }
      } catch (e) {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : 'Ошибка загрузки');
      }
      if (!controller.signal.aborted) timer = setTimeout(run, 3500);
    }
    void run();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [load, version]);
  return { data, error, refresh };
}
export function useAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function act(fn: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка запроса');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { busy, error, act };
}
