CREATE TABLE IF NOT EXISTS public.rooms (
  code text PRIMARY KEY,
  state jsonb NOT NULL,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS rooms_expires_at_idx
  ON public.rooms (expires_at);
