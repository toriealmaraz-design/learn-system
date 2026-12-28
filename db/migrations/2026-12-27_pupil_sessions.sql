-- Persistent pupil sessions across browser closes (idempotent)
create table if not exists pupil_sessions (
  token_hash text primary key,
  pupil_id text not null references pupil_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists pupil_sessions_pupil_idx on pupil_sessions (pupil_id, expires_at desc);
create index if not exists pupil_sessions_expires_idx on pupil_sessions (expires_at);
