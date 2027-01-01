# Fitur Registrasi User Baru (`POST /api/users`)

## Tujuan
Menambahkan fitur registrasi user baru pada project **Bun + ElysiaJS + Drizzle ORM + MySQL** yang sudah ada, lengkap dengan:
- Pembaruan skema tabel `users` (menambahkan kolom `password` berformat hash bcrypt dan menyesuaikan tipe/panjang kolom).
- Pemisahan struktur kode ke folder `src/routes/` dan `src/services/`.
- Endpoint `POST /api/users` untuk mendaftarkan user baru.

Dokumen ini disusun bertahap agar mudah diikuti oleh junior programmer atau model AI yang lebih ringan.

---

## Konteks Project Saat Ini
Hal yang **sudah ada** di repository (jangan dibuat ulang dari nol):
- Runtime: **Bun** dengan **ElysiaJS**, **Drizzle ORM**, dan **MySQL (`mysql2`)**.
- File koneksi DB: `src/db/index.ts` (mengekspor `db` dan `pool`).
- File skema DB: `src/db/schema.ts` — saat ini sudah memiliki tabel `users` dengan kolom:
  - `id` (`serial`, auto increment, primary key)
  - `name` (`varchar(100)`, not null)
  - `email` (`varchar(255)`, not null, unique)
  - `created_at` (`timestamp`, default `now()`, not null)
- Migrasi awal `drizzle/0000_sweet_morlun.sql` sudah diterapkan ke database `belajar_vibe_coding`.
- Entry point server: `src/index.ts` dengan endpoint `GET /` (`hello world`) dan `GET /health`.

---

## Spesifikasi Database

Tabel: **`users`**

| Kolom | Tipe & Constraint | Keterangan |
|---|---|---|
| `id` | `INT AUTO_INCREMENT PRIMARY KEY` | Integer auto increment |
| `name` | `VARCHAR(255) NOT NULL` | Diperbesar dari `100` menjadi `255` |
| `email` | `VARCHAR(255) NOT NULL UNIQUE` | Harus unik (digunakan untuk cek duplikasi) |
| `password` | `VARCHAR(255) NOT NULL` | Menyimpan hasil **hash bcrypt** (bukan plaintext) |
| `created_at` | `TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` | Otomatis terisi saat data dibuat |

---

## Spesifikasi API

### Registrasi User Baru
- **Method & Path:** `POST /api/users`
- **Content-Type:** `application/json`

**Request Body:**
```json
{
  "name": "Nanang",
  "email": "nanangfadhlur@gmail.com",
  "password": "rahasia"
}
```

**Aturan Validasi Input:**
- `name`: wajib, string, minimal 1 karakter (tidak boleh kosong setelah di-trim), maksimal 255 karakter.
- `email`: wajib, string, format email valid, maksimal 255 karakter.
- `password`: wajib, string, tidak boleh kosong.

**Response Body (Success — HTTP `201`):**
```json
{
  "data": "OK"
}
```

**Response Body (Error — Email Sudah Terdaftar — HTTP `409`):**
```json
{
  "error": "Email sudah terdaftar"
}
```

**Response Body (Error Validasi Input — HTTP `400`):**
```json
{
  "error": "<pesan error validasi yang jelas>"
}
```

---

## Struktur Folder & File

```text
src/
├── db/
│   ├── index.ts              # (sudah ada) Koneksi MySQL & instance Drizzle
│   └── schema.ts             # (update) Skema tabel users sesuai spesifikasi
├── routes/
│   └── users-route.ts        # (baru) Routing ElysiaJS & validasi untuk /api/users
├── services/
│   └── users-service.ts      # (baru) Logic bisnis registrasi user
└── index.ts                  # (update) Daftarkan users-route ke app ElysiaJS
```

Konvensi penamaan:
- `src/routes/<nama-resource>-route.ts` (contoh: `users-route.ts`)
- `src/services/<nama-resource>-service.ts` (contoh: `users-service.ts`)

---

## Tahapan Implementasi

