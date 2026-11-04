insert into public.services (
  name,
  slug,
  short_description,
  full_description,
  display_order,
  is_published,
  seo_title,
  seo_description
)
values
  (
    'Social Media Marketing and Management',
    'social-media-marketing-management',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    10,
    true,
    '[SOCIAL MEDIA SEO TITLE]',
    '[SOCIAL MEDIA SEO DESCRIPTION]'
  ),
  (
    'Google Business Profile Creation and Management',
    'google-business-profile-management',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    20,
    true,
    '[GOOGLE BUSINESS PROFILE SEO TITLE]',
    '[GOOGLE BUSINESS PROFILE SEO DESCRIPTION]'
  ),
  (
    'Google Local Ranking',
    'google-local-ranking',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    30,
    true,
    '[LOCAL SEO SEO TITLE]',
    '[LOCAL SEO SEO DESCRIPTION]'
  ),
  (
    'Google Ads Management',
    'google-ads-management',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    40,
    true,
    '[GOOGLE ADS SEO TITLE]',
    '[GOOGLE ADS SEO DESCRIPTION]'
  ),
  (
    'Meta Ads Management',
    'meta-ads-management',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    50,
    true,
    '[META ADS SEO TITLE]',
    '[META ADS SEO DESCRIPTION]'
  ),
  (
    'Professional Graphic Design',
    'professional-graphic-design',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    60,
    true,
    '[GRAPHIC DESIGN SEO TITLE]',
    '[GRAPHIC DESIGN SEO DESCRIPTION]'
  ),
  (
    'Professional Videography',
    'professional-videography',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    70,
    true,
    '[VIDEOGRAPHY SEO TITLE]',
    '[VIDEOGRAPHY SEO DESCRIPTION]'
  ),
  (
    'Website Design and Development',
    'website-design-development',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    80,
    true,
    '[WEBSITE DEVELOPMENT SEO TITLE]',
    '[WEBSITE DEVELOPMENT SEO DESCRIPTION]'
  ),
  (
    'Search Engine Optimisation',
    'search-engine-optimisation',
    '[SERVICE SHORT DESCRIPTION]',
    '[SERVICE FULL DESCRIPTION]',
    90,
    true,
    '[SEO SEO TITLE]',
    '[SEO SEO DESCRIPTION]'
  )
on conflict (slug) do update
set
  name = excluded.name,
  short_description = excluded.short_description,
  full_description = excluded.full_description,
  display_order = excluded.display_order,
  is_published = excluded.is_published,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

insert into public.site_settings (
  settings_key,
  company_name,
  logo_url,
  address,
  phone,
  alternative_phone,
  email,
  business_hours,
  map_url,
  instagram_url,
  facebook_url,
  linkedin_url,
  x_url
)
values (
  'primary',
  'Exacta Web Solution',
  '[LOGO URL]',
  '4/36A, Chanditala Ln, Nehru Colony, Regent Park, Tollygunge, Kolkata, West Bengal 700040',
  '7595045107',
  '7595043518',
  'support@exactawebsolution.com',
  'Monday-Friday, 10:00 AM-7:00 PM',
  'https://maps.app.goo.gl/VJPUw7QANGfSMoyN8',
  'https://www.instagram.com/exacta_web?igsh=bTYzMXJhd2Nzemtr',
  'https://www.facebook.com/share/1CvH8K8RRK/',
  'https://www.linkedin.com/company/exactawebsolution/',
  '[X URL]'
)
on conflict (settings_key) do update
set
  company_name = excluded.company_name,
  logo_url = excluded.logo_url,
  address = excluded.address,
  phone = excluded.phone,
  alternative_phone = excluded.alternative_phone,
  email = excluded.email,
  business_hours = excluded.business_hours,
  map_url = excluded.map_url,
  instagram_url = excluded.instagram_url,
  facebook_url = excluded.facebook_url,
  linkedin_url = excluded.linkedin_url,
  x_url = excluded.x_url;

insert into public.site_content (
  content_key,
  page,
  section,
  heading,
  body_content,
  media_reference,
  seo_metadata
)
values
  (
    'home.hero',
    'home',
    'hero',
    '[FINAL SEO-FOCUSED HERO HEADLINE]',
    '[HERO SUPPORTING STATEMENT]',
    '[HERO MEDIA REFERENCE]',
    '{"title":"[PRIMARY KEYWORD] | Exacta Web Solution","description":"[SEO-FOCUSED HOMEPAGE META DESCRIPTION]"}'::jsonb
  ),
  (
    'about.introduction',
    'about',
    'introduction',
    '[ABOUT EXACTA HEADING]',
    '[ABOUT EXACTA BODY CONTENT]',
    null,
    '{}'::jsonb
  ),
  (
    'directors-desk.message',
    'directors-desk',
    'message',
    'Director''s Desk',
    '[DIRECTOR MESSAGE]',
    '[DIRECTOR PHOTO REFERENCE]',
    '{}'::jsonb
  )
on conflict (content_key) do update
set
  page = excluded.page,
  section = excluded.section,
  heading = excluded.heading,
  body_content = excluded.body_content,
  media_reference = excluded.media_reference,
  seo_metadata = excluded.seo_metadata;
