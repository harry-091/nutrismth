create extension if not exists "pgcrypto";

create or replace function public.current_user_role()
returns text
language sql
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid();
$$;

create or replace function public.lead_visible_to_current_user(lead_row public.leads)
returns boolean
language sql
security definer
set search_path = public
as $$
  select case
    when public.current_user_role() = 'admin' then true
    when public.current_user_role() = 'manager' then true
    when public.current_user_role() = 'staff' then lead_row.assigned_to = auth.uid() or lead_row.created_by = auth.uid()
    when public.current_user_role() = 'channel_partner' then lead_row.created_by = auth.uid()
    when public.current_user_role() = 'rental_team' then lead_row.category = 'rental'
    else false
  end;
$$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'customer' check (role in ('channel_partner', 'staff', 'manager', 'admin', 'rental_team', 'customer')),
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  source text not null default 'manual',
  status text not null default 'new' check (status in ('new', 'in_progress', 'follow_up', 'converted', 'dropped', 'hot_lead', 'booked')),
  category text not null default 'buy',
  lead_category text not null default 'normal' check (lead_category in ('normal', 'hot')),
  property_type text not null,
  assigned_to uuid references public.users(id) on delete set null,
  created_by uuid references public.users(id) on delete set null,
  is_confidential boolean not null default false,
  booking_value numeric,
  location text,
  follow_up_date date,
  created_at timestamptz not null default now()
);

alter table public.leads add column if not exists location text;
alter table public.leads add column if not exists lead_category text not null default 'normal';
alter table public.leads add column if not exists is_confidential boolean not null default false;

create table if not exists public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  note text not null,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.lead_history (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  action_type text not null,
  old_value text,
  new_value text,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  name text not null,
  phone text not null,
  email text not null,
  date date not null,
  message text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  title text not null,
  description text not null,
  price numeric not null check (price > 0),
  location text not null,
  type text not null,
  images text[] not null default '{}',
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'role', 'customer')
  )
  on conflict (id) do update set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.sync_appointment_to_lead()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.leads (name, phone, email, source, status, category, property_type, created_by)
  values (new.name, new.phone, new.email, 'appointment', 'new', 'appointment', 'appointment', new.user_id);
  return new;
end;
$$;

drop trigger if exists appointment_to_lead on public.appointments;
create trigger appointment_to_lead
after insert on public.appointments
for each row execute procedure public.sync_appointment_to_lead();

alter table public.users enable row level security;
alter table public.leads enable row level security;
alter table public.lead_notes enable row level security;
alter table public.lead_history enable row level security;
alter table public.appointments enable row level security;
alter table public.properties enable row level security;

drop policy if exists "users can read own profile" on public.users;
create policy "users can read own profile"
on public.users for select
to authenticated
using (
  id = auth.uid()
  or public.current_user_role() in ('channel_partner', 'staff', 'manager', 'admin', 'rental_team')
);

drop policy if exists "admin manages users" on public.users;
create policy "admin manages users"
on public.users for update
to authenticated
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

drop policy if exists "users insert own profile" on public.users;
create policy "users insert own profile"
on public.users for insert
to authenticated
with check (id = auth.uid());

drop policy if exists "public can read properties" on public.properties;
create policy "public can read properties"
on public.properties for select
to anon, authenticated
using (true);

drop policy if exists "public can submit properties" on public.properties;
create policy "public can submit properties"
on public.properties for insert
to anon, authenticated
with check (user_id is null or user_id = auth.uid());

drop policy if exists "public can submit appointments" on public.appointments;
create policy "public can submit appointments"
on public.appointments for insert
to anon, authenticated
with check (user_id is null or user_id = auth.uid());

drop policy if exists "internal can read appointments" on public.appointments;
create policy "internal can read appointments"
on public.appointments for select
to authenticated
using (public.current_user_role() in ('staff', 'manager', 'admin', 'rental_team'));

drop policy if exists "internal users can read leads by role" on public.leads;
create policy "internal users can read leads by role"
on public.leads for select
to authenticated
using (public.lead_visible_to_current_user(leads));

drop policy if exists "internal users can create leads" on public.leads;
create policy "internal users can create leads"
on public.leads for insert
to authenticated
with check (
  public.current_user_role() in ('channel_partner', 'staff', 'manager', 'admin', 'rental_team')
  and (created_by = auth.uid() or public.current_user_role() in ('manager', 'admin'))
);

drop policy if exists "staff and above update leads" on public.leads;
create policy "staff and above update leads"
on public.leads for update
to authenticated
using (
  public.current_user_role() in ('staff', 'manager', 'admin', 'rental_team')
  or (public.current_user_role() = 'channel_partner' and created_by = auth.uid())
)
with check (
  public.current_user_role() in ('staff', 'manager', 'admin', 'rental_team')
  or (public.current_user_role() = 'channel_partner' and created_by = auth.uid())
);

drop policy if exists "visible notes" on public.lead_notes;
create policy "visible notes"
on public.lead_notes for select
to authenticated
using (
  exists (select 1 from public.leads where leads.id = lead_notes.lead_id)
);

drop policy if exists "note creation" on public.lead_notes;
create policy "note creation"
on public.lead_notes for insert
to authenticated
with check (
  public.current_user_role() in ('channel_partner', 'staff', 'manager', 'admin', 'rental_team')
);

drop policy if exists "visible history" on public.lead_history;
create policy "visible history"
on public.lead_history for select
to authenticated
using (
  exists (select 1 from public.leads where leads.id = lead_history.lead_id)
);

drop policy if exists "history creation" on public.lead_history;
create policy "history creation"
on public.lead_history for insert
to authenticated
with check (
  public.current_user_role() in ('channel_partner', 'staff', 'manager', 'admin', 'rental_team')
);

insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public can view property images" on storage.objects;
create policy "public can view property images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'property-images');

drop policy if exists "public can upload property images" on storage.objects;
create policy "public can upload property images"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'property-images');

create or replace function public.dashboard_metrics()
returns table (
  total_leads bigint,
  hot_leads bigint,
  converted_leads bigint,
  follow_ups bigint,
  booked_leads bigint
)
language sql
security definer
set search_path = public
as $$
  select
    count(*) as total_leads,
    count(*) filter (where status = 'hot_lead') as hot_leads,
    count(*) filter (where status = 'converted') as converted_leads,
    count(*) filter (where status = 'follow_up') as follow_ups,
    count(*) filter (where status = 'booked') as booked_leads
  from public.leads
  where public.lead_visible_to_current_user(leads);
$$;

create or replace function public.reports_snapshot()
returns table (
  new_leads bigint,
  rental_leads bigint,
  open_follow_ups bigint,
  booked_value numeric
)
language sql
security definer
set search_path = public
as $$
  select
    count(*) filter (where status = 'new') as new_leads,
    count(*) filter (where category = 'rental') as rental_leads,
    count(*) filter (where status in ('follow_up', 'in_progress', 'hot_lead')) as open_follow_ups,
    coalesce(sum(booking_value) filter (where status = 'booked'), 0) as booked_value
  from public.leads
  where public.lead_visible_to_current_user(leads);
$$;
