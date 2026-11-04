create extension if not exists pgcrypto with schema extensions;

create type public.admin_role as enum (
  'super_admin',
  'content_admin',
  'lead_manager'
);

create type public.enquiry_status as enum (
  'new',
  'contacted',
  'follow_up_required',
  'proposal_sent',
  'converted',
  'not_interested',
  'closed',
  'spam'
);

create type public.feedback_approval_status as enum (
  'pending',
  'approved',
  'rejected',
  'hidden'
);

create type public.media_asset_type as enum (
  'image',
  'video',
  'document',
  'embed'
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role public.admin_role not null default 'lead_manager',
  avatar_url text,
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text,
  full_description text,
  icon text,
  cover_media text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint services_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  enquiry_number text not null unique,
  full_name text not null,
  business_name text,
  phone text not null,
  email text not null,
  city text,
  service_id uuid references public.services(id) on delete set null,
  budget_range text,
  preferred_contact_method text,
  project_description text not null,
  expected_start_date date,
  status public.enquiry_status not null default 'new',
  source_page text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now()
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  business_name text,
  email text,
  phone text,
  service_id uuid references public.services(id) on delete set null,
  rating smallint not null,
  feedback_text text not null,
  consent_to_publish boolean not null default false,
  approval_status public.feedback_approval_status not null default 'pending',
  is_featured boolean not null default false,
  client_photo_url text,
  company_logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint feedback_rating_range check (rating between 1 and 5),
  constraint feedback_contact_required check (email is not null or phone is not null)
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  designation text not null,
  biography text,
  expertise text[] not null default '{}',
  photo_asset_id text,
  linkedin_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  client_name text,
  industry text,
  service_id uuid references public.services(id) on delete set null,
  summary text,
  challenge text,
  solution text,
  deliverables jsonb not null default '[]'::jsonb,
  results text,
  cover_asset_id uuid,
  website_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  completed_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint portfolio_projects_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.portfolio_assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.portfolio_projects(id) on delete cascade,
  cloudinary_public_id text,
  asset_url text,
  asset_type public.media_asset_type not null default 'image',
  alt_text text,
  caption text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint portfolio_assets_media_reference check (
    cloudinary_public_id is not null or asset_url is not null
  )
);

alter table public.portfolio_projects
  add constraint portfolio_projects_cover_asset_id_fkey
  foreign key (cover_asset_id)
  references public.portfolio_assets(id)
  on delete set null;

create table public.site_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique,
  page text not null,
  section text not null,
  heading text,
  body_content text,
  media_reference text,
  seo_metadata jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  settings_key text not null default 'primary' unique,
  company_name text not null default 'Exacta Web Solution',
  logo_url text,
  address text,
  phone text,
  alternative_phone text,
  email text,
  business_hours text,
  map_url text,
  instagram_url text,
  facebook_url text,
  linkedin_url text,
  x_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles(role);
create index profiles_is_active_idx on public.profiles(is_active);
create index services_display_order_idx on public.services(display_order);
create index services_is_published_idx on public.services(is_published);
create index enquiries_status_idx on public.enquiries(status);
create index enquiries_service_id_idx on public.enquiries(service_id);
create index enquiries_created_at_idx on public.enquiries(created_at desc);
create index enquiries_assigned_to_idx on public.enquiries(assigned_to);
create index enquiry_notes_enquiry_id_idx on public.enquiry_notes(enquiry_id);
create index feedback_approval_status_idx on public.feedback(approval_status);
create index feedback_service_id_idx on public.feedback(service_id);
create index feedback_is_featured_idx on public.feedback(is_featured);
create index team_members_display_order_idx on public.team_members(display_order);
create index team_members_is_active_idx on public.team_members(is_active);
create index portfolio_projects_service_id_idx on public.portfolio_projects(service_id);
create index portfolio_projects_is_published_idx on public.portfolio_projects(is_published);
create index portfolio_projects_is_featured_idx on public.portfolio_projects(is_featured);
create index portfolio_assets_project_id_idx on public.portfolio_assets(project_id);
create index site_content_page_section_idx on public.site_content(page, section);
create index audit_logs_admin_id_idx on public.audit_logs(admin_id);
create index audit_logs_created_at_idx on public.audit_logs(created_at desc);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger services_set_updated_at
before update on public.services
for each row execute function public.set_updated_at();

create trigger enquiries_set_updated_at
before update on public.enquiries
for each row execute function public.set_updated_at();

create trigger feedback_set_updated_at
before update on public.feedback
for each row execute function public.set_updated_at();

create trigger team_members_set_updated_at
before update on public.team_members
for each row execute function public.set_updated_at();

create trigger portfolio_projects_set_updated_at
before update on public.portfolio_projects
for each row execute function public.set_updated_at();

create trigger site_content_set_updated_at
before update on public.site_content
for each row execute function public.set_updated_at();

create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();
