-- Enable required extensions -------------------------------------------------

create extension if not exists "uuid-ossp" with schema public;

-- Utility trigger ------------------------------------------------------------

create or replace function public.moddatetime()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Custom enum types ----------------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_type where typname = 'class_delivery_type') then
    create type public.class_delivery_type as enum (
      'in_person',
      'virtual_live',
      'on_demand'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'material_visibility') then
    create type public.material_visibility as enum (
      'public',
      'enrolled_only',
      'private'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'booking_status') then
    create type public.booking_status as enum (
      'pending',
      'confirmed',
      'cancelled',
      'completed',
      'refunded'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'studio_role') then
    create type public.studio_role as enum (
      'owner',
      'coach',
      'assistant',
      'member'
    );
  end if;
end $$;

-- Profiles -------------------------------------------------------------------

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  bio text,
  avatar_url text,
  specialties text[] default '{}',
  certifications text[] default '{}',
  social_links jsonb default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'handle_profiles_updated'
  ) then
    create trigger handle_profiles_updated
      before update on public.profiles
      for each row
      execute procedure public.moddatetime(updated_at);
  end if;
end $$;

-- Studios --------------------------------------------------------------------

create table if not exists public.studios (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  title text not null,
  subtitle text,
  theme jsonb default '{}'::jsonb,
  hero_media jsonb,
  published boolean not null default false,
  published_version integer,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'handle_studios_updated'
  ) then
    create trigger handle_studios_updated
      before update on public.studios
      for each row
      execute procedure public.moddatetime(updated_at);
  end if;
end $$;

-- Studio versions ------------------------------------------------------------

