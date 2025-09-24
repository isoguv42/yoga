alter table public.studio_versions enable row level security;

do $$
begin
  if exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'studio_versions'
      and policyname = 'studio versions insert by collaborators'
  ) then
    drop policy "studio versions insert by collaborators" on public.studio_versions;
  end if;

  create policy "studio versions insert by collaborators" on public.studio_versions
    for insert with check (
      exists (
        select 1 from public.studios s
        where s.id = studio_id
          and (
            s.owner_id = auth.uid()
            or public.is_studio_collaborator(studio_id)
          )
      )
    );
end $$;
