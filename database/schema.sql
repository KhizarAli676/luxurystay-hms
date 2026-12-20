-- =====================================================================
-- LuxuryStay Hotel Management System: Supabase schema
-- Run this whole file once in Supabase > SQL Editor > New query > Run.
-- It is safe to run on an empty project.
-- =====================================================================
create extension if not exists btree_gist;

-- ---------- Tables ----------
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null default '',
  email      text,
  role       text not null default 'guest' check (role in ('admin','manager','receptionist','housekeeping','guest')),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.rooms (
  id         uuid primary key default gen_random_uuid(),
  number     text not null unique,
  type       text not null default 'Standard' check (type in ('Standard','Deluxe','Suite')),
  price      numeric(10,2) not null check (price >= 0),
  status     text not null default 'available' check (status in ('available','reserved','occupied','cleaning','maintenance')),
  created_at timestamptz not null default now()
);

create table public.guests (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text,
  phone       text,
  preferences text,
  created_at  timestamptz not null default now()
);

create table public.bookings (
  id         uuid primary key default gen_random_uuid(),
  guest_id   uuid not null references public.guests(id),
  room_id    uuid not null references public.rooms(id),
  check_in   date not null,
  check_out  date not null,
  status     text not null default 'reserved' check (status in ('reserved','checked-in','checked-out','cancelled')),
  source     text not null default 'staff' check (source in ('staff','online')),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  check (check_out > check_in),
  -- The database itself refuses two active bookings for the same room on overlapping dates
  constraint no_double_booking exclude using gist (room_id with =, daterange(check_in, check_out) with &&)
    where (status in ('reserved','checked-in'))
);

create table public.booking_extras (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  name       text not null,
  price      numeric(10,2) not null check (price >= 0),
  created_at timestamptz not null default now()
);

create table public.tasks (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.rooms(id),
  room_number text,
  type        text not null default 'cleaning' check (type in ('cleaning','maintenance','service')),
  description text not null,
  status      text not null default 'open' check (status in ('open','in-progress','done')),
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);

create table public.feedback (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid default auth.uid(),
  name       text,
  rating     int not null check (rating between 1 and 5),
  comment    text,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  message    text not null,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.settings (
  id       int primary key default 1 check (id = 1),
  tax_rate numeric(5,2) not null default 10 check (tax_rate between 0 and 100),
  policy   text not null default 'Check-in from 2 PM. Check-out by 12 PM.',
  services jsonb not null default '[{"name":"Room service","price":25},{"name":"Laundry","price":15},{"name":"Transport","price":40},{"name":"Wake-up call","price":0}]'
);

create index on public.bookings (room_id);
create index on public.bookings (guest_id);
create index on public.tasks (room_id);

-- ---------- Role helpers (used by the security policies) ----------
create function public.is_role(variadic roles text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and active and role = any(roles));
$$;
create function public.is_admin()  returns boolean language sql stable security definer set search_path = public as $$ select public.is_role('admin') $$;
create function public.is_mgmt()   returns boolean language sql stable security definer set search_path = public as $$ select public.is_role('admin','manager') $$;
create function public.is_front()  returns boolean language sql stable security definer set search_path = public as $$ select public.is_role('admin','manager','receptionist') $$;
create function public.is_staff()  returns boolean language sql stable security definer set search_path = public as $$ select public.is_role('admin','manager','receptionist','housekeeping') $$;
create function public.is_guest()  returns boolean language sql stable security definer set search_path = public as $$ select public.is_role('guest') $$;

-- ---------- Triggers ----------
-- New sign-ups always become guests. Staff roles can only be given by an admin.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name, email) values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), new.email)
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.profiles_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.id = auth.uid() and old.role = 'admin' and (new.role <> 'admin' or not new.active) then
    raise exception 'You cannot demote or deactivate your own admin account';
  end if;
  return new;
end $$;
create trigger profiles_guard before update on public.profiles for each row execute function public.profiles_guard();

create function public.notify(msg text) returns void language sql security definer set search_path = public as $$
  insert into notifications (message) values (msg);
$$;

create function public.bookings_before_insert() returns trigger language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where id = new.room_id;
  if r.status = 'maintenance' then raise exception 'Room % is under maintenance', r.number; end if;
  return new;
end $$;
create trigger bookings_before_insert before insert on public.bookings for each row execute function public.bookings_before_insert();

create function public.bookings_after_insert() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform notify('New booking for room ' || (select number from rooms where id = new.room_id));
  return new;
end $$;
create trigger bookings_after_insert after insert on public.bookings for each row execute function public.bookings_after_insert();

create function public.tasks_before_insert() returns trigger language plpgsql security definer set search_path = public as $$
begin
  select number into new.room_number from rooms where id = new.room_id;
  return new;
end $$;
create trigger tasks_before_insert before insert on public.tasks for each row execute function public.tasks_before_insert();

create function public.tasks_after_insert() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.type = 'maintenance' and is_staff() then update rooms set status = 'maintenance' where id = new.room_id; end if;
  perform notify(new.type || ' request for room ' || new.room_number || ': ' || new.description);
  return new;
end $$;
create trigger tasks_after_insert after insert on public.tasks for each row execute function public.tasks_after_insert();

-- Finishing a cleaning/maintenance job puts the room back in service
create function public.tasks_after_update() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'done' and old.status <> 'done' and new.type in ('cleaning','maintenance') then
    update rooms set status = 'available' where id = new.room_id and status in ('cleaning','maintenance');
  end if;
  return new;
end $$;
create trigger tasks_after_update after update on public.tasks for each row execute function public.tasks_after_update();

