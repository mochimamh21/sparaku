-- 0002_rls_policies — grant/revoke + RLS untuk tabel privat P0.
-- Sumber: DATABASE_DESIGN.md §6.
--
-- Catatan grant (Supabase RLS docs): tabel baru di schema public bisa mewarisi
-- SEMUA privilege untuk anon/authenticated, dan RLS TIDAK mencabut grant. Untuk
-- data keuangan privat kita kunci di dua lapis: cabut seluruh akses anon, lalu
-- beri authenticated hanya operasi yang dipakai aplikasi. Grant eksplisit juga
-- menjaga authenticated tetap bisa akses bila project tak meng-grant default.

revoke all on public.profiles, public.wallets, public.categories,
  public.transactions, public.budgets from anon;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.wallets to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
grant select, insert, update, delete on public.budgets to authenticated;

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

create policy "profile_select_own"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

create policy "profile_update_own"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "wallet_select_own"
on public.wallets for select to authenticated
using (user_id = (select auth.uid()));

create policy "wallet_insert_own"
on public.wallets for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "wallet_update_own"
on public.wallets for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "wallet_delete_own"
on public.wallets for delete to authenticated
using (user_id = (select auth.uid()));

create policy "category_select_accessible"
on public.categories for select to authenticated
using (is_system = true or user_id = (select auth.uid()));

create policy "category_insert_own"
on public.categories for insert to authenticated
with check (is_system = false and user_id = (select auth.uid()));

create policy "category_update_own"
on public.categories for update to authenticated
using (is_system = false and user_id = (select auth.uid()))
with check (is_system = false and user_id = (select auth.uid()));

create policy "category_delete_own"
on public.categories for delete to authenticated
using (is_system = false and user_id = (select auth.uid()));

create policy "transaction_select_own"
on public.transactions for select to authenticated
using (user_id = (select auth.uid()));

create policy "transaction_insert_own"
on public.transactions for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "transaction_update_own"
on public.transactions for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "transaction_delete_own"
on public.transactions for delete to authenticated
using (user_id = (select auth.uid()));

create policy "budget_select_own"
on public.budgets for select to authenticated
using (user_id = (select auth.uid()));

create policy "budget_insert_own"
on public.budgets for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "budget_update_own"
on public.budgets for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "budget_delete_own"
on public.budgets for delete to authenticated
using (user_id = (select auth.uid()));
