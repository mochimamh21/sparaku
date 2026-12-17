-- 0005_onboarding — tandai kapan user menyelesaikan onboarding (Fase 3).
-- Null = belum selesai → tampilkan alur onboarding. Di-set now() saat user
-- membuat wallet pertama atau menekan "Lewati". RLS profiles sudah ada (0002).

alter table public.profiles
  add column if not exists onboarding_completed_at timestamptz;

-- User yang sudah ada dianggap selesai onboarding (jangan paksa mereka ke alur).
-- User baru mendapat profil dengan kolom ini null → alur onboarding muncul.
update public.profiles
  set onboarding_completed_at = now()
  where onboarding_completed_at is null;
