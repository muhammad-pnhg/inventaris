create table if not exists app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table app_settings enable row level security;

insert into app_settings (key, value) values
  ('school_name', 'MI Ya Bakii Kuripan Kidul'),
  ('app_name', 'Sistem Informasi Inventaris Laboratorium Komputer')
on conflict (key) do nothing;
