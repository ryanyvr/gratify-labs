import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { ORG_ID } from "./constants";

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
 * Repricing uses the Supabase URL plus a key, in this order:
 * 1. `SUPABASE_SERVICE_ROLE_KEY` (server-only; bypasses RLS) when set and non-empty
 * 2. Otherwise `NEXT_PUBLIC_SUPABASE_ANON_KEY`
 *
 * If you see **Invalid API key**, the key does not match `NEXT_PUBLIC_SUPABASE_URL`
 * (wrong project, typo, or stale paste). Fix the key in Supabase → Project Settings → API,
 * or remove `SUPABASE_SERVICE_ROLE_KEY` from `.env.local` so the anon key is used instead.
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
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const supabaseKey = serviceKey || anonKey;

  if (!supabaseUrl || !supabaseKey) {
    const missing: string[] = [];
    if (!supabaseUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!serviceKey && !anonKey) {
      missing.push("SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY");
    } else if (!supabaseKey) {
      missing.push("SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY (empty value)");
    }
    throw new Error(
      `Missing Supabase env for repricing (${missing.join(", ")}). ` +
        "Add them to .env.local in the project root, then restart `npm run dev`. " +
        "Get values from Supabase → Project Settings → API.",
    );
  }
  client = createClient(supabaseUrl, supabaseKey);
  return client;
}

export interface OrgQueryOptions {
  /** PostgREST select list; defaults to every column. */
  select?: string;
  /** Extra equality filters applied on top of the org scope. */
  filters?: Record<string, string | number>;
  orderBy?: { column: string; ascending?: boolean };
}

/** Org-scoped select builder — every repricing view is keyed by `org_id`. */
export function orgQuery(table: string, options: Omit<OrgQueryOptions, "orderBy"> = {}) {
  let query = getRepricingSupabase()
    .from(table)
    .select(options.select ?? "*")
    .eq("org_id", ORG_ID);

  for (const [column, value] of Object.entries(options.filters ?? {})) {
    query = query.eq(column, value);
  }

  return query;
}

export async function fetchOrgRows<T>(
  table: string,
  context: string,
  { orderBy, ...queryOptions }: OrgQueryOptions = {},
): Promise<T[]> {
  const query = orgQuery(table, queryOptions);
  const { data, error } = await (orderBy
    ? query.order(orderBy.column, { ascending: orderBy.ascending ?? true })
    : query);
  assertNoSupabaseError(error, context);
  return (data ?? []) as T[];
}

/** Single org-scoped row; throws with `context` when the row is missing. */
export async function fetchOrgRow<T>(
  table: string,
  context: string,
  options: Omit<OrgQueryOptions, "orderBy"> = {},
): Promise<T> {
  const { data, error } = await orgQuery(table, options).single();
  assertNoSupabaseError(error, context);
  if (!data) {
    throw new Error(`${context}: no matching row`);
  }
  return data as T;
}
