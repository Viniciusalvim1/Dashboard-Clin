import { createClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase para uso apenas em API routes (servidor).
 * Usa SUPABASE_SERVICE_ROLE_KEY para ignorar RLS; o filtro por clinic_id garante o escopo.
 */
export function createSupabaseServerClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return null;
  }
  return createClient(url, key);
}
