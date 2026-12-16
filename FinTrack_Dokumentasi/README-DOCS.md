# FinTrack Documentation Pack — Next.js + Supabase

Dokumentasi ini diselaraskan dengan keputusan arsitektur MVP: Next.js + Supabase, deploy Next.js di Vercel, source code di GitHub, database dan Auth di Supabase.

## Isi folder

- `ARCHITECTURE.md` — arsitektur, struktur repository, Auth, RLS, keamanan, dan deployment.
- `FINTRACK_FEATURES.md` — spesifikasi fitur, ditambah penyesuaian implementasi.
- `UI_UX_GUIDELINES.md` — pedoman UI/UX, ditambah pedoman implementasi Next.js.
- `USER_FLOW.md` — alur pengguna, ditambah pemetaan ke Supabase Auth dan Next.js.
- `FINTRACK_ASSET_NAMING_GUIDELINE.md` — standar asset visual.

## Struktur yang disarankan di repository

```text
fintrack/
├── src/
├── public/
│   └── assets/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── docs/
│   ├── ARCHITECTURE.md
│   ├── FINTRACK_FEATURES.md
│   ├── UI_UX_GUIDELINES.md
│   ├── USER_FLOW.md
│   └── FINTRACK_ASSET_NAMING_GUIDELINE.md
├── .env.example
└── README.md
```

## Urutan baca untuk developer

1. `ARCHITECTURE.md`
2. `FINTRACK_FEATURES.md`
3. `USER_FLOW.md`
4. `UI_UX_GUIDELINES.md`
5. `FINTRACK_ASSET_NAMING_GUIDELINE.md`

Dokumen lanjutan yang disarankan sebelum implementasi fitur data: `DATABASE_DESIGN.md` dan `BUSINESS_LOGIC.md`. `API_DOCUMENTATION.md` dapat dibuat kemudian hanya untuk Route Handlers yang benar-benar diperlukan; tidak perlu membuat kontrak API backend terpisah untuk MVP.
