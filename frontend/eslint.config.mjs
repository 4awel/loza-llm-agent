import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';
const config = [
  ...next,
  ...ts,
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^\\.{1,2}(/|$)',
              message: 'Используйте алиас @/ для внутренних импортов.',
            },
          ],
        },
      ],
    },
  },
  { ignores: ['.next/**', 'next-env.d.ts'] },
];
export default config;
