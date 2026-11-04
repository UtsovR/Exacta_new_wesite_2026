insert into public.services (
  name,
  slug,
  display_order,
  is_published
)
values
  (
    'Social Media Marketing and Management',
    'social-media-marketing',
    10,
    true
  ),
  (
    'Google Business Profile Creation and Management',
    'google-business-profile',
    20,
    true
  ),
  (
    'Google Local Ranking',
    'local-ranking',
    30,
    true
  ),
  (
    'Google Ads',
    'google-ads',
    40,
    true
  ),
  (
    'Meta Ads',
    'meta-ads',
    50,
    true
  ),
  (
    'Professional Graphic Design',
    'graphic-design',
    60,
    true
  ),
  (
    'Professional Videography',
    'videography',
    70,
    true
  ),
  (
    'Website Design, Development, Maintenance and SEO',
    'web-development',
    80,
    true
  )
on conflict (slug) do update
set
  name = excluded.name,
  display_order = excluded.display_order,
  is_published = excluded.is_published,
  updated_at = now();
