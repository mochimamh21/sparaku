# FinTrack — Environment Configuration Reference

## 1. Tujuan
Daftar konfigurasi lokal, preview, dan production agar setup dapat direplikasi.

## 2. Variabel minimum
| Variable | Client visible? | Fungsi |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya | Anon/publishable key untuk akses yang dibatasi RLS |

Nama variabel harus konsisten di seluruh kode, CI, dan deployment. Jika memakai nama `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, ubah seluruh referensi secara konsisten.

## 3. Variabel server-only opsional
| Variable | Client visible? | Catatan |
|---|---:|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Tidak | Hindari untuk alur pengguna biasa; bypass RLS dan hanya boleh digunakan pada server tepercaya bila benar-benar diperlukan |

Jangan menambahkan variabel opsional sebelum ada kebutuhan implementasi yang jelas.

## 4. File environment
- `.env.local`: nilai lokal, tidak di-commit.
- `.env.example`: nama variabel dan placeholder.
- Vercel Environment Variables: Preview dan Production.
- Secret CI: hanya jika workflow membutuhkannya.

## 5. Contoh `.env.example`
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
```

## 6. Validasi konfigurasi
Aplikasi sebaiknya gagal dengan pesan konfigurasi yang jelas saat variabel wajib tidak tersedia. Jangan menampilkan nilai secret pada pesan error atau log.

## 7. Pemisahan environment
- Development: data dummy.
- Preview/Staging: pengujian sebelum rilis.
- Production: data pengguna sesungguhnya.

Jangan menggunakan database production untuk pengujian manual atau seed dummy.