-- Feedback always carries the real name of the logged-in user
create function public.feedback_before_insert() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  select name into new.name from profiles where id = auth.uid();
  return new;
end $$;
create trigger feedback_before_insert before insert on public.feedback for each row execute function public.feedback_before_insert();

-- ---------- Functions the website calls ----------
create function public.change_booking_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
declare b bookings; r rooms;
begin
  if not is_front() then raise exception 'You do not have access to this'; end if;
  select * into b from bookings where id = p_id for update;
  if not found then raise exception 'Booking not found'; end if;
  if not ((b.status = 'reserved' and p_status in ('checked-in','cancelled')) or (b.status = 'checked-in' and p_status = 'checked-out')) then
    raise exception 'Cannot change from % to %', b.status, p_status;
  end if;
  update bookings set status = p_status where id = p_id;
  select * into r from rooms where id = b.room_id;
  if p_status = 'checked-in' then
    update rooms set status = 'occupied' where id = r.id;
  elsif p_status = 'checked-out' then
    update rooms set status = 'cleaning' where id = r.id;
    insert into tasks (room_id, type, description) values (r.id, 'cleaning', 'Clean room after check-out');
    perform notify('Room ' || r.number || ' checked out and needs cleaning');
  elsif p_status = 'cancelled' then
    update rooms set status = 'available' where id = r.id and status = 'reserved';
  end if;
end $$;

create function public.add_extra(p_booking uuid, p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare price numeric; b bookings;
begin
  if not is_front() then raise exception 'You do not have access to this'; end if;
  select (x->>'price')::numeric into price from settings, jsonb_array_elements(services) x where x->>'name' = p_name limit 1;
  if price is null then raise exception 'Unknown service'; end if;
  select * into b from bookings where id = p_booking;
  if not found or b.status in ('checked-out','cancelled') then raise exception 'Booking is closed'; end if;
  insert into booking_extras (booking_id, name, price) values (p_booking, p_name, price);
end $$;

create function public.set_room_status(p_room uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'You do not have access to this'; end if;
  update rooms set status = p_status where id = p_room;
end $$;

-- Guests may pick a room for a request, but must not see prices or status
create function public.list_room_numbers() returns table (id uuid, number text)
language sql stable security definer set search_path = public as $$
  select id, number from rooms where exists (select 1 from profiles where profiles.id = auth.uid() and active) order by number;
$$;

-- ---------- Row Level Security ----------
alter table public.profiles       enable row level security;
alter table public.rooms          enable row level security;
alter table public.guests         enable row level security;
alter table public.bookings       enable row level security;
alter table public.booking_extras enable row level security;
alter table public.tasks          enable row level security;
alter table public.feedback       enable row level security;
alter table public.notifications  enable row level security;
alter table public.settings       enable row level security;

create policy profiles_read   on public.profiles for select to authenticated using (id = auth.uid() or is_admin());
create policy profiles_update on public.profiles for update to authenticated using (is_admin()) with check (is_admin());

create policy rooms_read  on public.rooms for select to authenticated using (is_staff());
create policy rooms_write on public.rooms for all    to authenticated using (is_mgmt()) with check (is_mgmt());

create policy guests_all on public.guests for all to authenticated using (is_front()) with check (is_front());

create policy bookings_read   on public.bookings for select to authenticated using (is_front());
create policy bookings_insert on public.bookings for insert to authenticated with check (is_front() and created_by = auth.uid());
create policy extras_read     on public.booking_extras for select to authenticated using (is_front());

create policy tasks_read   on public.tasks for select to authenticated using (is_staff() or created_by = auth.uid());
create policy tasks_insert on public.tasks for insert to authenticated
  with check (created_by = auth.uid() and (is_staff() or (is_guest() and type in ('service','maintenance'))));
create policy tasks_update on public.tasks for update to authenticated using (is_staff()) with check (is_staff());

create policy feedback_read   on public.feedback for select to authenticated using (is_staff());
create policy feedback_insert on public.feedback for insert to authenticated with check (is_role('admin','manager','receptionist','housekeeping','guest'));

create policy notifications_read   on public.notifications for select to authenticated using (is_staff());
create policy notifications_update on public.notifications for update to authenticated using (is_staff()) with check (is_staff());

create policy settings_read   on public.settings for select to authenticated using (is_staff());
create policy settings_update on public.settings for update to authenticated using (is_admin()) with check (is_admin());

-- ---------- Permissions ----------
revoke all on all tables    in schema public from anon;
revoke all on all functions in schema public from anon, public;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.change_booking_status(uuid, text), public.add_extra(uuid, text),
  public.set_room_status(uuid, text), public.list_room_numbers() to authenticated;
-- policy helper functions must stay callable by logged-in users
grant execute on function public.is_role(text[]), public.is_admin(), public.is_mgmt(), public.is_front(), public.is_staff(), public.is_guest() to authenticated;

-- ---------- Starter data ----------
insert into public.settings (id) values (1) on conflict do nothing;
insert into public.rooms (number, type, price) values
  ('101','Standard',90), ('102','Standard',90), ('103','Standard',90),
  ('201','Deluxe',150), ('202','Deluxe',150), ('203','Deluxe',150),
  ('301','Suite',320), ('302','Suite',320);
insert into public.guests (name, email, phone, preferences) values
  ('Ayesha Khan','ayesha@example.com','0300-1234567','Quiet room'),
  ('Daniel Moore','daniel@example.com','+44 7700 900123','Late check-out');

-- Create profiles for any users that signed up before this script ran
insert into public.profiles (id, name, email)
  select id, coalesce(raw_user_meta_data->>'name', split_part(email,'@',1)), email from auth.users
  on conflict (id) do nothing;
