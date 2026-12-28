-- Phase 1 (security hardening): explicit admin role.
-- Review before running. Do NOT run against production without approval/backup.
-- Safe to run once; checks for column existence.

alter table parent_accounts
  add column if not exists role text not null default 'admin';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'parent_accounts_role_check'
  ) then
    alter table parent_accounts
      add constraint parent_accounts_role_check check (role in ('admin'));
  end if;
end $$;

-- Existing accounts are kept (no deletions). Review them before choosing sole admin:
-- select id, email, role, created_at, last_login_at from parent_accounts order by created_at asc;
