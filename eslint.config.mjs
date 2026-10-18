import nextConfig from 'eslint-config-next';

const config = [
  { ignores: ['.agents/**', '.next/**', 'node_modules/**', 'docs/**', 'public/**', 'next-env.d.ts'] },
  ...nextConfig,
];

export default config;
