import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT ?? 3001),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  blockPrivateHosts: process.env.BLOCK_PRIVATE_HOSTS === 'true',
  enableDemoAgent: process.env.ENABLE_DEMO_AGENT !== 'false',
  maxResponseChars: 1_000_000,
};
