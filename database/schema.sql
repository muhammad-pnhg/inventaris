create extension if not exists "pgcrypto";

create type user_role as enum ('Admin');
create type user_status as enum ('Aktif', 'Nonaktif');
create type item_condition as enum ('Baik', 'Rusak Ringan', 'Rusak Berat');
create type item_status as enum ('Tersedia', 'Digunakan', 'Perawatan', 'Tidak Aktif');
create type loan_status as enum ('Dipinjam', 'Dikembalikan', 'Proses', 'Dibatalkan');
create type maintenance_status as enum ('Terjadwal', 'Proses', 'Selesai');

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  username text not null unique,
  password_hash text,
  role user_role not null default 'Admin',
  status user_status not null default 'Aktif',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  person_in_charge text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category_id uuid references categories(id) on delete set null,
  room_id uuid references rooms(id) on delete set null,
  quantity integer not null default 1 check (quantity >= 0),
  condition item_condition not null default 'Baik',
  status item_status not null default 'Tersedia',
  entry_date date not null default current_date,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists loans (
  id uuid primary key default gen_random_uuid(),
  borrower_name text not null,
  borrower_phone text,
  item_id uuid not null references items(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  loan_date date not null default current_date,
  expected_return_date date,
  purpose text,
  status loan_status not null default 'Dipinjam',
  created_by uuid references app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists returns (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references loans(id) on delete cascade,
  return_date date not null default current_date,
  returned_quantity integer not null check (returned_quantity > 0),
  return_condition item_condition not null default 'Baik',
  notes text,
  created_by uuid references app_users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists maintenance_records (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items(id) on delete cascade,
  schedule_date date not null default current_date,
  condition_before item_condition not null,
  status maintenance_status not null default 'Terjadwal',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references app_users(id) on delete set null,
  user_name text not null,
  role user_role not null,
  activity text not null,
  description text,
  created_at timestamptz not null default now()
);

create index if not exists idx_items_category_id on items(category_id);
create index if not exists idx_items_room_id on items(room_id);
create index if not exists idx_loans_item_id on loans(item_id);
create index if not exists idx_returns_loan_id on returns(loan_id);
create index if not exists idx_activity_logs_created_at on activity_logs(created_at desc);

alter table app_users enable row level security;
alter table app_settings enable row level security;
alter table categories enable row level security;
alter table rooms enable row level security;
alter table items enable row level security;
alter table loans enable row level security;
alter table returns enable row level security;
alter table maintenance_records enable row level security;
alter table activity_logs enable row level security;

insert into app_users (name, username, role, status) values
  ('Administrator', 'admin', 'Admin', 'Aktif')
on conflict (username) do nothing;

insert into app_settings (key, value) values
  ('school_name', 'SD N 02 Tegalpingen'),
  ('app_name', 'Sistem Informasi Inventaris Barang'),
  ('school_address', 'Tegalpingen, Kecamatan Pengadegan, Kabupaten Purbalingga'),
  ('school_city', 'Tegalpingen')
on conflict (key) do nothing;

insert into categories (name) values
  ('Komputer'), ('Jaringan'), ('Periferal'), ('Furniture'), ('Software')
on conflict (name) do nothing;

insert into rooms (name, person_in_charge) values
  ('Lab Komputer 1', 'Ibu Siti Aminah'),
  ('Lab Komputer 2', 'Bapak Ahmad Fauzi'),
  ('Ruang Server', 'Administrator'),
  ('Gudang Lab', 'Bapak Nur Hidayat')
on conflict (name) do nothing;

insert into items (code, name, category_id, room_id, quantity, condition, status, entry_date, description)
select 'LAB-PC-001', 'PC Client Lenovo', c.id, r.id, 24, 'Baik', 'Tersedia', '2026-01-10', 'Komputer client pembelajaran'
from categories c, rooms r where c.name = 'Komputer' and r.name = 'Lab Komputer 1'
on conflict (code) do nothing;

insert into items (code, name, category_id, room_id, quantity, condition, status, entry_date, description)
select 'LAB-SRV-001', 'Server Lokal', c.id, r.id, 1, 'Baik', 'Digunakan', '2026-01-15', 'Server lokal lab komputer'
from categories c, rooms r where c.name = 'Komputer' and r.name = 'Ruang Server'
on conflict (code) do nothing;

insert into items (code, name, category_id, room_id, quantity, condition, status, entry_date, description)
select 'NET-RTR-002', 'Router MikroTik', c.id, r.id, 2, 'Baik', 'Tersedia', '2026-02-02', 'Router jaringan laboratorium'
from categories c, rooms r where c.name = 'Jaringan' and r.name = 'Ruang Server'
on conflict (code) do nothing;

insert into items (code, name, category_id, room_id, quantity, condition, status, entry_date, description)
select 'PRJ-EP-004', 'Proyektor Epson', c.id, r.id, 2, 'Rusak Ringan', 'Perawatan', '2026-03-05', 'Perlu pengecekan lampu'
from categories c, rooms r where c.name = 'Periferal' and r.name = 'Lab Komputer 2'
on conflict (code) do nothing;

insert into items (code, name, category_id, room_id, quantity, condition, status, entry_date, description)
select 'KBD-USB-038', 'Keyboard USB', c.id, r.id, 38, 'Baik', 'Tersedia', '2026-03-11', 'Keyboard cadangan'
from categories c, rooms r where c.name = 'Periferal' and r.name = 'Gudang Lab'
on conflict (code) do nothing;

insert into items (code, name, category_id, room_id, quantity, condition, status, entry_date, description)
select 'CHR-LAB-030', 'Kursi Laboratorium', c.id, r.id, 30, 'Rusak Berat', 'Tidak Aktif', '2026-04-01', 'Sebagian kaki kursi rusak'
from categories c, rooms r where c.name = 'Furniture' and r.name = 'Lab Komputer 1'
on conflict (code) do nothing;

insert into activity_logs (user_name, role, activity, description)
values
  ('Administrator', 'Admin', 'Menambah data barang', 'PC Client Lenovo ditambahkan'),
  ('Administrator', 'Admin', 'Memproses peminjaman', 'Laptop Guru dipinjam'),
  ('Administrator', 'Admin', 'Update kondisi barang', 'Proyektor masuk perawatan')
on conflict do nothing;
