# ElysiaJS + Drizzle ORM + MySQL (Bun)

Project backend menggunakan **Bun**, **ElysiaJS**, **Drizzle ORM**, dan **MySQL**.

## Prasyarat
- [Bun](https://bun.sh/) (`>= 1.x`)
- Server **MySQL** yang aktif

## Setup Project

1. **Install dependency**
   ```bash
   bun install
   ```

2. **Konfigurasi environment**
   Salin `.env.example` menjadi `.env`, lalu sesuaikan nilai `PORT` dan `DATABASE_URL`:
   ```bash
   cp .env.example .env
   ```

3. **Migrasi database (Drizzle)**
   - Generate file migrasi dari skema di `src/db/schema.ts`:
     ```bash
     bun run db:generate
     ```
   - Jalankan migrasi ke MySQL:
     ```bash
     bun run db:migrate
     ```
   - Atau push skema langsung saat development:
     ```bash
     bun run db:push
     ```

4. **Jalankan server**
   - Development (watch mode):
     ```bash
     bun run dev
     ```
   - Production:
     ```bash
     bun run start
     ```

## Endpoint Dasar
- `GET /` — Cek apakah server berjalan
- `GET /health` — Health check server & koneksi database MySQL

## Script Tersedia
- `bun run dev` — Menjalankan server dalam watch mode
- `bun run start` — Menjalankan server
- `bun run typecheck` — Type-checking dengan `bun check`
- `bun run db:generate` — Generate SQL migration dari `src/db/schema.ts`
- `bun run db:migrate` — Terapkan migrasi ke database
- `bun run db:push` — Sinkronisasi skema langsung ke database
- `bun run db:studio` — Membuka Drizzle Studio
