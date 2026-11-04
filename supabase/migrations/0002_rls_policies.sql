alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.feedback enable row level security;
alter table public.team_members enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_assets enable row level security;
alter table public.site_content enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.current_admin_role()
returns public.admin_role
language sql
security definer
set search_path = public
stable
as $$
  select role
  from public.profiles
  where id = auth.uid()
    and is_active = true
  limit 1
$$;

create or replace function public.is_active_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.current_admin_role() is not null
$$;

create or replace function public.has_admin_role(allowed_roles public.admin_role[])
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.current_admin_role() = any(allowed_roles)
$$;

create policy "Profiles can read own profile"
on public.profiles
for select
using (auth.uid() = id);

create policy "Super admins can read profiles"
on public.profiles
for select
using (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Super admins can insert profiles"
on public.profiles
for insert
with check (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Super admins can update profiles"
on public.profiles
for update
using (public.has_admin_role(array['super_admin']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Super admins can delete profiles"
on public.profiles
for delete
using (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Public can read published services"
on public.services
for select
using (is_published = true);

create policy "Active admins can read services"
on public.services
for select
using (public.is_active_admin());

create policy "Content admins can insert services"
on public.services
for insert
with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Content admins can update services"
on public.services
for update
using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Content admins can delete services"
on public.services
for delete
using (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Anyone can submit enquiries"
on public.enquiries
for insert
with check (true);

create policy "Lead admins can read enquiries"
on public.enquiries
for select
using (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]));

create policy "Lead admins can update enquiries"
on public.enquiries
for update
using (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]));

create policy "Super admins can delete enquiries"
on public.enquiries
for delete
using (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Lead admins can read enquiry notes"
on public.enquiry_notes
for select
using (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]));

create policy "Lead admins can insert enquiry notes"
on public.enquiry_notes
for insert
with check (
  public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[])
  and (author_id is null or author_id = auth.uid())
);

create policy "Lead admins can update enquiry notes"
on public.enquiry_notes
for update
using (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]));

create policy "Super admins can delete enquiry notes"
on public.enquiry_notes
for delete
using (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Public can submit feedback"
on public.feedback
for insert
with check (true);

create policy "Public can read approved feedback"
on public.feedback
for select
using (approval_status = 'approved' and consent_to_publish = true);

create policy "Content admins can read feedback"
on public.feedback
for select
using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Content admins can update feedback"
on public.feedback
for update
using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Super admins can delete feedback"
on public.feedback
for delete
using (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Public can read active team members"
on public.team_members
for select
using (is_active = true);

create policy "Content admins can manage team members"
on public.team_members
for all
using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Public can read published portfolio projects"
on public.portfolio_projects
for select
using (is_published = true);

create policy "Content admins can manage portfolio projects"
on public.portfolio_projects
for all
using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Public can read published portfolio assets"
on public.portfolio_assets
for select
using (
  exists (
    select 1
    from public.portfolio_projects
    where portfolio_projects.id = portfolio_assets.project_id
      and portfolio_projects.is_published = true
  )
);

create policy "Content admins can manage portfolio assets"
on public.portfolio_assets
for all
using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Public can read site content"
on public.site_content
for select
using (true);

create policy "Content admins can manage site content"
on public.site_content
for all
using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Public can read site settings"
on public.site_settings
for select
using (true);

create policy "Content admins can update site settings"
on public.site_settings
for update
using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));

create policy "Super admins can insert site settings"
on public.site_settings
for insert
with check (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Super admins can delete site settings"
on public.site_settings
for delete
using (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Super admins can read audit logs"
on public.audit_logs
for select
using (public.has_admin_role(array['super_admin']::public.admin_role[]));

create policy "Active admins can insert audit logs"
on public.audit_logs
for insert
with check (
  public.is_active_admin()
  and (admin_id is null or admin_id = auth.uid())
);
