-- Exacta Web Solution complete Supabase database setup.
-- Review-only script: paste into the Supabase SQL Editor only after approval.
-- This script is written to complete the existing schema without removing tables,
-- schemas, rows, users, enquiries, feedback, files, or authentication records.
-- It preserves the existing app-compatible columns while adding the columns
-- requested in the latest database brief.
-- Public media remains Cloudinary-first per the approved tech stack; Supabase
-- Storage is configured only for private/internal documents.
-- Existing conflict preserved intentionally:
--   The latest brief lists seven approved services with combined Google and
--   Meta advertising, while the implemented website routes and migration
--   0003 use separate google-ads and meta-ads service rows. This script keeps
--   the existing eight route slugs so live forms and service pages keep working.

begin;

-- 1. Extensions
create extension if not exists pgcrypto with schema extensions;

-- 2. Enum types or check-constraint preparation
do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'admin_role'
  ) then
    create type public.admin_role as enum (
      'super_admin',
      'content_admin',
      'lead_manager'
    );
  end if;

  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'enquiry_status'
  ) then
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
  end if;

  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'feedback_approval_status'
  ) then
    create type public.feedback_approval_status as enum (
      'pending',
      'approved',
      'rejected',
      'hidden'
    );
  end if;

  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'media_asset_type'
  ) then
    create type public.media_asset_type as enum (
      'image',
      'video',
      'document',
      'embed'
    );
  end if;
end $$;

commit;

begin;

-- Enum value completion for databases where the enum exists but is incomplete.
do $$
begin
  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.admin_role'::regtype
      and enumlabel = 'super_admin'
  ) then
    alter type public.admin_role add value 'super_admin';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.admin_role'::regtype
      and enumlabel = 'content_admin'
  ) then
    alter type public.admin_role add value 'content_admin';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.admin_role'::regtype
      and enumlabel = 'lead_manager'
  ) then
    alter type public.admin_role add value 'lead_manager';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.enquiry_status'::regtype
      and enumlabel = 'new'
  ) then
    alter type public.enquiry_status add value 'new';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.enquiry_status'::regtype
      and enumlabel = 'contacted'
  ) then
    alter type public.enquiry_status add value 'contacted';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.enquiry_status'::regtype
      and enumlabel = 'follow_up_required'
  ) then
    alter type public.enquiry_status add value 'follow_up_required';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.enquiry_status'::regtype
      and enumlabel = 'proposal_sent'
  ) then
    alter type public.enquiry_status add value 'proposal_sent';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.enquiry_status'::regtype
      and enumlabel = 'converted'
  ) then
    alter type public.enquiry_status add value 'converted';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.enquiry_status'::regtype
      and enumlabel = 'not_interested'
  ) then
    alter type public.enquiry_status add value 'not_interested';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.enquiry_status'::regtype
      and enumlabel = 'closed'
  ) then
    alter type public.enquiry_status add value 'closed';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.enquiry_status'::regtype
      and enumlabel = 'spam'
  ) then
    alter type public.enquiry_status add value 'spam';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.feedback_approval_status'::regtype
      and enumlabel = 'pending'
  ) then
    alter type public.feedback_approval_status add value 'pending';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.feedback_approval_status'::regtype
      and enumlabel = 'approved'
  ) then
    alter type public.feedback_approval_status add value 'approved';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.feedback_approval_status'::regtype
      and enumlabel = 'rejected'
  ) then
    alter type public.feedback_approval_status add value 'rejected';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.feedback_approval_status'::regtype
      and enumlabel = 'hidden'
  ) then
    alter type public.feedback_approval_status add value 'hidden';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.media_asset_type'::regtype
      and enumlabel = 'image'
  ) then
    alter type public.media_asset_type add value 'image';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.media_asset_type'::regtype
      and enumlabel = 'video'
  ) then
    alter type public.media_asset_type add value 'video';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.media_asset_type'::regtype
      and enumlabel = 'document'
  ) then
    alter type public.media_asset_type add value 'document';
  end if;

  if not exists (
    select 1
    from pg_enum
    where enumtypid = 'public.media_asset_type'::regtype
      and enumlabel = 'embed'
  ) then
    alter type public.media_asset_type add value 'embed';
  end if;
end $$;

commit;

begin;

