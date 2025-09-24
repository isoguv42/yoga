alter table public.studio_versions
  add column if not exists html_snapshot text,
  add column if not exists css_snapshot text;
