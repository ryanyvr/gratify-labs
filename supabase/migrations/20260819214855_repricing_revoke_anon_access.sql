-- Lock down repricing data because the schema spec's "RLS not enabled" note is superseded.
-- Repricing uses the server-only service-role key, while anon/authenticated access must be denied.

DO $$
DECLARE
  object_name text;
BEGIN
  FOR object_name IN
    SELECT c.relname
    FROM pg_class AS c
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = ANY (
        ARRAY[
          'partner_config',
          'merchant_config',
          'transactions',
          'network_fees',
          'mv_monthly_summary',
          'mv_portfolio_summary',
          'mv_fee_decomposition',
          'mv_network_fee_summary',
          'mv_partner_summary'
        ]::text[]
      )
      AND c.relkind IN ('r', 'p', 'm')
  LOOP
    EXECUTE format(
      'REVOKE ALL PRIVILEGES ON TABLE %I.%I FROM anon, authenticated',
      'public',
      object_name
    );
  END LOOP;

  FOR object_name IN
    SELECT c.relname
    FROM pg_class AS c
    JOIN pg_namespace AS n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = ANY (
        ARRAY[
          'partner_config',
          'merchant_config',
          'transactions',
          'network_fees'
        ]::text[]
      )
      AND c.relkind IN ('r', 'p')
  LOOP
    EXECUTE format(
      'ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY',
      'public',
      object_name
    );
  END LOOP;
END
$$;