-- 3. Tables
create table if not exists public.profiles (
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

create table if not exists public.services (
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
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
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

create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.feedback (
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
  business_logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  designation text not null,
  biography text,
  expertise text[] not null default '{}',
  photo_asset_id text,
  photo_url text,
  linkedin_url text,
  portfolio_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_projects (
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
  cover_asset_url text,
  website_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  completed_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.portfolio_projects(id) on delete cascade,
  cloudinary_public_id text,
  asset_url text,
  asset_type public.media_asset_type not null default 'image',
  alt_text text,
  caption text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique,
  page text not null,
  section text not null,
  heading text,
  body_content text,
  content text,
  media_reference text,
  seo_metadata jsonb not null default '{}'::jsonb,
  seo_title text,
  seo_description text,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  settings_key text not null default 'primary' unique,
  company_name text not null default 'Exacta Web Solution',
  logo_url text,
  logo_dark_url text,
  logo_light_url text,
  favicon_url text,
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
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Complete existing tables with columns added after the first migration.
alter table public.enquiry_notes
  add column if not exists updated_at timestamptz not null default now();

alter table public.feedback
  add column if not exists business_logo_url text;

alter table public.team_members
  add column if not exists photo_url text,
  add column if not exists portfolio_url text;

alter table public.portfolio_projects
  add column if not exists cover_asset_url text;

alter table public.portfolio_assets
  add column if not exists updated_at timestamptz not null default now();

alter table public.site_content
  add column if not exists content text,
  add column if not exists seo_title text,
  add column if not exists seo_description text;

alter table public.site_settings
  add column if not exists logo_dark_url text,
  add column if not exists logo_light_url text,
  add column if not exists favicon_url text,
  add column if not exists updated_by uuid;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'feedback'
      and column_name = 'company_logo_url'
  ) then
    execute $sql$
      update public.feedback
      set business_logo_url = coalesce(business_logo_url, company_logo_url)
      where business_logo_url is null
        and company_logo_url is not null
    $sql$;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'site_content'
      and column_name = 'body_content'
  ) then
    execute $sql$
      update public.site_content
      set content = coalesce(content, body_content)
      where content is null
        and body_content is not null
    $sql$;
  end if;
end $$;

-- 4. Constraints and foreign keys
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_full_name_not_blank'
  ) then
    alter table public.profiles
      add constraint profiles_full_name_not_blank
      check (length(btrim(full_name)) between 2 and 160)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_email_format'
  ) then
    alter table public.profiles
      add constraint profiles_email_format
      check (email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.services'::regclass
      and conname = 'services_name_not_blank'
  ) then
    alter table public.services
      add constraint services_name_not_blank
      check (length(btrim(name)) between 2 and 180)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.services'::regclass
      and conname = 'services_slug_format'
  ) then
    alter table public.services
      add constraint services_slug_format
      check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.services'::regclass
      and conname = 'services_display_order_non_negative'
  ) then
    alter table public.services
      add constraint services_display_order_non_negative
      check (display_order >= 0)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.enquiries'::regclass
      and conname = 'enquiries_enquiry_number_not_blank'
  ) then
    alter table public.enquiries
      add constraint enquiries_enquiry_number_not_blank
      check (length(btrim(enquiry_number)) between 6 and 40)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.enquiries'::regclass
      and conname = 'enquiries_full_name_not_blank'
  ) then
    alter table public.enquiries
      add constraint enquiries_full_name_not_blank
      check (length(btrim(full_name)) between 2 and 160)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.enquiries'::regclass
      and conname = 'enquiries_email_format'
  ) then
    alter table public.enquiries
      add constraint enquiries_email_format
      check (email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.enquiries'::regclass
      and conname = 'enquiries_phone_not_blank'
  ) then
    alter table public.enquiries
      add constraint enquiries_phone_not_blank
      check (length(btrim(phone)) between 7 and 32)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.enquiries'::regclass
      and conname = 'enquiries_project_description_length'
  ) then
    alter table public.enquiries
      add constraint enquiries_project_description_length
      check (length(btrim(project_description)) between 10 and 5000)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.enquiry_notes'::regclass
      and conname = 'enquiry_notes_note_length'
  ) then
    alter table public.enquiry_notes
      add constraint enquiry_notes_note_length
      check (length(btrim(note)) between 2 and 2000)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.feedback'::regclass
      and conname = 'feedback_rating_range'
  ) then
    alter table public.feedback
      add constraint feedback_rating_range
      check (rating between 1 and 5)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.feedback'::regclass
      and conname = 'feedback_contact_required'
  ) then
    alter table public.feedback
      add constraint feedback_contact_required
      check (email is not null or phone is not null)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.feedback'::regclass
      and conname = 'feedback_client_name_not_blank'
  ) then
    alter table public.feedback
      add constraint feedback_client_name_not_blank
      check (length(btrim(client_name)) between 2 and 160)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.feedback'::regclass
      and conname = 'feedback_email_format'
  ) then
    alter table public.feedback
      add constraint feedback_email_format
      check (email is null or email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.feedback'::regclass
      and conname = 'feedback_text_length'
  ) then
    alter table public.feedback
      add constraint feedback_text_length
      check (length(btrim(feedback_text)) between 10 and 2000)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.team_members'::regclass
      and conname = 'team_members_name_not_blank'
  ) then
    alter table public.team_members
      add constraint team_members_name_not_blank
      check (length(btrim(full_name)) between 2 and 160)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.team_members'::regclass
      and conname = 'team_members_designation_not_blank'
  ) then
    alter table public.team_members
      add constraint team_members_designation_not_blank
      check (length(btrim(designation)) between 2 and 160)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.team_members'::regclass
      and conname = 'team_members_display_order_non_negative'
  ) then
    alter table public.team_members
      add constraint team_members_display_order_non_negative
      check (display_order >= 0)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.portfolio_projects'::regclass
      and conname = 'portfolio_projects_title_not_blank'
  ) then
    alter table public.portfolio_projects
      add constraint portfolio_projects_title_not_blank
      check (length(btrim(title)) between 2 and 200)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.portfolio_projects'::regclass
      and conname = 'portfolio_projects_slug_format'
  ) then
    alter table public.portfolio_projects
      add constraint portfolio_projects_slug_format
      check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.portfolio_projects'::regclass
      and conname = 'portfolio_projects_deliverables_array'
  ) then
    alter table public.portfolio_projects
      add constraint portfolio_projects_deliverables_array
      check (jsonb_typeof(deliverables) = 'array')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.portfolio_assets'::regclass
      and conname = 'portfolio_assets_display_order_non_negative'
  ) then
    alter table public.portfolio_assets
      add constraint portfolio_assets_display_order_non_negative
      check (display_order >= 0)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.portfolio_assets'::regclass
      and conname = 'portfolio_assets_media_reference'
  ) then
    alter table public.portfolio_assets
      add constraint portfolio_assets_media_reference
      check (cloudinary_public_id is not null or asset_url is not null)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.site_content'::regclass
      and conname = 'site_content_key_not_blank'
  ) then
    alter table public.site_content
      add constraint site_content_key_not_blank
      check (length(btrim(content_key)) between 2 and 180)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.site_content'::regclass
      and conname = 'site_content_page_section_not_blank'
  ) then
    alter table public.site_content
      add constraint site_content_page_section_not_blank
      check (length(btrim(page)) >= 2 and length(btrim(section)) >= 2)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.site_settings'::regclass
      and conname = 'site_settings_company_name_not_blank'
  ) then
    alter table public.site_settings
      add constraint site_settings_company_name_not_blank
      check (length(btrim(company_name)) between 2 and 180)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.site_settings'::regclass
      and conname = 'site_settings_email_format'
  ) then
    alter table public.site_settings
      add constraint site_settings_email_format
      check (email is null or email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.audit_logs'::regclass
      and conname = 'audit_logs_action_not_blank'
  ) then
    alter table public.audit_logs
      add constraint audit_logs_action_not_blank
      check (length(btrim(action)) between 2 and 160)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.audit_logs'::regclass
      and conname = 'audit_logs_metadata_object'
  ) then
    alter table public.audit_logs
      add constraint audit_logs_metadata_object
      check (jsonb_typeof(metadata) = 'object')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.portfolio_projects'::regclass
      and conname = 'portfolio_projects_cover_asset_id_fkey'
  ) then
    alter table public.portfolio_projects
      add constraint portfolio_projects_cover_asset_id_fkey
      foreign key (cover_asset_id)
      references public.portfolio_assets(id)
      on delete set null
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.site_settings'::regclass
      and conname = 'site_settings_updated_by_fkey'
  ) then
    alter table public.site_settings
      add constraint site_settings_updated_by_fkey
      foreign key (updated_by)
      references public.profiles(id)
      on delete set null
      not valid;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'site_settings_singleton_idx'
  ) then
    if (select count(*) from public.site_settings) <= 1 then
      create unique index site_settings_singleton_idx
        on public.site_settings ((true));
    else
      raise notice 'site_settings singleton index skipped because multiple rows already exist. Consolidate manually before enforcing singleton.';
    end if;
  end if;
