-- 0001_initial_schema — tabel P0 Sparáku (profiles, wallets, categories,
-- transactions, budgets) + enum, trigger validasi & updated_at, index.
-- Sumber kebenaran: FinTrack_Dokumentasi/05_DATABASE/DATABASE_DESIGN.md §4–§5.
-- Keputusan §19: soft delete hanya transactions, opening_balance >= 0,
-- period MONTHLY, transaction_date default memakai Asia/Jakarta.

create extension if not exists pgcrypto;

create type public.transaction_type as enum ('INCOME', 'EXPENSE', 'TRANSFER');
create type public.wallet_type as enum ('CASH', 'BANK', 'E_WALLET', 'OTHER');
create type public.category_type as enum ('INCOME', 'EXPENSE');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  type public.wallet_type not null,
  currency char(3) not null default 'IDR',
  opening_balance numeric(14,2) not null default 0 check (opening_balance >= 0),
  color text,
  icon text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  type public.category_type not null,
  icon text,
  color text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (is_system = true and user_id is null)
    or (is_system = false and user_id is not null)
  ),
  unique (id, user_id)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type public.transaction_type not null,
  amount numeric(14,2) not null check (amount > 0),
  transaction_date date not null default (current_timestamp at time zone 'Asia/Jakarta')::date,
  wallet_id uuid,
  from_wallet_id uuid,
  to_wallet_id uuid,
  category_id uuid,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,

  foreign key (wallet_id, user_id)
    references public.wallets(id, user_id),
  foreign key (from_wallet_id, user_id)
    references public.wallets(id, user_id),
  foreign key (to_wallet_id, user_id)
    references public.wallets(id, user_id),

  check (
    (
      type in ('INCOME', 'EXPENSE')
      and wallet_id is not null
      and from_wallet_id is null
      and to_wallet_id is null
    )
    or
    (
      type = 'TRANSFER'
      and wallet_id is null
      and from_wallet_id is not null
      and to_wallet_id is not null
      and from_wallet_id <> to_wallet_id
      and category_id is null
    )
  )
);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  amount_limit numeric(14,2) not null check (amount_limit > 0),
  period text not null default 'MONTHLY' check (period in ('MONTHLY')),
  start_date date not null,
  end_date date not null,
  category_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Satu periode = satu bulan kalender penuh.
  check (extract(day from start_date) = 1),
  check (end_date = (start_date + interval '1 month' - interval '1 day')::date),

  -- Satu budget per kategori per periode (keputusan #5).
  unique (user_id, category_id, start_date)
);

-- Kategori transaksi boleh kategori sistem (user_id NULL) atau milik user.
-- Trigger memvalidasi kepemilikan & kecocokan tipe — composite FK tak bisa
-- karena kategori sistem ber-user_id NULL.
create or replace function public.validate_transaction_category()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_category_user_id uuid;
  v_category_type public.category_type;
begin
  if new.type = 'TRANSFER' then
    if new.category_id is not null then
      raise exception 'Transfer cannot have a category';
    end if;
    return new;
  end if;

  if new.category_id is null then
    return new;
  end if;

  select c.user_id, c.type
    into v_category_user_id, v_category_type
  from public.categories c
  where c.id = new.category_id
    and (c.user_id = new.user_id or c.is_system = true);

  if not found then
    raise exception 'Category not found or not accessible';
  end if;

  if v_category_type::text <> new.type::text then
    raise exception 'Category type does not match transaction type';
  end if;

  return new;
end;
$$;

create trigger transactions_validate_category
before insert or update on public.transactions
for each row execute function public.validate_transaction_category();

-- Budget hanya boleh menunjuk kategori EXPENSE yang dapat diakses pemiliknya.
create or replace function public.validate_budget_category()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_category_type public.category_type;
begin
  select c.type
    into v_category_type
  from public.categories c
  where c.id = new.category_id
    and (c.user_id = new.user_id or c.is_system = true);

  if not found then
    raise exception 'Category not found or not accessible';
  end if;

  if v_category_type <> 'EXPENSE' then
    raise exception 'Budget category must be an expense category';
  end if;

  return new;
end;
$$;

create trigger budgets_validate_category
before insert or update on public.budgets
for each row execute function public.validate_budget_category();

-- Index untuk query daftar & laporan user-scoped yang paling sering.
create index wallets_user_id_idx on public.wallets(user_id);
create index categories_user_id_type_idx on public.categories(user_id, type);
create index transactions_user_date_idx
  on public.transactions(user_id, transaction_date desc)
  where deleted_at is null;
create index transactions_user_wallet_date_idx
  on public.transactions(user_id, wallet_id, transaction_date desc)
  where deleted_at is null;
create index transactions_user_type_date_idx
  on public.transactions(user_id, type, transaction_date desc)
  where deleted_at is null;
create index transactions_from_wallet_idx on public.transactions(from_wallet_id);
create index transactions_to_wallet_idx on public.transactions(to_wallet_id);
create index budgets_user_period_idx on public.budgets(user_id, start_date, end_date);

-- updated_at triggers
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger wallets_set_updated_at before update on public.wallets
for each row execute function public.set_updated_at();
create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();
create trigger transactions_set_updated_at before update on public.transactions
for each row execute function public.set_updated_at();
create trigger budgets_set_updated_at before update on public.budgets
for each row execute function public.set_updated_at();

-- Buat profile aplikasi saat Auth user baru terdaftar (email & Google OAuth).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
