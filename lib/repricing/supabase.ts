import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** PostgREST errors are plain objects; throwing them breaks Next.js error UI. */
export function assertNoSupabaseError(
  error: { message?: string; details?: string | null; hint?: string | null; code?: string } | null,
  context: string,
): asserts error is null {
  if (!error) return;
  const parts = [error.message, error.details, error.hint].filter((v): v is string => Boolean(v));
  const tail = parts.length > 0 ? parts.join(" — ") : error.code ?? "unknown error";
  throw new Error(`${context}: ${tail}`, { cause: error });
}

/**
 * Repricing uses the Supabase URL plus the server-only
 * `SUPABASE_SERVICE_ROLE_KEY`, which bypasses RLS.
 *
 * If you see **Invalid API key**, the key does not match `NEXT_PUBLIC_SUPABASE_URL`
 * (wrong project, typo, or stale paste). Fix the service-role key in Supabase →
 * Project Settings → API. Never expose this key to the browser.
 *
 * Lazy singleton — avoids calling createClient at module load time (which breaks
 * `next build` when env vars are not available during route analysis).
 */
export function getRepricingSupabase(): SupabaseClient {
  if (client) {
    return client;
  }
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceKey) {
    const missing: string[] = [];
    if (!supabaseUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!serviceKey) missing.push("SUPABASE_SERVICE_ROLE_KEY");
    throw new Error(
      `Missing Supabase env for repricing (${missing.join(", ")}). ` +
        "Repricing requires the server-only SUPABASE_SERVICE_ROLE_KEY; " +
        "never expose it to the browser. Add the values to .env.local in the project root, " +
        "then restart `npm run dev`. " +
        "Get values from Supabase → Project Settings → API.",
    );
  }
  client = createClient(supabaseUrl, serviceKey);
  return client;
}