end $$;

-- Foreign-key delete choices:
-- - auth.users -> profiles uses cascade so removed auth users do not leave orphan profiles.
-- - enquiry_notes and portfolio_assets use cascade because they are child metadata.
-- - enquiry assignments/content editors/service references use set null to keep historical rows.

-- 5. Indexes
create index if not exists profiles_role_idx
  on public.profiles(role);

create index if not exists profiles_is_active_idx
  on public.profiles(is_active);

create index if not exists services_display_order_idx
  on public.services(display_order);

create index if not exists services_is_published_idx
  on public.services(is_published);

create index if not exists enquiries_status_idx
  on public.enquiries(status);

create index if not exists enquiries_service_id_idx
  on public.enquiries(service_id);

create index if not exists enquiries_created_at_idx
  on public.enquiries(created_at desc);

create index if not exists enquiries_assigned_to_idx
  on public.enquiries(assigned_to);

create index if not exists enquiries_email_idx
  on public.enquiries(lower(email));

create index if not exists enquiries_phone_idx
  on public.enquiries(phone);

create index if not exists enquiry_notes_enquiry_id_idx
  on public.enquiry_notes(enquiry_id);

create index if not exists enquiry_notes_author_id_idx
  on public.enquiry_notes(author_id);

create index if not exists feedback_approval_status_idx
  on public.feedback(approval_status);

