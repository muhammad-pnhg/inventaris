import { createClient } from "@supabase/supabase-js";

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !url.startsWith("https://") || url.includes("your-project-id")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL belum benar. Formatnya harus seperti https://project-id.supabase.co tanpa /rest/v1/.");
  }

  if (!anonKey || anonKey.includes("your-anon-key")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY masih placeholder. Isi dengan anon public key asli dari Supabase.");
  }

  if (!serviceKey || serviceKey.includes("your-service-role-key")) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY masih placeholder. Isi dengan service_role key asli dari Supabase.");
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
