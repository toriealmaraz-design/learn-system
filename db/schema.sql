-- Neon Postgres schema for Study Portal sync (optional cloud backup/multi-device)
-- Run this in the Neon SQL editor.

create table if not exists sync_snapshots (
  profile_id text primary key,
  nickname text not null default '',
  class_id text not null default '',
  payload jsonb not null,
  exported_at timestamptz not null,
  updated_at timestamptz not null default now()
);

create index if not exists sync_snapshots_updated_at_idx on sync_snapshots (updated_at desc);