create index if not exists feedback_service_id_idx
  on public.feedback(service_id);

create index if not exists feedback_is_featured_idx
  on public.feedback(is_featured);

create index if not exists feedback_created_at_idx
  on public.feedback(created_at desc);

create index if not exists feedback_public_display_idx
  on public.feedback(is_featured, created_at desc)
  where approval_status = 'approved'
    and consent_to_publish = true;

create index if not exists team_members_display_order_idx
  on public.team_members(display_order);

create index if not exists team_members_is_active_idx
  on public.team_members(is_active);

create index if not exists portfolio_projects_service_id_idx
  on public.portfolio_projects(service_id);

create index if not exists portfolio_projects_is_published_idx
  on public.portfolio_projects(is_published);

create index if not exists portfolio_projects_is_featured_idx
  on public.portfolio_projects(is_featured);

create index if not exists portfolio_assets_project_id_idx
  on public.portfolio_assets(project_id);

create index if not exists site_content_page_section_idx
  on public.site_content(page, section);

create index if not exists site_content_updated_by_idx
  on public.site_content(updated_by);

create index if not exists site_settings_updated_by_idx
  on public.site_settings(updated_by);

create index if not exists audit_logs_admin_id_idx
  on public.audit_logs(admin_id);

create index if not exists audit_logs_created_at_idx
  on public.audit_logs(created_at desc);

-- 6. Timestamp functions and triggers
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.profiles'::regclass
      and tgname = 'profiles_set_updated_at'
  ) then
    create trigger profiles_set_updated_at
    before update on public.profiles
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.services'::regclass
      and tgname = 'services_set_updated_at'
  ) then
    create trigger services_set_updated_at
    before update on public.services
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.enquiries'::regclass
      and tgname = 'enquiries_set_updated_at'
  ) then
    create trigger enquiries_set_updated_at
    before update on public.enquiries
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.enquiry_notes'::regclass
      and tgname = 'enquiry_notes_set_updated_at'
  ) then
    create trigger enquiry_notes_set_updated_at
    before update on public.enquiry_notes
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.feedback'::regclass
      and tgname = 'feedback_set_updated_at'
  ) then
    create trigger feedback_set_updated_at
    before update on public.feedback
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.team_members'::regclass
      and tgname = 'team_members_set_updated_at'
  ) then
    create trigger team_members_set_updated_at
    before update on public.team_members
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.portfolio_projects'::regclass
      and tgname = 'portfolio_projects_set_updated_at'
  ) then
    create trigger portfolio_projects_set_updated_at
    before update on public.portfolio_projects
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.portfolio_assets'::regclass
      and tgname = 'portfolio_assets_set_updated_at'
  ) then
    create trigger portfolio_assets_set_updated_at
    before update on public.portfolio_assets
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.site_content'::regclass
      and tgname = 'site_content_set_updated_at'
  ) then
    create trigger site_content_set_updated_at
    before update on public.site_content
    for each row execute function public.set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.site_settings'::regclass
      and tgname = 'site_settings_set_updated_at'
  ) then
    create trigger site_settings_set_updated_at
    before update on public.site_settings
    for each row execute function public.set_updated_at();
  end if;
end $$;

-- 7. Authentication profile trigger
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  profile_email text;
  profile_name text;
begin
  profile_email := coalesce(nullif(new.email, ''), new.id::text || '@exacta-auth.local');
  profile_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    split_part(profile_email, '@', 1)
  );

  insert into public.profiles (
    id,
    full_name,
    email,
    role,
    is_active
  )
  values (
    new.id,
    profile_name,
    profile_email,
    'lead_manager',
    true
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = coalesce(nullif(public.profiles.full_name, ''), excluded.full_name),
    updated_at = now();

  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgrelid = 'auth.users'::regclass
      and tgname = 'on_auth_user_created'
  ) then
    create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_auth_user();
  end if;
end $$;

-- 8. Enquiry-number function
create sequence if not exists public.enquiry_number_seq
  as bigint
  increment by 1
  minvalue 1
  start with 1
  cache 1;

create or replace function public.generate_enquiry_number()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  next_number bigint;
begin
  next_number := nextval('public.enquiry_number_seq');

  return 'EWS-ENQ-'
    || to_char(timezone('Asia/Kolkata', now()), 'YYYY')
    || '-'
    || lpad(next_number::text, 6, '0');
