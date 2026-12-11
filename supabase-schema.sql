-- Run this in Supabase Dashboard → SQL Editor

-- 1. Profiles
create table profiles (
  user_id uuid references auth.users on delete cascade primary key,
  name text not null,
  sex text not null,
  date_of_birth text not null,
  height_cm integer not null,
  weight_kg real not null,
  body_fat_pct real,
  goal text not null,
  target_weight_kg real,
  training_time text not null,
  meal_count integer not null default 4,
  show_meal_suggestions boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table profiles enable row level security;
create policy "Users can read own profile" on profiles for select using (auth.uid() = user_id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = user_id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = user_id);

-- 2. Meals
create table meals (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  date text not null,
  name text not null,
  slot text,
  calories real not null,
  protein real not null,
  carbs real not null,
  fat real not null,
  created_at timestamptz default now()
);

create index meals_user_date on meals (user_id, date);

alter table meals enable row level security;
create policy "Users can read own meals" on meals for select using (auth.uid() = user_id);
create policy "Users can insert own meals" on meals for insert with check (auth.uid() = user_id);
create policy "Users can update own meals" on meals for update using (auth.uid() = user_id);
create policy "Users can delete own meals" on meals for delete using (auth.uid() = user_id);

-- 2b. Meal Items (individual foods per meal)
create table meal_items (
  id bigint generated always as identity primary key,
  meal_id text references meals on delete cascade not null,
  position int not null default 0,
  food_name text not null,
  brand text not null default '',
  grams real not null,
  serving_g real not null default 100,
  protein real not null,
  carbs real not null,
  fat real not null,
  calories real not null
);

create index meal_items_meal on meal_items (meal_id);

alter table meal_items enable row level security;
create policy "Users can read own meal items" on meal_items for select
  using (exists (select 1 from meals where meals.id = meal_items.meal_id and meals.user_id = auth.uid()));
create policy "Users can insert own meal items" on meal_items for insert
  with check (exists (select 1 from meals where meals.id = meal_items.meal_id and meals.user_id = auth.uid()));
create policy "Users can update own meal items" on meal_items for update
  using (exists (select 1 from meals where meals.id = meal_items.meal_id and meals.user_id = auth.uid()));
create policy "Users can delete own meal items" on meal_items for delete
  using (exists (select 1 from meals where meals.id = meal_items.meal_id and meals.user_id = auth.uid()));

-- 3. Daily Check-Ins
create table daily_check_ins (
  user_id uuid references auth.users on delete cascade not null,
  date text not null,
  sleep real not null,
  motivation_train real not null,
  motivation_diet real not null,
  soreness real not null,
  bodyweight real not null,
  metrics jsonb,
  note text,
  created_at timestamptz default now(),
  primary key (user_id, date)
);

alter table daily_check_ins enable row level security;
create policy "Users can read own daily check-ins" on daily_check_ins for select using (auth.uid() = user_id);
create policy "Users can insert own daily check-ins" on daily_check_ins for insert with check (auth.uid() = user_id);
create policy "Users can update own daily check-ins" on daily_check_ins for update using (auth.uid() = user_id);

-- 4. Weekly Check-Ins
create table weekly_check_ins (
  user_id uuid references auth.users on delete cascade not null,
  week_of text not null,
  completed_at text not null,
  overall_stress real not null,
  training_reflection text not null,
  nutrition_bottlenecks text not null,
  missed_meals text not null,
  libido real not null,
  schedule jsonb not null,
  created_at timestamptz default now(),
  primary key (user_id, week_of)
);

alter table weekly_check_ins enable row level security;
create policy "Users can read own weekly check-ins" on weekly_check_ins for select using (auth.uid() = user_id);
create policy "Users can insert own weekly check-ins" on weekly_check_ins for insert with check (auth.uid() = user_id);
create policy "Users can update own weekly check-ins" on weekly_check_ins for update using (auth.uid() = user_id);

-- 5. Food Preferences
create table food_preferences (
  user_id uuid references auth.users on delete cascade not null,
  food_name text not null,
  preference text not null,
  primary key (user_id, food_name)
);

alter table food_preferences enable row level security;
create policy "Users can read own food preferences" on food_preferences for select using (auth.uid() = user_id);
create policy "Users can insert own food preferences" on food_preferences for insert with check (auth.uid() = user_id);
create policy "Users can update own food preferences" on food_preferences for update using (auth.uid() = user_id);
create policy "Users can delete own food preferences" on food_preferences for delete using (auth.uid() = user_id);

-- 6. Training Schedule (per-date training assignments)
create table training_schedule (
  user_id uuid references auth.users on delete cascade not null,
  date text not null,
  training_type text not null,
  primary key (user_id, date)
);

alter table training_schedule enable row level security;
create policy "Users can read own training schedule" on training_schedule for select using (auth.uid() = user_id);
create policy "Users can insert own training schedule" on training_schedule for insert with check (auth.uid() = user_id);
create policy "Users can update own training schedule" on training_schedule for update using (auth.uid() = user_id);
create policy "Users can delete own training schedule" on training_schedule for delete using (auth.uid() = user_id);

-- 7. Audit Log
create table audit_log (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  timestamp timestamptz not null,
  action text not null,
  detail text not null
);

create index audit_log_user on audit_log (user_id, timestamp desc);

alter table audit_log enable row level security;
create policy "Users can read own audit log" on audit_log for select using (auth.uid() = user_id);
create policy "Users can insert own audit log" on audit_log for insert with check (auth.uid() = user_id);

-- 8. Food Library (user-created custom foods)
create table food_library (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  brand text not null,
  product_name text not null,
  serving_unit text not null default 'g',
  serving_size real not null default 100,
  serving_label text default '',
  serving_g real not null default 100,
  protein real not null default 0,
  carbs real not null default 0,
  fat real not null default 0,
  calories real not null default 0,
  fiber real default 0,
  gi text default 'low',
  digestion_speed text default 'medium',
  category text not null default 'protein',
  tags jsonb default '[]',
  context_tags jsonb default '["Home"]',
  peri_training boolean default false,
  pre_bed boolean default false,
  created_at timestamptz default now()
);

create index food_library_user on food_library (user_id);

alter table food_library enable row level security;
create policy "Users can read own food library" on food_library for select using (auth.uid() = user_id);
create policy "Users can insert own food library" on food_library for insert with check (auth.uid() = user_id);
create policy "Users can update own food library" on food_library for update using (auth.uid() = user_id);
create policy "Users can delete own food library" on food_library for delete using (auth.uid() = user_id);
