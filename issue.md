# Inisialisasi Project Bun + ElysiaJS + Drizzle ORM + MySQL

## Tujuan
Membuat project backend baru langsung di root folder saat ini menggunakan **Bun** sebagai runtime, **ElysiaJS** sebagai web framework, **Drizzle ORM** sebagai ORM, dan **MySQL** sebagai database.

Target hasil akhir adalah kerangka project (boilerplate) yang bersih, siap dijalankan, dan mudah dikembangkan ke fitur berikutnya.

## Tech Stack & Dependency
- **Runtime:** Bun
- **Web Framework:** `elysia`
- **ORM:** `drizzle-orm`
- **Database Driver:** `mysql2` (driver MySQL untuk Drizzle)
- **Dev Dependency:** `drizzle-kit` (untuk migrasi/schema management) serta konfigurasi TypeScript dari Bun

## Struktur Folder yang Disarankan
```text
.
├── src/
│   ├── db/
│   │   ├── index.ts        # Koneksi MySQL & instance Drizzle
│   │   └── schema.ts       # Definisi skema tabel (awal/placeholder)
│   └── index.ts            # Entry point server ElysiaJS
├── drizzle.config.ts       # Konfigurasi Drizzle Kit
├── .env.example            # Template environment variable
├── .gitignore              # Abaikan node_modules, .env, hasil build, dll.
├── package.json
├── tsconfig.json
└── README.md               # Panduan singkat setup & menjalankan project
```

## Langkah Implementasi (High-Level)

1. **Inisialisasi Project Bun**
   - Inisialisasi project langsung di folder saat ini (jangan membuat subfolder project baru).
   - Pastikan file repository yang sudah ada (seperti `.git` dan `prompt.txt`) tetap utuh.

2. **Instalasi Dependency**
   - Pasang dependency runtime: `elysia`, `drizzle-orm`, `mysql2`.
   - Pasang dev dependency: `drizzle-kit` (pastikan TypeScript support dari Bun juga terkonfigurasi).

3. **Konfigurasi Environment & Git Ignore**
   - Buat `.env.example` berisi placeholder koneksi database MySQL (misal `DATABASE_URL` atau variabel host/port/user/password/db) dan `PORT` aplikasi.
   - Jangan menaruh kredensial asli atau hardcoded secret di dalam kode.
   - Pastikan `.gitignore` mengabaikan `node_modules/`, `.env`, dan folder artefak build/temp.

4. **Setup Koneksi Database & Drizzle**
   - Buat file koneksi database di `src/db/index.ts` menggunakan `mysql2` dan `drizzle-orm` yang membaca konfigurasi dari environment variable.
   - Buat `src/db/schema.ts` sebagai titik awal definisi tabel (cukup contoh sederhana atau placeholder yang siap diperluas).
   - Buat `drizzle.config.ts` yang mengarah ke `src/db/schema.ts` dengan dialect MySQL dan kredensial dari environment variable.

5. **Setup Server ElysiaJS**
   - Buat server dasar di `src/index.ts` yang membaca port dari environment variable (dengan default yang wajar, misal `3000`).
   - Sediakan endpoint dasar:
     - `GET /` untuk memastikan server berjalan.
     - `GET /health` sebagai health check sederhana (boleh menyertakan pengecekan koneksi database jika relevan).

6. **Tambahkan Script di `package.json`**
   - Script menjalankan aplikasi: `dev` (watch mode) dan `start`.
   - Script Drizzle untuk mempermudah workflow: generate migrasi, jalankan migrasi, push skema, dan buka Drizzle Studio.

7. **Dokumentasi Singkat**
   - Buat `README.md` berisi langkah instalasi dependency, cara menyalin & mengisi `.env`, cara menjalankan migrasi database, dan cara menjalankan server.

8. **Verifikasi**
   - Pastikan instalasi berjalan tanpa error dan konfigurasi TypeScript valid.
   - Pastikan server ElysiaJS dapat start dan merespons endpoint dasar (`/` dan `/health`).
   - Jika instance MySQL lokal tersedia, uji koneksi dan perintah migrasi/push Drizzle; jika belum tersedia, pastikan dokumentasi menyebutkan prasyarat MySQL dan jangan biarkan error konfigurasi tersembunyi.

## Batasan / Catatan
- Fokus hanya pada fondasi project (setup & konfigurasi dasar).
- **Di luar cakupan (jangan ditambahkan dulu):** autentikasi, autorisasi, fitur CRUD bisnis lengkap, Docker setup kompleks, atau library tambahan yang tidak diminta.
- Gunakan pendekatan sederhana agar mudah dibaca dan dilanjutkan.

## Kriteria Selesai (Acceptance Criteria)
- [ ] Project Bun terinisialisasi langsung di root folder ini.
- [ ] `elysia`, `drizzle-orm`, `mysql2`, dan `drizzle-kit` terpasang di `package.json`.
- [ ] File `drizzle.config.ts`, `src/db/index.ts`, `src/db/schema.ts`, dan `src/index.ts` sudah tersedia dan terstruktur rapi.
- [ ] `.env.example` dan `.gitignore` sudah ada, tanpa kredensial hardcoded.
- [ ] Script `dev`, `start`, dan script Drizzle tersedia di `package.json`.
- [ ] Server ElysiaJS dapat dijalankan dan merespons endpoint dasar.
- [ ] `README.md` menjelaskan cara setup dan menjalankan project secara singkat.