end;
$$;

create or replace function public.set_enquiry_number()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  candidate text;
begin
  if new.enquiry_number is null or btrim(new.enquiry_number) = '' then
    loop
      candidate := public.generate_enquiry_number();
      exit when not exists (
        select 1
        from public.enquiries
        where enquiry_number = candidate
      );
    end loop;

    new.enquiry_number := candidate;
  end if;

  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.enquiries'::regclass
      and tgname = 'enquiries_set_enquiry_number'
  ) then
    create trigger enquiries_set_enquiry_number
    before insert on public.enquiries
    for each row execute function public.set_enquiry_number();
  end if;
end $$;

-- 9. Authorisation helper functions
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

create or replace function public.has_admin_role(required_role public.admin_role)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.current_admin_role() = required_role
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.has_admin_role('super_admin'::public.admin_role)
$$;

create or replace function public.is_content_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.has_admin_role('content_admin'::public.admin_role)
$$;

create or replace function public.is_lead_manager()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.has_admin_role('lead_manager'::public.admin_role)
$$;

-- 10. Security/default-enforcement triggers
create or replace function public.enforce_enquiry_public_defaults()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_active_admin() then
    new.status := 'new';
    new.assigned_to := null;
  end if;

  return new;
end;
$$;

create or replace function public.enforce_feedback_public_defaults()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_active_admin() then
    new.approval_status := 'pending';
    new.is_featured := false;
  end if;

  return new;
end;
$$;

create or replace function public.set_updated_by_from_auth()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_active_admin() then
    new.updated_by := auth.uid();
  elsif auth.uid() is not null then
    new.updated_by := null;
  end if;

  return new;
end;
$$;

create or replace function public.prevent_audit_log_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'Audit logs are append-only';
end;
$$;

create or replace function public.write_audit_log(
  p_action text,
  p_entity_type text default null,
  p_entity_id uuid default null,
  p_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  audit_id uuid;
  safe_metadata jsonb;
begin
  if not public.is_active_admin() then
    raise exception 'Not authorised to write audit logs' using errcode = '42501';
  end if;

  if p_action is null or length(btrim(p_action)) < 2 then
    raise exception 'Audit action is required';
  end if;

  safe_metadata := coalesce(p_metadata, '{}'::jsonb)
    - 'password'
    - 'token'
    - 'secret'
    - 'service_role_key'
    - 'access_token'
    - 'refresh_token';

  if jsonb_typeof(safe_metadata) <> 'object' then
    safe_metadata := '{}'::jsonb;
  end if;

  insert into public.audit_logs (
    admin_id,
    action,
    entity_type,
    entity_id,
    metadata
  )
  values (
    auth.uid(),
    btrim(p_action),
    nullif(btrim(coalesce(p_entity_type, '')), ''),
    p_entity_id,
    safe_metadata
  )
  returning id into audit_id;

  return audit_id;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.enquiries'::regclass
      and tgname = 'enquiries_enforce_public_defaults'
  ) then
    create trigger enquiries_enforce_public_defaults
    before insert on public.enquiries
    for each row execute function public.enforce_enquiry_public_defaults();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.feedback'::regclass
      and tgname = 'feedback_enforce_public_defaults'
  ) then
    create trigger feedback_enforce_public_defaults
    before insert on public.feedback
    for each row execute function public.enforce_feedback_public_defaults();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.site_content'::regclass
      and tgname = 'site_content_set_updated_by'
  ) then
    create trigger site_content_set_updated_by
    before insert or update on public.site_content
    for each row execute function public.set_updated_by_from_auth();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.site_settings'::regclass
      and tgname = 'site_settings_set_updated_by'
  ) then
    create trigger site_settings_set_updated_by
    before insert or update on public.site_settings
    for each row execute function public.set_updated_by_from_auth();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.audit_logs'::regclass
      and tgname = 'audit_logs_prevent_update'
  ) then
    create trigger audit_logs_prevent_update
    before update on public.audit_logs
    for each row execute function public.prevent_audit_log_mutation();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.audit_logs'::regclass
      and tgname = 'audit_logs_prevent_delete'
  ) then
    create trigger audit_logs_prevent_delete
    before delete on public.audit_logs
    for each row execute function public.prevent_audit_log_mutation();
  end if;
end $$;

-- 11. RLS enablement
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

