import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase. Si las variables de entorno no estan configuradas,
 * retorna null y la capa de datos cae en almacenamiento en memoria.
 */
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url.includes("tu-proyecto")) {
    return null;
  }

  client = createClient(url, key, {
    auth: { persistSession: false },
  });
  return client;
}

export function isSupabaseConfigured(): boolean {
  return getSupabase() !== null;
}
