-- Включает Row-Level Security (RLS) на всех таблицах в схеме public.
-- Закрывает публичный доступ через PostgREST API (anon), не затрагивая Prisma (подключение владельца БД обходит RLS).
-- Для таблиц, используемых в Supabase Realtime (lib/useCrmRealtime.ts), разрешает SELECT только авторизованным пользователям CRM (authenticated).

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', r.tablename);
  END LOOP;
END
$$;

-- Политики чтения только для авторизованных пользователей CRM (для Realtime-уведомлений в админке)
DROP POLICY IF EXISTS "Allow authenticated realtime read on Lead" ON public."Lead";
CREATE POLICY "Allow authenticated realtime read on Lead"
  ON public."Lead"
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow authenticated realtime read on DbTransaction" ON public."DbTransaction";
CREATE POLICY "Allow authenticated realtime read on DbTransaction"
  ON public."DbTransaction"
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow authenticated realtime read on Project" ON public."Project";
CREATE POLICY "Allow authenticated realtime read on Project"
  ON public."Project"
  FOR SELECT
  TO authenticated
  USING (true);
