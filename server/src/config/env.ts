import 'dotenv/config';

const isTest = process.env.NODE_ENV === 'test';

const resolvedSecretKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  (isTest ? 'sb_secret_test_key' : '');

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isTest,
  port: Number(process.env.PORT ?? 8080),
  webOrigin: process.env.WEB || true,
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
