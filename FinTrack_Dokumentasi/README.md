# FinTrack — Dokumentasi Proyek

Folder ini mengelompokkan seluruh dokumentasi FinTrack berdasarkan area kerja agar mudah digunakan oleh designer, frontend developer, backend developer, dan database developer.

## Struktur folder

| Folder | Isi |
|---|---|
| `01_PRODUCT/` | Fitur produk dan user flow |
| `02_UI/` | UI/UX guideline, design system, komponen, layout, interaksi, responsive, UI states, ikon |
| `03_FRONTEND/` | Arsitektur aplikasi dan komponen frontend |
| `04_BACKEND/` | API, Server Actions, validasi, dan error handling |
| `05_DATABASE/` | Desain database, business logic, migration, dan seed |
| `06_SECURITY/` | Authentication, authorization, RLS, dan keamanan |
| `07_QUALITY_ASSURANCE/` | Testing, QA, accessibility, dan responsive quality |
| `08_DEVOPS/` | Environment, setup development, deployment, release |
| `09_ASSETS/` | Aturan penamaan dan pengelolaan aset |
| `10_PROJECT_MANAGEMENT/` | Roadmap, task breakdown, dan indeks dokumentasi |

## Urutan mulai pengerjaan

1. Baca `README-DOCS.md` dan `01_PRODUCT/`.
2. Sepakati desain pada `02_UI/`.
3. Pahami arsitektur pada `03_FRONTEND/` dan `04_BACKEND/`.
4. Finalisasi schema dan aturan pada `05_DATABASE/`.
5. Terapkan kontrol akses dari `06_SECURITY/`.
6. Siapkan environment dari `08_DEVOPS/`.
7. Kembangkan fitur sesuai roadmap di `10_PROJECT_MANAGEMENT/`.
8. Uji berdasarkan `07_QUALITY_ASSURANCE/`.
9. Gunakan pedoman aset di `09_ASSETS/` selama implementasi.

## Catatan
- Semua dokumen sumber dipertahankan isinya dan dikelompokkan berdasarkan topik.
- Nomor folder menunjukkan pengelompokan dan urutan baca awal, bukan kewajiban bahwa satu tim harus menyelesaikan seluruh folder sebelum tim lain mulai.
- Jika ada perbedaan antara dokumen, finalisasi keputusan pada dokumen domain terkait dan perbarui dokumen lain agar konsisten.


## Dokumen teknis tambahan untuk coding

- `10_PROJECT_MANAGEMENT/ACCEPTANCE_CRITERIA.md`
- `05_DATABASE/DATABASE_ERD.md`
- `04_BACKEND/API_CONTRACT.md`
- `06_SECURITY/AUTHORIZATION_MATRIX.md`
- `10_PROJECT_MANAGEMENT/TEST_CASES.md`
- `10_PROJECT_MANAGEMENT/NON_FUNCTIONAL_REQUIREMENTS.md`
- `08_DEVOPS/BACKUP_AND_RECOVERY.md`
- `10_PROJECT_MANAGEMENT/CHANGELOG.md`

Dokumen ini melengkapi pedoman coding. Seluruhnya merupakan spesifikasi dan acuan; implementasi serta pengujian tetap dilakukan saat pengembangan.
