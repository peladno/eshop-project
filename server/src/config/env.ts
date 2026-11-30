import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

const modeEnvPath = path.resolve(process.cwd(), `.env.${nodeEnv}`);
if (fs.existsSync(modeEnvPath)) {
  dotenv.config({ path: modeEnvPath });
}
dotenv.config();

const DEFAULT_PROD_ORIGINS = [
  'https://eshop-project-29f5e.web.app',
  'https://eshop-project-29f5e.firebaseapp.com',
];

const DEFAULT_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
];

export function parseAllowedOrigins(
  rawOrigin: string | undefined,
  prodMode: boolean
): string[] {
  const configured = (rawOrigin ?? '')
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(
      (item) =>
        Boolean(item) && !item.includes('your-production-frontend.com')
    );

  const defaults = prodMode ? DEFAULT_PROD_ORIGINS : DEFAULT_DEV_ORIGINS;
  return [...new Set([...defaults, ...configured])];
}

const resolvedSecretKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  (isTest ? 'sb_secret_test_key' : '');

export const env = {
  nodeEnv,
  isProduction,
  isTest,
  host: process.env.HOST || '0.0.0.0',
  port: Number(process.env.PORT ?? 8080),
  serverPublicUrl: isProduction
    ? process.env.SERVER_URL_PROD || ''
    : process.env.SERVER_URL_DEV || `http://localhost:${process.env.PORT ?? 8080}`,
  webOrigin: parseAllowedOrigins(
    isProduction
      ? process.env.WEB_PROD || process.env.WEB
      : process.env.WEB_DEV || process.env.WEB,
    isProduction
  ),
  supabaseUrl:
    process.env.SUPABASE_URL ||
    (isTest ? 'https://test-project.supabase.co' : ''),
  supabasePublishableKey: process.env.SUPABASE_PUBLISHABLE_KEY ?? '',
  supabaseSecretKey: resolvedSecretKey,
  supabaseJwksUrl: process.env.SUPABASE_JWKS_URL ?? '',
  jwtSecret:
    process.env.JWT_SECRET || (isTest ? 'test-jwt-secret-key' : ''),
  smtpEmail: process.env.EMAIL ?? '',
  smtpPass: process.env.EMAILPASS ?? '',
} as const;

export function assertRequiredEnv(): void {
  const missing: string[] = [];
  if (!env.supabaseUrl) missing.push('SUPABASE_URL');
  if (!env.supabaseSecretKey) missing.push('SUPABASE_SECRET_KEY');
  if (!env.jwtSecret) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    throw new Error(
      `Missing required server environment variables: ${missing.join(', ')}`
    );
  }
}