-- 12. RLS policies
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'Profiles can read own profile'
  ) then
    create policy "Profiles can read own profile"
    on public.profiles
    for select
    using (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'Super admins can read profiles'
  ) then
    create policy "Super admins can read profiles"
    on public.profiles
    for select
    using (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'Super admins can insert profiles'
  ) then
    create policy "Super admins can insert profiles"
    on public.profiles
    for insert
    with check (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'Super admins can update profiles'
  ) then
    create policy "Super admins can update profiles"
    on public.profiles
    for update
    using (public.is_super_admin())
    with check (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'Super admins can delete profiles'
  ) then
    create policy "Super admins can delete profiles"
    on public.profiles
    for delete
    using (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'services'
      and policyname = 'Public can read published services'
  ) then
    create policy "Public can read published services"
    on public.services
    for select
    using (is_published = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'services'
      and policyname = 'Active admins can read services'
  ) then
    create policy "Active admins can read services"
    on public.services
    for select
    using (public.is_active_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'services'
      and policyname = 'Content admins can insert services'
  ) then
    create policy "Content admins can insert services"
    on public.services
    for insert
    with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'services'
      and policyname = 'Content admins can update services'
  ) then
    create policy "Content admins can update services"
    on public.services
    for update
    using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'services'
      and policyname = 'Content admins can delete services'
  ) then
    create policy "Content admins can delete services"
    on public.services
    for delete
    using (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'enquiries'
      and policyname = 'Anyone can submit enquiries'
  ) then
    create policy "Anyone can submit enquiries"
    on public.enquiries
    for insert
    with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'enquiries'
      and policyname = 'Lead admins can read enquiries'
  ) then
    create policy "Lead admins can read enquiries"
    on public.enquiries
    for select
    using (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'enquiries'
      and policyname = 'Lead admins can update enquiries'
  ) then
    create policy "Lead admins can update enquiries"
    on public.enquiries
    for update
    using (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'enquiries'
      and policyname = 'Super admins can delete enquiries'
  ) then
    create policy "Super admins can delete enquiries"
    on public.enquiries
    for delete
    using (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'enquiry_notes'
      and policyname = 'Lead admins can read enquiry notes'
  ) then
    create policy "Lead admins can read enquiry notes"
    on public.enquiry_notes
    for select
    using (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'enquiry_notes'
      and policyname = 'Lead admins can insert enquiry notes'
  ) then
    create policy "Lead admins can insert enquiry notes"
    on public.enquiry_notes
    for insert
    with check (
      public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[])
      and (author_id is null or author_id = auth.uid())
    );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'enquiry_notes'
      and policyname = 'Lead admins can update enquiry notes'
  ) then
    create policy "Lead admins can update enquiry notes"
    on public.enquiry_notes
    for update
    using (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'lead_manager']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'enquiry_notes'
      and policyname = 'Super admins can delete enquiry notes'
  ) then
    create policy "Super admins can delete enquiry notes"
    on public.enquiry_notes
    for delete
    using (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'feedback'
      and policyname = 'Public can submit feedback'
  ) then
    create policy "Public can submit feedback"
    on public.feedback
    for insert
    with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'feedback'
      and policyname = 'Public can read approved feedback'
  ) then
    create policy "Public can read approved feedback"
    on public.feedback
    for select
    using (approval_status = 'approved' and consent_to_publish = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'feedback'
      and policyname = 'Content admins can read feedback'
  ) then
    create policy "Content admins can read feedback"
    on public.feedback
    for select
    using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'feedback'
      and policyname = 'Content admins can update feedback'
  ) then
    create policy "Content admins can update feedback"
    on public.feedback
    for update
    using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'feedback'
      and policyname = 'Super admins can delete feedback'
  ) then
    create policy "Super admins can delete feedback"
    on public.feedback
    for delete
    using (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'team_members'
      and policyname = 'Public can read active team members'
  ) then
    create policy "Public can read active team members"
    on public.team_members
    for select
    using (is_active = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'team_members'
      and policyname = 'Content admins can manage team members'
  ) then
    create policy "Content admins can manage team members"
    on public.team_members
    for all
    using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'portfolio_projects'
      and policyname = 'Public can read published portfolio projects'
  ) then
    create policy "Public can read published portfolio projects"
    on public.portfolio_projects
    for select
    using (is_published = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'portfolio_projects'
      and policyname = 'Content admins can manage portfolio projects'
  ) then
    create policy "Content admins can manage portfolio projects"
    on public.portfolio_projects
    for all
    using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'portfolio_assets'
      and policyname = 'Public can read published portfolio assets'
  ) then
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
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'portfolio_assets'
      and policyname = 'Content admins can manage portfolio assets'
  ) then
    create policy "Content admins can manage portfolio assets"
    on public.portfolio_assets
    for all
    using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_content'
      and policyname = 'Public can read site content'
  ) then
    create policy "Public can read site content"
    on public.site_content
    for select
    using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_content'
      and policyname = 'Content admins can manage site content'
  ) then
    create policy "Content admins can manage site content"
    on public.site_content
    for all
    using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_settings'
      and policyname = 'Public can read site settings'
  ) then
    create policy "Public can read site settings"
    on public.site_settings
    for select
    using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_settings'
      and policyname = 'Content admins can update site settings'
  ) then
    create policy "Content admins can update site settings"
    on public.site_settings
    for update
    using (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]))
    with check (public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_settings'
      and policyname = 'Super admins can insert site settings'
  ) then
    create policy "Super admins can insert site settings"
    on public.site_settings
    for insert
    with check (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'site_settings'
      and policyname = 'Super admins can delete site settings'
  ) then
    create policy "Super admins can delete site settings"
    on public.site_settings
    for delete
    using (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'audit_logs'
      and policyname = 'Super admins can read audit logs'
  ) then
    create policy "Super admins can read audit logs"
    on public.audit_logs
    for select
    using (public.is_super_admin());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'audit_logs'
      and policyname = 'Active admins can insert audit logs'
  ) then
    create policy "Active admins can insert audit logs"
    on public.audit_logs
    for insert
    with check (
      public.is_active_admin()
      and (admin_id is null or admin_id = auth.uid())
    );
  end if;
