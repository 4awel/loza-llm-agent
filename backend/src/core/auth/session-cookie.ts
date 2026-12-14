import type { Request } from 'express';
export function cookie(req: Request) {
  return (
    req.headers.cookie?.match(
      /(?:^|;\s*)loza_session=([a-f0-9]{64})(?:;|$)/,
    )?.[1] ?? ''
  );
}