### Langkah 1: Perbarui Skema Tabel `users`
- Buka `src/db/schema.ts`.
- Ubah definisi tabel `users` menggunakan helper dari `drizzle-orm/mysql-core`:
  - `id`: gunakan `int("id").autoincrement().primaryKey()`.
  - `name`: ubah panjang menjadi `varchar("name", { length: 255 }).notNull()`.
  - `email`: tetap `varchar("email", { length: 255 }).notNull().unique()`.
  - `password`: tambahkan `varchar("password", { length: 255 }).notNull()`.
  - `createdAt`: tetap `timestamp("created_at").defaultNow().notNull()`.
- Pastikan juga mengekspor tipe TypeScript jika membantu (misalnya `NewUser`), atau biarkan sederhana.

### Langkah 2: Buat & Jalankan Migrasi Database Baru
- **Jangan** mengedit atau menghapus file migrasi lama (`drizzle/0000_sweet_morlun.sql`).
- Generate migrasi baru:
  ```bash
  bun run db:generate
  ```
- **Periksa file SQL migrasi baru** di folder `drizzle/`:
  - Pastikan perubahan kolom `id` (menjadi `INT AUTO_INCREMENT`), `name` (`VARCHAR(255)`), dan penambahan kolom `password` (`VARCHAR(255) NOT NULL`) sudah sesuai dan valid untuk MySQL 8.4.
  - Jika tabel `users` di database lokal masih punya data lama tanpa kolom `password`, sesuaikan atau kosongkan tabel dev terlebih dahulu sebelum migrasi (hanya untuk environment dev lokal).
- Terapkan migrasi ke database:
  ```bash
  bun run db:migrate
  ```
- Verifikasi struktur tabel langsung di MySQL (misal dengan `DESCRIBE users;`).

### Langkah 3: Buat Business Logic di `src/services/users-service.ts`
- Buat folder `src/services/` dan file `src/services/users-service.ts`.
- Buat fungsi untuk registrasi user (misal `registerUser(input)`):
  1. Terima input `{ name, email, password }`.
  2. Rapikan nilai dasar yang perlu (misal `trim()` pada `name` dan `email`).
  3. **Cek duplikasi email** di tabel `users` menggunakan Drizzle (`eq(users.email, email)`).
  4. Jika email sudah ditemukan, kembalikan/lempar error dengan pesan persis: `"Email sudah terdaftar"` (gunakan class error khusus atau flag/status code `409` agar route mudah membedakannya dari error lain).
  5. **Hash password menggunakan bcrypt**:
     - Gunakan API bawaan Bun agar tidak perlu menambah dependency eksternal:
       `await Bun.password.hash(password, { algorithm: "bcrypt" })`
     - (Hasil hash berupa string format bcrypt seperti `$2b$...`.)
  6. **Simpan user baru** ke tabel `users` dengan `db.insert(users).values({ name, email, password: hashedPassword })`.
  7. **Tangani race condition duplicate key MySQL**: jika proses insert gagal dengan kode error duplicate entry (`ER_DUP_ENTRY` atau `errno === 1062` pada error atau `error.cause`), perlakukan sama seperti email sudah terdaftar (`409` + `"Email sudah terdaftar"`).
  8. Jangan mengembalikan nilai `password` maupun hash-nya dari service.

### Langkah 4: Buat Routing ElysiaJS di `src/routes/users-route.ts`
- Buat folder `src/routes/` dan file `src/routes/users-route.ts`.
- Buat instance Elysia (`new Elysia({ prefix: "/api/users" })` atau langsung mendefinisikan `.post("/api/users", ...)`).
- Pasang validasi `body` menggunakan schema `t` dari `elysia`:
  - `name`: string (`minLength: 1`, `maxLength: 255`)
  - `email`: string (`format: "email"`, `maxLength: 255`)
  - `password`: string (`minLength: 1`)
