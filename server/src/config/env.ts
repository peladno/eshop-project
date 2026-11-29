import 'dotenv/config';

const isTest = process.env.NODE_ENV === 'test';

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isTest,
  port: Number(process.env.PORT ?? 8080),
  webOrigin: process.env.WEB || true,
  supabaseUrl:
    process.env.SUPABASE_URL ??
    (isTest ? 'https://test-project.supabase.co' : ''),
  supabaseServiceRoleKey:
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    (isTest ? 'test-service-role-key' : ''),
  jwtSecret:
    process.env.JWT_SECRET ?? (isTest ? 'test-jwt-secret-key' : ''),
  smtpEmail: process.env.EMAIL ?? '',
  smtpPass: process.env.EMAILPASS ?? '',
} as const;

export function assertRequiredEnv(): void {
  const missing: string[] = [];
  if (!env.supabaseUrl) missing.push('SUPABASE_URL');
  if (!env.supabaseServiceRoleKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (!env.jwtSecret) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    throw new Error(
      `Missing required server environment variables: ${missing.join(', ')}`
    );
  }
}
