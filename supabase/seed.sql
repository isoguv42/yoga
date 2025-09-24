-- Seed data for Instructor Studio Engine
-- Execute with:
-- supabase db remote execute --file supabase/seed.sql

begin;

insert into public.profiles (user_id, display_name, bio, avatar_url, specialties, certifications, social_links)
values (
  '6fffb26f-86dd-4dc6-9abc-948cb599edb3',
  'Maya Reyes',
  'Founder of FlowState Yoga. 200h RYT, prenatal specialist, and breathwork coach focused on mindful movement and sustainable growth.',
  'https://images.unsplash.com/photo-1556817411-31ae72fa3ea0?auto=format&fit=crop&w=600&q=80',
  array['Vinyasa', 'Prenatal', 'Breathwork'],
  array['RYT-200', 'Prenatal Yoga Alliance'],
  jsonb_build_object(
    'instagram', 'https://instagram.com/flowstate.maya',
    'website', 'https://flowstate.studio',
    'youtube', 'https://youtube.com/@flowstateflow'
  )
)
on conflict (user_id) do update set
  display_name = excluded.display_name,
  bio = excluded.bio,
  avatar_url = excluded.avatar_url,
  specialties = excluded.specialties,
  certifications = excluded.certifications,
  social_links = excluded.social_links;

insert into public.studios (id, owner_id, slug, title, subtitle, theme, hero_media, published, published_version)
values (
  '3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e',
  '6fffb26f-86dd-4dc6-9abc-948cb599edb3',
  'flowstate-yoga',
  'FlowState Yoga Studio',
  'Mindful movement for busy creatives—merge breath, flow, and community.',
  jsonb_build_object(
    'accentColor', '#ff8c42',
    'background', '#fdfdfb',
    'hero', jsonb_build_object('variant', 'sunrise-gradient')
  ),
  jsonb_build_object(
    'type', 'image',
    'src', 'https://images.unsplash.com/photo-1526401281623-7aeef2181c6d?auto=format&fit=crop&w=1200&q=80',
    'alt', 'Sunlit studio with yoga mats'
  ),
  true,
  1
)
on conflict (id) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  theme = excluded.theme,
  hero_media = excluded.hero_media,
  published = excluded.published,
  published_version = excluded.published_version;

insert into public.studio_members (id, studio_id, user_id, role)
values (
  'a20434a2-fca7-4e1b-93ae-79a5d4c5f531',
  '3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e',
  '6fffb26f-86dd-4dc6-9abc-948cb599edb3',
  'owner'
)
on conflict (studio_id, user_id) do update set role = excluded.role;

insert into public.studio_versions (id, studio_id, version, label, description, blocks, ai_summary, created_by)
values (
  'd9f3d7a0-0fb9-4ad9-9f2d-2bb19f9e437f',
  '3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e',
  1,
  'Launch layout',
  'Hero, instructor bio, live schedule, pricing, testimonials, and on-demand flow library.',
  jsonb_build_object(
    'sections', jsonb_build_array(
      jsonb_build_object(
        'type', 'hero',
        'headline', 'Move with clarity, breathe with intention.',
        'cta', jsonb_build_object('label', 'Book your first class free', 'href', '/studio/flowstate-yoga/book')
      ),
      jsonb_build_object(
        'type', 'bio',
        'headline', 'Meet Maya',
        'content', 'Creative director turned yoga instructor blending mindful flow, mobility, and breathwork.'
      ),
      jsonb_build_object(
        'type', 'schedule',
        'headline', 'This week''s live sessions',
        'source', 'classes'
      ),
      jsonb_build_object(
        'type', 'pricing',
        'plans', jsonb_build_array(
          jsonb_build_object('name', 'Monthly Unlimited', 'price', 129, 'features', array['All live classes', 'On-demand library', 'Community chat']),
          jsonb_build_object('name', 'Drop-In', 'price', 25, 'features', array['Any live class', '48h replay'])
        )
      ),
      jsonb_build_object(
        'type', 'testimonials',
        'entries', jsonb_build_array(
          jsonb_build_object('quote', 'Maya''s classes ground me before big creative presentations.', 'author', 'Jules — Product Designer')
        )
      )
    )
  ),
  'Focus on choice architecture: clear hero CTA, social proof, and distinct recurring vs. drop-in paths.',
  '6fffb26f-86dd-4dc6-9abc-948cb599edb3'
)
on conflict (studio_id, version) do update set
  label = excluded.label,
  description = excluded.description,
  blocks = excluded.blocks,
  ai_summary = excluded.ai_summary;

