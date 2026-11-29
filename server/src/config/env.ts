import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

// Load `.env.<NODE_ENV>` first if present (e.g. `.env.production`), then fallback `.env`
const modeEnvPath = path.resolve(process.cwd(), `.env.${nodeEnv}`);
if (fs.existsSync(modeEnvPath)) {
  dotenv.config({ path: modeEnvPath });
}
dotenv.config();

function resolveAllowedOrigins(): string | string[] | boolean {
  const rawOrigin = isProduction
    ? process.env.WEB_PROD || process.env.WEB
    : process.env.WEB_DEV || process.env.WEB || 'http://localhost:5173';

  if (!rawOrigin) {
    return !isProduction;
  }

  const origins = rawOrigin
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return origins.length === 1 ? origins[0] : origins;
}

const resolvedSecretKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  (isTest ? 'sb_secret_test_key' : '');

export const env = {
  nodeEnv,
  isProduction,
  isTest,
  host: process.env.HOST || (isProduction ? '0.0.0.0' : 'localhost'),
  port: Number(process.env.PORT ?? 8080),
  serverPublicUrl: isProduction
    ? process.env.SERVER_URL_PROD || ''
    : process.env.SERVER_URL_DEV || `http://localhost:${process.env.PORT ?? 8080}`,
  webOrigin: resolveAllowedOrigins(),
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
