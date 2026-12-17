-- Seed dev/test — hanya kategori sistem umum (DATABASE_DESIGN.md §11).
-- Tanpa data pribadi/transaksi contoh. Dijalankan saat `supabase db reset`.
-- Kategori sistem: user_id NULL, is_system true; icon/color kosong → UI pakai default.
insert into public.categories (user_id, name, type, is_system) values
  (null, 'Gaji',         'INCOME',  true),
  (null, 'Bonus',        'INCOME',  true),
  (null, 'Usaha',        'INCOME',  true),
  (null, 'Makanan',      'EXPENSE', true),
  (null, 'Transportasi', 'EXPENSE', true),
  (null, 'Tagihan',      'EXPENSE', true),
  (null, 'Belanja',      'EXPENSE', true),
  (null, 'Kesehatan',    'EXPENSE', true),
  (null, 'Hiburan',      'EXPENSE', true),
  (null, 'Pendidikan',   'EXPENSE', true);
