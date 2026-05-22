create extension if not exists pgcrypto;

create type user_role as enum ('user', 'admin');
create type user_status as enum ('active', 'disabled');
create type meal_type as enum ('breakfast', 'lunch', 'afternoon_tea', 'dinner', 'late_night', 'snack');
create type invite_status as enum ('active', 'disabled');

create table if not exists invite_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  max_uses integer not null default 1 check (max_uses > 0),
  used_count integer not null default 0 check (used_count >= 0),
  expires_at timestamptz,
  status invite_status not null default 'active',
  note text,
  created_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role user_role not null default 'user',
  status user_status not null default 'active',
  invite_code_id uuid references invite_codes(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists user_profiles (
  user_id uuid primary key references users(id) on delete cascade,
  display_name text,
  basal_metabolic_rate integer check (basal_metabolic_rate > 0),
  target_calories integer not null check (target_calories > 0),
  height_cm integer check (height_cm > 0),
  weight_kg numeric(5, 2) check (weight_kg > 0),
  updated_at timestamptz not null default now()
);

create table if not exists meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  entry_date date not null default current_date,
  meal_type meal_type not null,
  note text,
  total_calories integer not null check (total_calories >= 0),
  commentary text not null,
  target_advice text not null,
  calorie_delta_after integer not null,
  model text not null,
  prompt_version text not null default 'v1',
  created_at timestamptz not null default now()
);

create table if not exists meal_food_items (
  id uuid primary key default gen_random_uuid(),
  meal_entry_id uuid not null references meal_entries(id) on delete cascade,
  name text not null,
  estimated_portion text not null,
  calories integer not null check (calories >= 0),
  confidence text not null check (confidence in ('low', 'medium', 'high')),
  created_at timestamptz not null default now()
);

create table if not exists daily_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  summary_date date not null,
  target_calories integer not null,
  total_calories integer not null default 0,
  calorie_delta integer not null,
  summary text,
  updated_at timestamptz not null default now(),
  unique (user_id, summary_date)
);

create table if not exists ai_analysis_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  meal_entry_id uuid references meal_entries(id) on delete set null,
  model text not null,
  prompt_version text not null default 'v1',
  status text not null check (status in ('success', 'error')),
  latency_ms integer,
  input_tokens integer,
  output_tokens integer,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists meal_entries_user_date_idx on meal_entries(user_id, entry_date desc);
create index if not exists meal_food_items_entry_idx on meal_food_items(meal_entry_id);
create index if not exists ai_analysis_logs_user_created_idx on ai_analysis_logs(user_id, created_at desc);
