import { createClient } from "@supabase/supabase-js";

import { requireSupabaseEnv } from "@/lib/supabase/env";

export function createServiceRoleClient() {
  const [supabaseUrl, serviceRoleKey] = requireSupabaseEnv([
    ["NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL],
    ["SUPABASE_SERVICE_ROLE_KEY", process.env.SUPABASE_SERVICE_ROLE_KEY],
  ]);

  return createClient(supabaseUrl, serviceRoleKey);
}
