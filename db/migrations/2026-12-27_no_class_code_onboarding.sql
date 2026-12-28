-- No-class-code onboarding migration (idempotent)
alter table pupil_accounts add column if not exists level text;
alter table pupil_accounts add column if not exists onboarding_subjects text not null default '';
alter table pupil_accounts add column if not exists goal text not null default '';
