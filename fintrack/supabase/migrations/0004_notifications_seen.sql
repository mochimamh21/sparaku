-- 0004_notifications_seen — dukungan notifikasi "pintar" (Fase 3).
-- Notifikasi DIHITUNG dari data (budget & target tabungan), tidak disimpan.
-- Yang perlu persistensi hanya satu hal: kapan user terakhir membuka notifikasi.
-- Sebuah notifikasi "belum dibaca" jika waktunya lebih baru dari kolom ini.
-- "Tandai semua dibaca" meng-set kolom ini = now(). RLS profiles sudah ada (0002).

alter table public.profiles
  add column if not exists notifications_seen_at timestamptz;
