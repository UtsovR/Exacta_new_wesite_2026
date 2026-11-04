begin;

create temp table phase17_results (
  check_name text primary key,
  ok boolean not null,
  detail text not null
) on commit drop;
grant all on table phase17_results to anon, authenticated;

create temp table phase17_ids (
  project_id uuid,
  asset_id uuid,
  team_id uuid,
  content_id uuid
) on commit drop;
grant all on table phase17_ids to anon, authenticated;
insert into phase17_ids default values;

insert into phase17_results (check_name, ok, detail)
select
  'active_super_admin_profile_exists',
  count(*) = 1,
  'active_super_admin_profiles=' || count(*)::text
from public.profiles
where role = 'super_admin'
  and is_active = true;

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claim.role', 'anon', true);
with updated as (
  update public.site_settings
  set company_name = company_name
  where settings_key = 'primary'
  returning id
)
insert into phase17_results (check_name, ok, detail)
select
  'anon_cannot_update_settings',
  count(*) = 0,
  'rows_updated=' || count(*)::text
from updated;
reset role;

select set_config(
  'request.jwt.claim.sub',
  (
    select id::text
    from public.profiles
    where role = 'super_admin'
      and is_active = true
    order by created_at asc
    limit 1
  ),
  true
);
select set_config('request.jwt.claim.role', 'authenticated', true);
set local role authenticated;

insert into phase17_results (check_name, ok, detail)
select
  'simulated_account_is_super_admin',
  public.current_admin_role() = 'super_admin'::public.admin_role
    and public.is_active_admin(),
  'current_admin_role=' || coalesce(public.current_admin_role()::text, 'null');

with inserted as (
  insert into public.portfolio_projects (
    title,
    slug,
    client_name,
    industry,
    summary,
    challenge,
    solution,
    deliverables,
    results,
    cover_asset_url,
    website_url,
    is_featured,
    is_published,
    completed_at
  )
  values (
    'Phase 17 Rollback Project',
    'phase-17-rollback-project-' || substr(md5(clock_timestamp()::text), 1, 10),
    'Phase 17 Test Client',
    'Validation',
    'Rollback-only portfolio validation.',
    'Validate RLS-backed project creation.',
    'Create a transaction-scoped project and roll it back.',
    '["CMS validation","Rollback safety"]'::jsonb,
    'Project create action can persist when executed by a super admin.',
    'https://example.com/phase17-cover.webp',
    'https://example.com',
    true,
    true,
    '2026-07-18'::date
  )
  returning id
),
stored as (
  update phase17_ids
  set project_id = inserted.id
  from inserted
  returning phase17_ids.project_id
)
insert into phase17_results (check_name, ok, detail)
select
  'portfolio_create',
  count(*) = 1,
  'rows_inserted=' || count(*)::text
from stored;

with updated as (
  update public.portfolio_projects
  set is_featured = false,
      is_published = false,
      summary = 'Rollback-only portfolio edit validation.'
  where id = (select project_id from phase17_ids limit 1)
  returning id, is_featured, is_published
)
insert into phase17_results (check_name, ok, detail)
select
  'portfolio_edit_flags',
  count(*) = 1 and bool_and(not is_featured and not is_published),
  'rows_updated=' || count(*)::text
from updated;

with inserted as (
  insert into public.portfolio_assets (
    project_id,
    cloudinary_public_id,
    asset_type,
    alt_text,
    caption,
    display_order
  )
  select
    project_id,
    'phase17/rollback-validation',
    'image'::public.media_asset_type,
    'Phase 17 rollback validation image',
    'Rollback media metadata',
    1
  from phase17_ids
  returning id
),
stored as (
  update phase17_ids
  set asset_id = inserted.id
  from inserted
  returning phase17_ids.asset_id
)
insert into phase17_results (check_name, ok, detail)
select
  'portfolio_media_metadata_create',
  count(*) = 1,
  'rows_inserted=' || count(*)::text
from stored;

