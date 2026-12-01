/*
  # Rename subscription plan identifiers from (free, pro, ultra) to (free, plus, pro)

  1. Drop existing CHECK constraint on `public.profiles(plan)`
  2. Atomically migrate `profiles.plan` and `subscriptions.plan_name`:
     - 'pro'   -> 'plus'
     - 'ultra' -> 'pro'
  3. Add updated `CHECK (plan IN ('free', 'plus', 'pro'))` constraint
*/

BEGIN;

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT c.conname
    FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    JOIN pg_namespace n ON t.relnamespace = n.oid
    WHERE n.nspname = 'public'
      AND t.relname = 'profiles'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ~* '\yplan\y'
  LOOP
    EXECUTE format('ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS %I', r.conname);
  END LOOP;
END $$;

UPDATE public.profiles
SET plan = CASE plan
  WHEN 'pro' THEN 'plus'
  WHEN 'ultra' THEN 'pro'
  ELSE plan
END
WHERE plan IN ('pro', 'ultra');

UPDATE public.subscriptions
SET plan_name = CASE plan_name
  WHEN 'pro' THEN 'plus'
  WHEN 'ultra' THEN 'pro'
  ELSE plan_name
END
WHERE plan_name IN ('pro', 'ultra');

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_plan_check
  CHECK (plan IN ('free', 'plus', 'pro'));

COMMIT;
