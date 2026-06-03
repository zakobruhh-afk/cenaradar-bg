import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;

function hasRealValue(value: string | undefined): value is string {
  if (!value) {
    return false;
  }

  const lower = value.toLowerCase();

  return !lower.includes("your-project") && !lower.includes("your-supabase") && !lower.includes("your_");
}

export function getSupabaseClient(): SupabaseClient | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!hasRealValue(supabaseUrl) || !hasRealValue(supabaseAnonKey)) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey);
  }

  return cachedClient;
}
