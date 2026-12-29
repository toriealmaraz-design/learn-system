-- Optional anonymous read-only share codes for learner progress.
-- A learner (or admin) can create a short code that lets anyone with the
-- code view a read-only progress summary. Codes can be revoked by deleting
-- the row. Local learning remains independent of this Neon extension.
create table if not exists study_share_codes (
  code text primary key,
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
create index if not exists study_share_codes_pupil_idx on study_share_codes(pupil_id);
