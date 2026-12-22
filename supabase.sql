-- 小厨房 · 云端版建表脚本
-- 用法：Supabase 控制台 → 左侧 SQL Editor → New query → 全选粘贴 → Run

create table if not exists public.dishes (
  id          text primary key,
  name        text not null,
  emoji       text default '🍽',
  tags        jsonb default '[]'::jsonb,
  minutes     int  default 15,
  servings    int  default 1,
  orderable   boolean default true,
  ingredients jsonb default '[]'::jsonb,
  steps       jsonb default '[]'::jsonb,
  tips        text default '',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create table if not exists public.orders (
  id          text primary key,
  customer    text not null,
  items       jsonb default '[]'::jsonb,
  note        text default '',
  wanted_at   text default '',
  status      text default 'pending',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create table if not exists public.ingredients (
  name text primary key,
  kcal numeric default 0
);

-- 饮食记录：吃了多少克什么，热量按保存当时的每100克数据算好存下来
create table if not exists public.intake (
  id         text primary key,
  name       text not null,
  grams      numeric default 0,
  kcal       numeric default 0,
  meal       text default 'breakfast',
  who        text default '',
  day        text not null,
  created_at timestamptz default now()
);

-- 老版本建的 intake 表补上「哪一餐」这一列
alter table public.intake add column if not exists meal text default 'breakfast';

-- 打开行级安全，并允许匿名读写（家庭内部使用；不要把站点地址公开传播）
alter table public.dishes      enable row level security;
alter table public.orders      enable row level security;
alter table public.ingredients enable row level security;
alter table public.intake      enable row level security;

drop policy if exists dishes_all on public.dishes;
create policy dishes_all on public.dishes
  for all to anon using (true) with check (true);

drop policy if exists orders_all on public.orders;
create policy orders_all on public.orders
  for all to anon using (true) with check (true);

drop policy if exists ingredients_all on public.ingredients;
create policy ingredients_all on public.ingredients
  for all to anon using (true) with check (true);

drop policy if exists intake_all on public.intake;
create policy intake_all on public.intake
  for all to anon using (true) with check (true);

-- 新版项目默认不再自动授权，必须显式给 anon 角色表权限
grant usage on schema public to anon;
grant select, insert, update, delete on public.dishes      to anon;
grant select, insert, update, delete on public.orders      to anon;
grant select, insert, update, delete on public.ingredients to anon;
grant select, insert, update, delete on public.intake      to anon;
