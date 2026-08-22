CREATE TABLE public.psikotes_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL DEFAULT 'numerik',
  test_name text NOT NULL DEFAULT 'Tes Kemampuan Numerik',
  total_questions integer NOT NULL DEFAULT 50,
  duration_seconds integer NOT NULL DEFAULT 3000,
  started_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '50 minutes'),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'in_progress',
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  score integer,
  correct_count integer,
  wrong_count integer,
  unanswered_count integer,
  time_used_seconds integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.psikotes_attempts TO authenticated;
GRANT ALL ON public.psikotes_attempts TO service_role;

ALTER TABLE public.psikotes_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY psikotes_owner_all ON public.psikotes_attempts FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY psikotes_admin_read ON public.psikotes_attempts FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'::app_role));

CREATE INDEX psikotes_attempts_user_idx ON public.psikotes_attempts (user_id, created_at DESC);