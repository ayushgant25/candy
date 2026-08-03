-- =====================================================================
-- 🌌 ALPHA LIVE STUDENT DASHBOARD - DATABASE SETUP SCRIPT
-- =====================================================================
-- Run this script in the SQL Editor of your Supabase Project Dashboard
-- to configure your tables, triggers, policies, and realtime settings.

-- 1. CLEANUP (Optional - only if resetting)
-- drop trigger if exists on_auth_user_created on auth.users;
-- drop function if exists public.handle_new_user();
-- drop table if exists public.student_profiles;
-- drop table if exists public.users_roles;

-- 2. CREATE CUSTOM ROLES TABLE
create table public.users_roles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  role text default 'student' check (role in ('student', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. CREATE STUDENT PROFILES TABLE
create table public.student_profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null,
  phone_number text,
  college_name text,
  course text not null,
  skills text not null,
  favorite_technology text not null,
  short_bio text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. CREATE USER SYNC TRIGGER
-- Automatically creates a user_roles record when a user signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users_roles (id, email, role)
  values (new.id, new.email, 'student');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. ENABLE ROW LEVEL SECURITY (RLS)
alter table public.users_roles enable row level security;
alter table public.student_profiles enable row level security;

-- 6. CONFIGURE RLS POLICIES

-- Users Roles Policies
create policy "Allow read for all authenticated users"
  on public.users_roles for select
  to authenticated
  using (true);

-- Student Profiles Policies
create policy "Allow read for all authenticated users"
  on public.student_profiles for select
  to authenticated
  using (true);

create policy "Allow insert for own profile"
  on public.student_profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Allow update for own profile"
  on public.student_profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Allow delete for admins only"
  on public.student_profiles for delete
  to authenticated
  using (
    exists (
      select 1 from public.users_roles
      where users_roles.id = auth.uid() and users_roles.role = 'admin'
    )
  );

-- 7. ENABLE REALTIME
-- Adds the student_profiles table to the realtime publication.
begin;
  -- Remove the table first to avoid duplicate errors
  alter publication supabase_realtime drop table if exists public.student_profiles;
  alter publication supabase_realtime add table public.student_profiles;
commit;

-- =====================================================================
-- 🛠️ UTILITY COMMANDS (Run separately if you need to promote an admin)
-- =====================================================================
-- To promote a specific registered email to admin:
-- update public.users_roles set role = 'admin' where email = 'admin@yourdomain.com';
