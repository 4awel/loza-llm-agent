import { execFileSync } from 'node:child_process';
import { accessSync, writeFileSync } from 'node:fs';

const backend = process.env.BACKEND_URL?.trim();
if (!backend) {
  throw new Error(
    'Set BACKEND_URL in Netlify for the Builds scope, then redeploy.',
  );
}
const url = new URL(backend);
if (
  url.protocol !== 'https:' ||
  ![url.origin, url.origin + '/'].includes(backend)
) {
  throw new Error(
    'BACKEND_URL must be an HTTPS origin without a path, credentials or query.',
  );
}

execFileSync('npm', ['run', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, LOZA_STATIC_EXPORT: '1' },
});
accessSync('out/index.html');
accessSync('out/email/index.html');
writeFileSync('out/_redirects', '/api/*  ' + url.origin + '/:splat  200\n');
