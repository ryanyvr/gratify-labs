export function requireSupabaseEnv(
  entries: readonly (readonly [string, string | undefined])[],
): string[] {
  const values: string[] = [];
  const missing: string[] = [];

  for (const [name, value] of entries) {
    const trimmed = value?.trim();
    if (!trimmed) {
      missing.push(name);
    } else {
      values.push(trimmed);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing Supabase environment variable(s): ${missing.join(", ")}. ` +
        "Set them in .env.local in the project root, then restart the app. " +
        "Get values from Supabase → Project Settings → API.",
    );
  }

  return values;
}
