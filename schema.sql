-- Run once in the Neon SQL Editor.
CREATE TABLE IF NOT EXISTS leads (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name       text NOT NULL,
  category   text NOT NULL,
  phone      text NOT NULL,
  scope      text NOT NULL
);
