alter table public.studio_members enable row level security;

do $$
begin
  if exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'studio_members'
      and policyname = 'studio membership visible to collaborators'
  ) then
    drop policy "studio membership visible to collaborators" on public.studio_members;
  end if;

  create policy "studio membership visible to collaborators" on public.studio_members
    for select using (
      auth.uid() = user_id
      or exists (
        select 1
        from public.studios s
        where s.id = studio_id
          and s.owner_id = auth.uid()
      )
    );

  if exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'studio_members'
      and policyname = 'owners manage memberships'
  ) then
    drop policy "owners manage memberships" on public.studio_members;
  end if;

  create policy "owners manage memberships" on public.studio_members
    for all using (
      exists (
        select 1 from public.studios s
        where s.id = studio_id and s.owner_id = auth.uid()
      )
    ) with check (
      exists (
        select 1 from public.studios s
        where s.id = studio_id and s.owner_id = auth.uid()
      )
    );
end $$;
