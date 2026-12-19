-- ResumeHub: Supabase > SQL Editor mein poora paste karke ek baar Run karo.

-- 1) TABLES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text default '',
  role text not null default 'user' check (role in ('user','admin')),
  is_blocked boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.resume_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  config jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'My resume',
  template text not null default 'classic',
  color text not null default '#7C3AED',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.resume_templates enable row level security;
alter table public.resumes enable row level security;

-- 2) HELPER FUNCTIONS
create function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and not is_blocked)
$$;
create function public.is_active_user() returns boolean
language sql security definer stable set search_path = public as $$
  select not exists (select 1 from profiles where id = auth.uid() and is_blocked)
$$;

-- 3) NAYA USER SIGNUP HOTE HI PROFILE BANE (role hamesha 'user')
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- 4) ROLE SIRF SQL EDITOR SE BADAL SAKTA HAI, BLOCK SIRF ADMIN KAR SAKTA HAI
create function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'Role can only be changed from the Supabase SQL editor';
  end if;
  if new.is_blocked is distinct from old.is_blocked and not public.is_admin() then
    raise exception 'Only an admin can block or unblock users';
  end if;
  new.id := old.id;
  return new;
end $$;
create trigger protect_profile_update before update on public.profiles
for each row execute function public.protect_profile();

-- 5) RLS POLICIES
create policy "profile: read own or admin" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy "profile: update own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy "profile: admin update" on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());

create policy "templates: read active" on public.resume_templates for select
  using (is_active or public.is_admin());
create policy "templates: admin write" on public.resume_templates for all
  using (public.is_admin()) with check (public.is_admin());

create policy "resumes: own all" on public.resumes for all
  using (user_id = auth.uid() and public.is_active_user())
  with check (user_id = auth.uid() and public.is_active_user());
create policy "resumes: admin read" on public.resumes for select
  using (public.is_admin());

-- 6) STARTER TEMPLATES
insert into public.resume_templates (name, config) values
  ('classic', '{"layout":"classic"}'),
  ('modern',  '{"layout":"modern"}'),
  ('sidebar', '{"layout":"sidebar"}');

-- 7) ADMIN BANANE KE LIYE (apna account signup + email verify karne ke BAAD, apni email likhkar Run karo):
-- update public.profiles set role = 'admin' where email = 'YOUR-EMAIL@gmail.com';

-- 8) API ACCESS (Data API ko tables tak pahunchne ke liye; RLS ke saath safe hai)
grant usage on schema public to anon, authenticated;
grant select on public.resume_templates to anon, authenticated;
grant insert, update, delete on public.resume_templates to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.resumes to authenticated;