with inserted as (
  insert into public.team_members (
    full_name,
    designation,
    biography,
    expertise,
    photo_url,
    portfolio_url,
    display_order,
    is_active
  )
  values (
    'Phase 17 Rollback Member',
    'Validation Role',
    'Rollback-only team member validation.',
    array['CMS validation', 'Rollback safety'],
    'https://example.com/phase17-team.webp',
    'https://example.com/phase17-team',
    999,
    true
  )
  returning id
),
stored as (
  update phase17_ids
  set team_id = inserted.id
  from inserted
  returning phase17_ids.team_id
)
insert into phase17_results (check_name, ok, detail)
select
  'team_create',
  count(*) = 1,
  'rows_inserted=' || count(*)::text
from stored;

with updated as (
  update public.team_members
  set is_active = false,
      display_order = 1000
  where id = (select team_id from phase17_ids limit 1)
  returning id, is_active, display_order
)
insert into phase17_results (check_name, ok, detail)
select
  'team_update_active_and_order',
  count(*) = 1 and bool_and(not is_active and display_order = 1000),
  'rows_updated=' || count(*)::text
from updated;

with inserted as (
  insert into public.site_content (
    content_key,
    page,
    section,
    heading,
    body_content,
    content,
    media_reference,
    seo_title,
    seo_description,
    seo_metadata
  )
  values (
    'phase17.rollback.validation',
    'home',
    'hero',
    'Phase 17 Rollback Heading',
    'Rollback-only content validation.',
    'Rollback-only content validation.',
    'phase17-validation-media',
    'Phase 17 SEO Title',
    'Phase 17 SEO description for rollback validation.',
    '{"title":"Phase 17 SEO Title","description":"Phase 17 SEO description for rollback validation."}'::jsonb
  )
  returning id
),
stored as (
  update phase17_ids
  set content_id = inserted.id
  from inserted
  returning phase17_ids.content_id
)
insert into phase17_results (check_name, ok, detail)
select
  'site_content_create',
  count(*) = 1,
  'rows_inserted=' || count(*)::text
from stored;

with updated as (
  update public.site_content
  set content = 'Rollback-only content validation updated.',
      body_content = 'Rollback-only content validation updated.',
      seo_title = 'Phase 17 Updated SEO Title',
      seo_description = 'Phase 17 updated SEO description.'
  where id = (select content_id from phase17_ids limit 1)
  returning id, content, seo_title, updated_by
)
insert into phase17_results (check_name, ok, detail)
select
  'site_content_update',
  count(*) = 1
    and bool_and(content = 'Rollback-only content validation updated.')
    and bool_and(seo_title = 'Phase 17 Updated SEO Title')
    and bool_and(updated_by = auth.uid()),
  'rows_updated=' || count(*)::text
from updated;

with updated as (
  update public.site_settings
  set company_name = company_name,
      updated_by = auth.uid()
  where settings_key = 'primary'
  returning id, updated_by
)
insert into phase17_results (check_name, ok, detail)
select
  'settings_update_super_admin',
  count(*) = 1 and bool_and(updated_by = auth.uid()),
  'rows_updated=' || count(*)::text
from updated;

with inserted as (
  insert into public.audit_logs (
    admin_id,
    action,
    entity_type,
    entity_id,
    metadata
  )
  values (
    auth.uid(),
    'phase17_rollback_cms_test',
    'site_content',
    (select content_id from phase17_ids limit 1),
    '{"rolled_back":true,"phase":17}'::jsonb
  )
  returning id, admin_id
)
insert into phase17_results (check_name, ok, detail)
select
  'audit_log_insert',
  count(*) = 1 and bool_and(admin_id = auth.uid()),
  'rows_inserted=' || count(*)::text
from inserted;

reset role;
set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claim.role', 'anon', true);
with visible as (
  select id
  from public.site_content
  where id = (select content_id from phase17_ids limit 1)
)
insert into phase17_results (check_name, ok, detail)
select
  'public_can_read_updated_site_content',
  count(*) = 1,
  'rows_visible=' || count(*)::text
from visible;
reset role;

select check_name, ok, detail
from phase17_results
order by check_name;

rollback;