insert into public.materials (id, studio_id, title, description, media_type, storage_path, external_url, visibility, metadata, created_by)
values
  (
    'f52f7f5a-9690-4a78-b1a7-96fdde26f481',
    '3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e',
    'Foundations Flow — 30 min',
    'Gentle vinyasa to reset posture and nervous system.',
    'video',
    null,
    'https://player.vimeo.com/video/76979871',
    'enrolled_only',
    jsonb_build_object('lengthMinutes', 30, 'equipment', array['Mat', 'Blocks optional']),
    '6fffb26f-86dd-4dc6-9abc-948cb599edb3'
  ),
  (
    '8aa35337-83d9-4f02-bb4f-c909d0c81f2c',
    '3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e',
    'Creative Pause Breathwork',
    'Five-minute box breathing audio reset for mid-day focus.',
    'audio',
    null,
    'https://assets.mixkit.co/music/preview/mixkit-zen-garden-hip-hop-asset-281.wav',
    'public',
    jsonb_build_object('lengthMinutes', 5, 'tempo', 'slow'),
    '6fffb26f-86dd-4dc6-9abc-948cb599edb3'
  )
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  external_url = excluded.external_url,
  visibility = excluded.visibility,
  metadata = excluded.metadata;

insert into public.classes (id, studio_id, title, description, delivery_type, start_time, end_time, timezone, capacity, price_cents, currency, is_recurring, recurrence_rule, video_provider, video_room_id, video_config, materials_snapshot)
values
  (
    'af8fde1d-7d52-4f09-bd79-a5d29b56fb68',
    '3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e',
    'Sunrise Power Flow',
    'Energizing vinyasa with breath pacing and core ignition.',
    'virtual_live',
    timezone('utc', now() + interval '1 day' + interval '13 hours'),
    timezone('utc', now() + interval '1 day' + interval '14 hours'),
    'America/Los_Angeles',
    24,
    2000,
    'USD',
    true,
    'FREQ=WEEKLY;BYDAY=MO,WE,FR',
    'daily',
    'flowstate-sunrise',
    jsonb_build_object('roomUrl', 'https://flowstate.daily.co/sunrise'),
    jsonb_build_object('materials', array['f52f7f5a-9690-4a78-b1a7-96fdde26f481'])
  ),
  (
    '5a653bc6-a37c-4e0e-a0f9-1333712fbadb',
    '3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e',
    'Creative Reset Yin',
    'Slow yin session to unwind hips and shoulders after long desk days.',
    'on_demand',
    null,
    null,
    null,
    null,
    1500,
    'USD',
    false,
    null,
    'vimeo',
    'flowstate-reset',
    jsonb_build_object('videoUrl', 'https://player.vimeo.com/video/76979871'),
    jsonb_build_object('materials', array['8aa35337-83d9-4f02-bb4f-c909d0c81f2c'])
  )
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  delivery_type = excluded.delivery_type,
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  timezone = excluded.timezone,
  capacity = excluded.capacity,
  price_cents = excluded.price_cents,
  is_recurring = excluded.is_recurring,
  recurrence_rule = excluded.recurrence_rule,
  video_provider = excluded.video_provider,
  video_room_id = excluded.video_room_id,
  video_config = excluded.video_config,
  materials_snapshot = excluded.materials_snapshot;

insert into public.class_occurrences (id, class_id, start_time, end_time, status)
values
  (
    '9a40b9d0-6e82-4f0d-b0fa-32db06d4070a',
    'af8fde1d-7d52-4f09-bd79-a5d29b56fb68',
    timezone('utc', now() + interval '1 day' + interval '13 hours'),
    timezone('utc', now() + interval '1 day' + interval '14 hours'),
    'scheduled'
  ),
  (
    'f4f5f9cf-78db-4ed6-a69d-aa76a89c0dc1',
    'af8fde1d-7d52-4f09-bd79-a5d29b56fb68',
    timezone('utc', now() + interval '3 day' + interval '13 hours'),
    timezone('utc', now() + interval '3 day' + interval '14 hours'),
    'scheduled'
  )
on conflict (id) do nothing;

insert into public.class_materials (class_id, material_id)
values
  ('af8fde1d-7d52-4f09-bd79-a5d29b56fb68', 'f52f7f5a-9690-4a78-b1a7-96fdde26f481'),
  ('5a653bc6-a37c-4e0e-a0f9-1333712fbadb', '8aa35337-83d9-4f02-bb4f-c909d0c81f2c')
on conflict do nothing;

commit;

