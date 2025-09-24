create or replace function public.is_studio_collaborator(p_studio_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as
$$
  select exists (
    select 1
    from public.studios s
    where s.id = p_studio_id
      and (
        s.owner_id = auth.uid()
        or exists (
          select 1
          from public.studio_members sm
          where sm.studio_id = p_studio_id
            and sm.user_id = auth.uid()
        )
      )
  );
$$;

do $$
begin
  -- Update studios policies
  if exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studios' and policyname = 'public studios selectable'
  ) then
    drop policy "public studios selectable" on public.studios;
  end if;

  create policy "public studios selectable" on public.studios
    for select using (
      published
      or auth.uid() = owner_id
      or public.is_studio_collaborator(id)
    );

  if exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studios' and policyname = 'owners manage studios'
  ) then
    drop policy "owners manage studios" on public.studios;
  end if;

  create policy "owners manage studios" on public.studios
    for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

  -- Studio versions
  if exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studio_versions' and policyname = 'studio versions visible to collaborators'
  ) then
    drop policy "studio versions visible to collaborators" on public.studio_versions;
  end if;

  create policy "studio versions visible to collaborators" on public.studio_versions
    for select using (public.is_studio_collaborator(studio_id) or auth.uid() = (select owner_id from public.studios where id = studio_id));

  if exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studio_versions' and policyname = 'studio versions editable by owner'
  ) then
    drop policy "studio versions editable by owner" on public.studio_versions;
  end if;

  create policy "studio versions editable by owner" on public.studio_versions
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

  -- Classes
  if exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'classes' and policyname = 'classes visible to public studios'
  ) then
    drop policy "classes visible to public studios" on public.classes;
  end if;

  create policy "classes visible to public studios" on public.classes
    for select using (
      public.is_studio_collaborator(studio_id)
      or exists (
        select 1 from public.studios s
        where s.id = studio_id and s.published
      )
    );

  if exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'classes' and policyname = 'classes manageable by owner'
  ) then
    drop policy "classes manageable by owner" on public.classes;
  end if;

  create policy "classes manageable by owner" on public.classes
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

  -- Studio members (simplify select to avoid recursion)
  if exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studio_members' and policyname = 'studio membership visible to collaborators'
  ) then
    drop policy "studio membership visible to collaborators" on public.studio_members;
  end if;

  create policy "studio membership visible to collaborators" on public.studio_members
    for select using (
      auth.uid() = user_id
      or public.is_studio_collaborator(studio_id)
    );
end $$;