- Pastikan saat `name` hanya berisi spasi (misal `"   "`), tetap dianggap tidak valid (`400` dengan `{ error: "..." }`).
- Tangani format response error validasi Elysia agar mengembalikan bentuk JSON `{ "error": "..." }` dengan status `400` (bisa menggunakan `onError` pada route atau pengecekan sederhana sesuai versi Elysia `1.4.x`).
- Pada handler `POST /api/users`:
  - Panggil `registerUser` dari `../services/users-service`.
  - Jika sukses: set status `201` dan kembalikan `{ data: "OK" }`.
  - Jika gagal karena email sudah terdaftar: set status `409` dan kembalikan `{ error: "Email sudah terdaftar" }`.
- Ekspor route tersebut (misal `export const usersRoute = ...`).

### Langkah 5: Daftarkan Route di `src/index.ts`
- Import `usersRoute` dari `./routes/users-route`.
- Pasang dengan `.use(usersRoute)` pada instance `app` ElysiaJS.
- **Pertahankan** endpoint `GET /` (`hello world`) dan `GET /health` yang sudah ada.

### Langkah 6: Verifikasi & Pengujian Manual
1. Jalankan type-check:
   ```bash
   bun run typecheck
   ```
   Pastikan tidak ada error TypeScript.
2. Pastikan server berjalan (`bun run dev`) dan koneksi MySQL aktif (`GET /health` mengembalikan `200`).
3. Uji **registrasi berhasil** (curl / Postman / HTTP client):
   ```bash
   curl -i -X POST http://localhost:3000/api/users \
     -H "Content-Type: application/json" \
     -d '{"name":"Nanang","email":"nanangfadhlur@gmail.com","password":"rahasia"}'
   ```
   Harapan: HTTP `201` dengan body `{"data":"OK"}`.
4. Uji **email duplikat** dengan mengirim request yang sama sekali lagi.
   Harapan: HTTP `409` dengan body `{"error":"Email sudah terdaftar"}`.
5. Uji **input tidak valid** (misal field kosong atau format email salah).
   Harapan: HTTP `400` dengan body `{"error":"..."}`.
6. **Cek isi database MySQL** (`SELECT id, name, email, password, created_at FROM users;`):
   - `id` terisi integer auto increment.
   - `name` = `Nanang`, `email` = `nanangfadhlur@gmail.com`.
   - `password` tersimpan sebagai **hash bcrypt** (diawali `$2b$`/`$2a$`, bukan `"rahasia"`).
   - `created_at` terisi timestamp otomatis.

---

## Batasan & Hal yang Tidak Boleh Dilakukan
- **Jangan** menyimpan password dalam bentuk plaintext.
- **Jangan** mengedit file migrasi lama `drizzle/0000_sweet_morlun.sql`.
- **Jangan** menaruh query database atau logic hashing langsung di dalam file route (`users-route.ts`) — semua logic bisnis harus di `users-service.ts`.
- **Jangan** menghapus atau mengubah perilaku endpoint `GET /` dan `GET /health`.
- **Di luar cakupan (jangan ditambahkan dulu):** login, JWT/session, get/update/delete user, unit test framework tambahan, atau library di luar kebutuhan.

---

## Kriteria Selesai (Acceptance Criteria)
- [ ] Tabel `users` di `src/db/schema.ts` dan database MySQL memiliki kolom `id` (int auto increment), `name` (varchar 255 not null), `email` (varchar 255 not null unique), `password` (varchar 255 not null), dan `created_at` (timestamp default current_timestamp).
- [ ] File migrasi baru sudah di-generate (tanpa mengubah migrasi lama) dan berhasil dijalankan dengan `bun run db:migrate`.
- [ ] Folder dan file mengikuti struktur `src/routes/users-route.ts` dan `src/services/users-service.ts`.
- [ ] `POST /api/users` terdaftar di `src/index.ts`.
- [ ] Request valid mengembalikan HTTP `201` dengan `{ "data": "OK" }`.
- [ ] Email duplikat mengembalikan HTTP `409` dengan `{ "error": "Email sudah terdaftar" }`.
- [ ] Input tidak valid mengembalikan HTTP `400` dengan `{ "error": "..." }`.
- [ ] Password di database tersimpan dalam bentuk hash bcrypt (bukan plaintext).
- [ ] `bun run typecheck` lolos tanpa error.
- [ ] Endpoint `GET /` dan `GET /health` tetap berjalan normal.