end $$;

-- 13. Storage buckets and storage policies
-- Cloudinary remains the approved public media platform. Supabase Storage is
-- only prepared for private/internal files.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'private-documents',
  'private-documents',
  false,
  10485760,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'text/csv',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Active admins can read private documents'
  ) then
    create policy "Active admins can read private documents"
    on storage.objects
    for select
    using (
      bucket_id = 'private-documents'
      and public.is_active_admin()
    );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Active admins can upload private documents'
  ) then
    create policy "Active admins can upload private documents"
    on storage.objects
    for insert
    with check (
      bucket_id = 'private-documents'
      and public.is_active_admin()
    );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Active admins can update private documents'
  ) then
    create policy "Active admins can update private documents"
    on storage.objects
    for update
    using (
      bucket_id = 'private-documents'
      and public.is_active_admin()
    )
    with check (
      bucket_id = 'private-documents'
      and public.is_active_admin()
    );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Active admins can delete private documents'
  ) then
    create policy "Active admins can delete private documents"
    on storage.objects
    for delete
    using (
      bucket_id = 'private-documents'
      and public.is_active_admin()
    );
  end if;
end $$;

-- 14. Seed data
insert into public.services (
  name,
  slug,
  display_order,
  is_published
)
values
  ('Social Media Marketing and Management', 'social-media-marketing', 10, true),
  ('Google Business Profile Creation and Management', 'google-business-profile', 20, true),
  ('Google Local Ranking', 'local-ranking', 30, true),
  ('Google Ads', 'google-ads', 40, true),
  ('Meta Ads', 'meta-ads', 50, true),
  ('Professional Graphic Design', 'graphic-design', 60, true),
  ('Professional Videography', 'videography', 70, true),
  ('Website Design, Development, Maintenance and SEO', 'web-development', 80, true)
on conflict (slug) do nothing;

insert into public.site_settings (
  settings_key,
  company_name
)
values (
  'primary',
  'Exacta Web Solution'
)
on conflict (settings_key) do nothing;

insert into public.team_members (
  full_name,
  designation,
  biography,
  expertise,
  photo_url,
  linkedin_url,
  portfolio_url,
  display_order,
  is_active
)
select
  seed.full_name,
  seed.designation,
  null,
  '{}'::text[],
  null,
  null,
  null,
  seed.display_order,
  true
from (
  values
    ('Utsov Roy', 'Technical Head', 10),
    ('Drish Chakraborty', 'Social Media Head', 20),
    ('Sujoy Halder', 'Content Head', 30),
    ('Priyanka Arya', 'Director', 40)
) as seed(full_name, designation, display_order)
where not exists (
  select 1
  from public.team_members existing
  where existing.full_name = seed.full_name
    and existing.designation = seed.designation
);

-- 15. Grants
grant usage on schema public to anon, authenticated, service_role;

grant select on public.services to anon, authenticated;
grant select on public.team_members to anon, authenticated;
grant select on public.portfolio_projects to anon, authenticated;
grant select on public.portfolio_assets to anon, authenticated;
grant select on public.feedback to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant select on public.site_settings to anon, authenticated;

grant insert on public.enquiries to anon, authenticated;
grant insert on public.feedback to anon, authenticated;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.services to authenticated;
grant select, insert, update, delete on public.enquiries to authenticated;
grant select, insert, update, delete on public.enquiry_notes to authenticated;
grant select, insert, update, delete on public.feedback to authenticated;
grant select, insert, update, delete on public.team_members to authenticated;
grant select, insert, update, delete on public.portfolio_projects to authenticated;
grant select, insert, update, delete on public.portfolio_assets to authenticated;
grant select, insert, update, delete on public.site_content to authenticated;
grant select, insert, update, delete on public.site_settings to authenticated;
grant select, insert on public.audit_logs to authenticated;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