create table if not exists public.studio_versions (
  id uuid primary key default uuid_generate_v4(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  version integer not null,
  label text,
  description text,
  blocks jsonb not null,
  ai_summary text,
  created_by uuid not null references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (studio_id, version)
);

-- Classes --------------------------------------------------------------------

create table if not exists public.classes (
  id uuid primary key default uuid_generate_v4(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  title text not null,
  description text,
  delivery_type public.class_delivery_type not null default 'virtual_live',
  start_time timestamptz,
  end_time timestamptz,
  timezone text,
  capacity integer,
  price_cents integer default 0,
  currency char(3) default 'USD',
  is_recurring boolean default false,
  recurrence_rule text,
  video_provider text,
  video_room_id text,
  video_config jsonb default '{}'::jsonb,
  materials_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'handle_classes_updated'
  ) then
    create trigger handle_classes_updated
      before update on public.classes
      for each row
      execute procedure public.moddatetime(updated_at);
  end if;
end $$;

-- Class schedules (for recurring rules expansion) ----------------------------

create table if not exists public.class_occurrences (
  id uuid primary key default uuid_generate_v4(),
  class_id uuid not null references public.classes(id) on delete cascade,
  start_time timestamptz not null,
  end_time timestamptz not null,
  status text default 'scheduled',
  created_at timestamptz not null default timezone('utc', now())
);

-- Bookings -------------------------------------------------------------------

create table if not exists public.class_bookings (
  id uuid primary key default uuid_generate_v4(),
  class_id uuid not null references public.classes(id) on delete cascade,
  occurrence_id uuid references public.class_occurrences(id) on delete set null,
  student_id uuid not null references auth.users(id) on delete cascade,
  status public.booking_status not null default 'pending',
  price_paid_cents integer,
  currency char(3),
  access_pass jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'handle_class_bookings_updated'
  ) then
    create trigger handle_class_bookings_updated
      before update on public.class_bookings
      for each row
      execute procedure public.moddatetime(updated_at);
  end if;
end $$;

-- Materials ------------------------------------------------------------------

create table if not exists public.materials (
  id uuid primary key default uuid_generate_v4(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  title text not null,
  description text,
  media_type text not null,
  storage_path text,
  external_url text,
  visibility public.material_visibility not null default 'private',
  metadata jsonb default '{}'::jsonb,
  created_by uuid not null references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'handle_materials_updated'
  ) then
    create trigger handle_materials_updated
      before update on public.materials
      for each row
      execute procedure public.moddatetime(updated_at);
  end if;
end $$;

create table if not exists public.class_materials (
  class_id uuid not null references public.classes(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  primary key (class_id, material_id)
);

-- Studio members -------------------------------------------------------------

create table if not exists public.studio_members (
  id uuid primary key default uuid_generate_v4(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.studio_role not null default 'member',
  joined_at timestamptz not null default timezone('utc', now()),
  unique (studio_id, user_id)
);

-- AI Command log -------------------------------------------------------------

create table if not exists public.ai_action_logs (
  id uuid primary key default uuid_generate_v4(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  command text not null,
  response jsonb,
  undo_snapshot jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

-- Notifications --------------------------------------------------------------

create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  payload jsonb not null,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

-- Policies -------------------------------------------------------------------

-- Profiles
alter table public.profiles enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and name = 'profiles are viewable by owner'
  ) then
    create policy "profiles are viewable by owner" on public.profiles
      for select using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and name = 'profiles are updatable by owner'
  ) then
    create policy "profiles are updatable by owner" on public.profiles
      for update using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and name = 'profiles are insertable by owner'
  ) then
    create policy "profiles are insertable by owner" on public.profiles
      for insert with check (auth.uid() = user_id);
  end if;
end $$;

-- Studios
alter table public.studios enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studios' and name = 'public studios selectable'
  ) then
    create policy "public studios selectable" on public.studios
      for select
      using (
        published
        or auth.uid() = owner_id
        or exists (
          select 1 from public.studio_members m
          where m.studio_id = id and m.user_id = auth.uid()
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studios' and name = 'owners manage studios'
  ) then
    create policy "owners manage studios" on public.studios
      for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
  end if;
end $$;

-- Studio versions
alter table public.studio_versions enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studio_versions' and name = 'studio versions visible to collaborators'
  ) then
    create policy "studio versions visible to collaborators" on public.studio_versions
      for select using (
        exists (
          select 1 from public.studios s
          where s.id = studio_id
            and (
              s.published
              or s.owner_id = auth.uid()
              or exists (
                select 1 from public.studio_members m
                where m.studio_id = s.id and m.user_id = auth.uid()
              )
            )
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studio_versions' and name = 'studio versions editable by owner'
  ) then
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
  end if;
end $$;

-- Classes
alter table public.classes enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'classes' and name = 'classes visible to public studios'
  ) then
    create policy "classes visible to public studios" on public.classes
      for select using (
        exists (
          select 1 from public.studios s
          where s.id = studio_id and (
            s.published
            or s.owner_id = auth.uid()
            or exists (
              select 1 from public.studio_members m
              where m.studio_id = s.id and m.user_id = auth.uid()
            )
          )
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'classes' and name = 'classes manageable by owner'
  ) then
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
  end if;
end $$;

-- Class occurrences
alter table public.class_occurrences enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'class_occurrences' and name = 'occurrences follow class visibility'
  ) then
    create policy "occurrences follow class visibility" on public.class_occurrences
      for select using (
        exists (
          select 1 from public.classes c
          join public.studios s on s.id = c.studio_id
          where c.id = class_id and (
            s.published
            or s.owner_id = auth.uid()
            or exists (
              select 1 from public.studio_members m
              where m.studio_id = s.id and m.user_id = auth.uid()
            )
          )
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'class_occurrences' and name = 'occurrences manageable by owner'
  ) then
    create policy "occurrences manageable by owner" on public.class_occurrences
      for all using (
        exists (
          select 1 from public.classes c
          join public.studios s on s.id = c.studio_id
          where c.id = class_id and s.owner_id = auth.uid()
        )
      ) with check (
        exists (
          select 1 from public.classes c
          join public.studios s on s.id = c.studio_id
          where c.id = class_id and s.owner_id = auth.uid()
        )
      );
  end if;
end $$;

-- Class bookings
alter table public.class_bookings enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'class_bookings' and name = 'bookings visible to owners and attendees'
  ) then
    create policy "bookings visible to owners and attendees" on public.class_bookings
      for select using (
        auth.uid() = student_id or
        exists (
          select 1 from public.classes c
          join public.studios s on s.id = c.studio_id
          where c.id = class_id and s.owner_id = auth.uid()
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'class_bookings' and name = 'students manage own bookings'
  ) then
    create policy "students manage own bookings" on public.class_bookings
      for all using (auth.uid() = student_id) with check (auth.uid() = student_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'class_bookings' and name = 'owners manage class bookings'
  ) then
    create policy "owners manage class bookings" on public.class_bookings
      for all using (
        exists (
          select 1 from public.classes c
          join public.studios s on s.id = c.studio_id
          where c.id = class_id and s.owner_id = auth.uid()
        )
      ) with check (
        exists (
          select 1 from public.classes c
          join public.studios s on s.id = c.studio_id
          where c.id = class_id and s.owner_id = auth.uid()
        )
      );
  end if;
end $$;

-- Materials
alter table public.materials enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'materials' and name = 'materials visible based on studio'
  ) then
    create policy "materials visible based on studio" on public.materials
      for select using (
        case visibility
          when 'public' then true
          when 'enrolled_only' then exists (
            select 1 from public.studio_members m
            where m.studio_id = studio_id and m.user_id = auth.uid()
          )
          when 'private' then exists (
            select 1 from public.studios s
            where s.id = studio_id and (
              s.owner_id = auth.uid()
              or exists (
                select 1 from public.studio_members m
                where m.studio_id = studio_id and m.user_id = auth.uid() and m.role in ('owner','coach','assistant')
              )
            )
          )
        end
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'materials' and name = 'materials managed by owners and coaches'
  ) then
    create policy "materials managed by owners and coaches" on public.materials
      for all using (
        exists (
          select 1 from public.studio_members m
          where m.studio_id = studio_id
            and m.user_id = auth.uid()
            and m.role in ('owner','coach')
        )
      ) with check (
        exists (
          select 1 from public.studio_members m
          where m.studio_id = studio_id
            and m.user_id = auth.uid()
            and m.role in ('owner','coach')
        )
      );
  end if;
end $$;

-- Class materials join table inherits class/material policies
alter table public.class_materials enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'class_materials' and name = 'class_materials managed by owners'
  ) then
    create policy "class_materials managed by owners" on public.class_materials
      for all using (
        exists (
          select 1 from public.classes c
          join public.studios s on s.id = c.studio_id
          where c.id = class_id and s.owner_id = auth.uid()
        )
      ) with check (
        exists (
          select 1 from public.classes c
          join public.studios s on s.id = c.studio_id
          where c.id = class_id and s.owner_id = auth.uid()
        )
      );
  end if;
end $$;

-- Studio members
alter table public.studio_members enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studio_members' and name = 'studio membership visible to collaborators'
  ) then
    create policy "studio membership visible to collaborators" on public.studio_members
      for select using (
        exists (
          select 1 from public.studios s
          where s.id = studio_id and (
            s.owner_id = auth.uid()
            or exists (
              select 1 from public.studio_members m
              where m.studio_id = studio_id and m.user_id = auth.uid()
            )
          )
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'studio_members' and name = 'owners manage memberships'
  ) then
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
  end if;
end $$;

-- AI action logs
alter table public.ai_action_logs enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'ai_action_logs' and name = 'ai logs visible to collaborators'
  ) then
    create policy "ai logs visible to collaborators" on public.ai_action_logs
      for select using (
        exists (
          select 1 from public.studios s
          where s.id = studio_id and (
            s.owner_id = auth.uid()
            or exists (
              select 1 from public.studio_members m
              where m.studio_id = studio_id and m.user_id = auth.uid()
            )
          )
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'ai_action_logs' and name = 'ai logs insertable by collaborators'
  ) then
    create policy "ai logs insertable by collaborators" on public.ai_action_logs
      for insert with check (
        exists (
          select 1 from public.studio_members m
          where m.studio_id = studio_id and m.user_id = auth.uid()
        )
        or exists (
          select 1 from public.studios s
          where s.id = studio_id and s.owner_id = auth.uid()
        )
      );
  end if;
end $$;

-- Notifications
alter table public.notifications enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'notifications' and name = 'notifications visible to recipient'
  ) then
    create policy "notifications visible to recipient" on public.notifications
      for select using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'notifications' and name = 'notifications manageable by recipient'
  ) then
    create policy "notifications manageable by recipient" on public.notifications
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;


