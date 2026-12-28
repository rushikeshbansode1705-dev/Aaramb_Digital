-- Run in the Neon SQL Editor. Safe to run again: it never deletes leads.
CREATE TABLE IF NOT EXISTS leads (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name       text NOT NULL,
  category   text NOT NULL,
  phone      text NOT NULL,
  scope      text NOT NULL
);

-- Set from the admin dashboard
ALTER TABLE leads ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'New'
  CHECK (status IN ('New', 'Qualified', 'Disqualified'));
ALTER TABLE leads ADD COLUMN IF NOT EXISTS remark text NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS folder text NOT NULL DEFAULT 'Leads'
  CHECK (folder IN ('Leads', 'Archive', 'Bin'));
