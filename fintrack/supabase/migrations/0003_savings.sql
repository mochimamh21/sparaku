-- 0003_savings — fitur Target Tabungan (Fase 3).
-- savings_goals: target impian finansial; savings_contributions: riwayat setoran.
-- Terkumpul = SUM(contributions.amount) (dihitung, tidak disimpan). Berdiri
-- sendiri: kontribusi TIDAK menyentuh saldo wallet/ledger (keputusan Fase 3).
-- Mengikuti konvensi 0001/0002: set_updated_at, default tanggal Asia/Jakarta,
-- FK komposit (goal_id, user_id) untuk konsistensi kepemilikan, RLS dua lapis.

create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  target_amount numeric(14,2) not null check (target_amount > 0),
  target_date date,
  icon text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.savings_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null,
  amount numeric(14,2) not null check (amount > 0),
  contribution_date date not null
    default (current_timestamp at time zone 'Asia/Jakarta')::date,
  note text,
  created_at timestamptz not null default now(),

  -- Kepemilikan konsisten: kontribusi hanya untuk target milik user yang sama.
  foreign key (goal_id, user_id)
    references public.savings_goals(id, user_id) on delete cascade
);

create index savings_contributions_goal_idx
  on public.savings_contributions(goal_id);
create index savings_goals_user_idx on public.savings_goals(user_id);

create trigger savings_goals_set_updated_at
  before update on public.savings_goals
  for each row execute function public.set_updated_at();

-- RLS (pola 0002): cabut anon, grant seperlunya ke authenticated, kunci per user.
revoke all on public.savings_goals, public.savings_contributions from anon;

grant select, insert, update, delete on public.savings_goals to authenticated;
grant select, insert, update, delete on public.savings_contributions to authenticated;

alter table public.savings_goals enable row level security;
alter table public.savings_contributions enable row level security;

create policy "savings_goal_select_own"
on public.savings_goals for select to authenticated
using (user_id = (select auth.uid()));

create policy "savings_goal_insert_own"
on public.savings_goals for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "savings_goal_update_own"
on public.savings_goals for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "savings_goal_delete_own"
on public.savings_goals for delete to authenticated
using (user_id = (select auth.uid()));

create policy "savings_contribution_select_own"
on public.savings_contributions for select to authenticated
using (user_id = (select auth.uid()));

create policy "savings_contribution_insert_own"
on public.savings_contributions for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "savings_contribution_update_own"
on public.savings_contributions for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "savings_contribution_delete_own"
on public.savings_contributions for delete to authenticated
using (user_id = (select auth.uid()));