revoke execute on function public.handle_new_auth_user() from public;
revoke execute on function public.generate_enquiry_number() from public;
revoke execute on function public.set_enquiry_number() from public;
revoke execute on function public.enforce_enquiry_public_defaults() from public;
revoke execute on function public.enforce_feedback_public_defaults() from public;
revoke execute on function public.set_updated_by_from_auth() from public;
revoke execute on function public.prevent_audit_log_mutation() from public;

grant execute on function public.current_admin_role() to anon, authenticated;
grant execute on function public.is_active_admin() to anon, authenticated;
grant execute on function public.has_admin_role(public.admin_role[]) to anon, authenticated;
grant execute on function public.has_admin_role(public.admin_role) to anon, authenticated;
grant execute on function public.is_super_admin() to anon, authenticated;
grant execute on function public.is_content_admin() to anon, authenticated;
grant execute on function public.is_lead_manager() to anon, authenticated;
grant execute on function public.write_audit_log(text, text, uuid, jsonb) to authenticated;

commit;

-- 16. Verification queries
-- Run these after the transaction to review structure and security state.

select
  table_name,
  column_name,
  data_type,
  is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'profiles',
    'services',
    'enquiries',
    'enquiry_notes',
    'feedback',
    'team_members',
    'portfolio_projects',
    'portfolio_assets',
    'site_content',
    'site_settings',
    'audit_logs'
  )
order by table_name, ordinal_position;

select
  schemaname,
  tablename,
  rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'profiles',
    'services',
    'enquiries',
    'enquiry_notes',
    'feedback',
    'team_members',
    'portfolio_projects',
    'portfolio_assets',
    'site_content',
    'site_settings',
    'audit_logs'
  )
order by tablename;

select
  schemaname,
  tablename,
  policyname,
  cmd
from pg_policies
where schemaname in ('public', 'storage')
  and (
    tablename in (
      'profiles',
      'services',
      'enquiries',
      'enquiry_notes',
      'feedback',
      'team_members',
      'portfolio_projects',
      'portfolio_assets',
      'site_content',
      'site_settings',
      'audit_logs'
    )
    or (schemaname = 'storage' and tablename = 'objects')
  )
order by schemaname, tablename, policyname;

select
  conrelid::regclass as table_name,
  conname as constraint_name,
  contype as constraint_type,
  convalidated as is_validated
from pg_constraint
where connamespace = 'public'::regnamespace
  and conrelid in (
    'public.profiles'::regclass,
    'public.services'::regclass,
    'public.enquiries'::regclass,
    'public.enquiry_notes'::regclass,
    'public.feedback'::regclass,
    'public.team_members'::regclass,
    'public.portfolio_projects'::regclass,
    'public.portfolio_assets'::regclass,
    'public.site_content'::regclass,
    'public.site_settings'::regclass,
    'public.audit_logs'::regclass
  )
order by conrelid::regclass::text, conname;

select
  n.nspname as schema_name,
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  p.prosecdef as security_definer
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'set_updated_at',
    'handle_new_auth_user',
    'generate_enquiry_number',
    'set_enquiry_number',
    'current_admin_role',
    'is_active_admin',
    'has_admin_role',
    'is_super_admin',
    'is_content_admin',
    'is_lead_manager',
    'enforce_enquiry_public_defaults',
    'enforce_feedback_public_defaults',
    'write_audit_log'
  )
order by function_name, arguments;

select
  tgrelid::regclass as table_name,
  tgname as trigger_name,
  tgenabled as enabled_state
from pg_trigger
where not tgisinternal
  and tgrelid in (
    'auth.users'::regclass,
    'public.profiles'::regclass,
    'public.services'::regclass,
    'public.enquiries'::regclass,
    'public.enquiry_notes'::regclass,
    'public.feedback'::regclass,
    'public.team_members'::regclass,
    'public.portfolio_projects'::regclass,
    'public.portfolio_assets'::regclass,
    'public.site_content'::regclass,
    'public.site_settings'::regclass,
    'public.audit_logs'::regclass
  )
order by tgrelid::regclass::text, tgname;

select
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
from storage.buckets
where id = 'private-documents';

select
  slug,
  name,
  display_order,
  is_published
from public.services
where slug in (
  'social-media-marketing',
  'google-business-profile',
  'local-ranking',
  'google-ads',
  'meta-ads',
  'graphic-design',
  'videography',
  'web-development'
)
order by display_order;

select
  full_name,
  designation,
  biography,
  photo_url,
  display_order,
  is_active
from public.team_members
where full_name in (
  'Utsov Roy',
  'Drish Chakraborty',
  'Sujoy Halder',
  'Priyanka Arya'
)
order by display_order;
