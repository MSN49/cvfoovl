CREATE TABLE public.pauli_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  test_type text NOT NULL DEFAULT 'pauli',
  difficulty text NOT NULL DEFAULT 'menengah',
  duration_seconds integer NOT NULL DEFAULT 300,
  numbers jsonb NOT NULL DEFAULT '[]'::jsonb,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'in_progress',
  started_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '5 minutes'),
  finished_at timestamptz,
  total_questions integer NOT NULL DEFAULT 0,
  answered_count integer,
  correct_count integer,
  wrong_count integer,
  unanswered_count integer,
  accuracy numeric,
  speed numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pauli_sessions TO authenticated;
GRANT ALL ON public.pauli_sessions TO service_role;

ALTER TABLE public.pauli_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY pauli_owner_all ON public.pauli_sessions FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY pauli_admin_read ON public.pauli_sessions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'::app_role));

CREATE INDEX pauli_sessions_user_idx ON public.pauli_sessions (user_id, created_at DESC);