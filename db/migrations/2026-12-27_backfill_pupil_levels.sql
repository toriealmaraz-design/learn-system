-- Backfill onboarding level for pupils created with the old class-code flow (idempotent)
update pupil_accounts p
set level = c.level
from school_classes c
where p.class_id = c.id and (p.level is null or p.level = '');
