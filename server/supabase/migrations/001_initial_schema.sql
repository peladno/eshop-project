-- KOVA E-Commerce Initial Relational Schema for Supabase Postgres
create extension if not exists "pgcrypto";

-- 1. Users
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  email text not null unique,
  name text not null,
  address text not null,
  phone text not null,
  photo text not null,
  password_hash text not null,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  code integer not null,
  photo text not null,
  price numeric(12, 2) not null default 0 check (price > 0),
  stock integer not null default 1 check (stock >= 0),
  category text not null check (
    category in (
      'Electronics',
      'Cameras',
      'Laptops',
      'Accessories',
      'Headphones',
      'Food',
      'Books',
      'Clothes/Shoes',
      'Beauty/Health',
      'Sports',
      'Outdoor',
      'Home'
    )
  ),
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_name on public.products (name);

-- 3. Carts (1 active cart per user)
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 4. Cart Items
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  count integer not null default 1 check (count >= 1),
  unique (cart_id, product_id)
);

create index if not exists idx_cart_items_cart_id on public.cart_items (cart_id);

-- 5. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  total numeric(12, 2) not null default 0 check (total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_user_id on public.orders (user_id, created_at desc);

-- 6. Order Items (snapshots name & unit_price at purchase time)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  count integer not null check (count >= 1)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- 7. Support Chat Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.users (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_created_at on public.messages (created_at asc);

-- Enable Row Level Security (Express backend uses service_role key, which bypasses RLS)
alter table public.users enable row level security;
alter table public.products enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);
