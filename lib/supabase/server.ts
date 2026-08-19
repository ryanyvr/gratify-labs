import "server-only";

import { createClient } from "@supabase/supabase-js";

export function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const missing: string[] = [];

  if (!supabaseUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!serviceKey) missing.push("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      `Missing Supabase env for service-role client (${missing.join(", ")}). ` +
        "Set the values in .env.local in the project root, then restart `npm run dev`. " +
        "Get them from Supabase → Project Settings → API. Never expose the service-role key to the browser.",
    );
  }

  return createClient(supabaseUrl, serviceKey);
}
