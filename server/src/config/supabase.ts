import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from './env.js';
import type { Database } from '../types/database.types.js';

let clientInstance: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!clientInstance) {
    if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
      throw new Error(
        'Supabase client requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'
      );
    }
    clientInstance = createClient<Database>(
      env.supabaseUrl,
      env.supabaseServiceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  }
  return clientInstance;
}
