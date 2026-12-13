# Aplikasi Tracking Belajar & Berbagi Catatan Mahasiswa

Tugas Besar Mata Kuliah Pemrograman Web (Kelompok 6, Kelas IT-48-03), S1 Teknologi Informasi, Telkom University.

Platform web full-stack yang menggabungkan manajemen deadline tugas, jadwal kuliah, kalender, checklist belajar mandiri, dan tugas kelompok dengan ruang berbagi catatan antar mahasiswa, dilengkapi moderasi konten otomatis berbasis kata terlarang dan moderasi manual oleh admin.

Bisa diakses langsung demonya di https://web-pro-beryl.vercel.app/

## Anggota Kelompok

- M. Nabil Fabian (`103032400091`)
- M Daffa AR-Rahman (`103032430015`)
- Fathi Arzaq Shiddiq (`103032430030`)
- I Made Rama Wijana Putra (`103032400...`)

## Implementasi & Integrasi Framework

Aplikasi ini dibangun dengan arsitektur decoupled full-stack (REST API + Single Page Application):

- **Backend (`backend/`)**: **Laravel 13** + **Laravel Sanctum**
  - Menyediakan REST API (`/api/*`) dengan autentikasi Bearer Token (`Authorization: Bearer <token>`).
  - Manajemen skema database melalui 13 file migration dan seeder kurikulum reguler S1 Teknologi Informasi Telkom University (`MataKuliahSeeder`) serta data contoh (`DatabaseSeeder`).
  - Proteksi akses dengan middleware `auth:sanctum`, middleware khusus admin (`HanyaAdmin`), validasi parameter route (`whereNumber` / `whereUuid`), serta rate limiting (`throttle:10,1`) pada endpoint `login` dan `register`.
- **Frontend (`frontend/`)**: **React 19** + **Vite 8** + **React Router** + **Tailwind CSS v4**
  - Routing SPA berbasis peran pengguna (`MahasiswaLayout` dan `AdminLayout`).
  - Lapisan konsumsi API terpusat di `frontend/src/api/client.js` dan custom hook `useMuatData` untuk pengelolaan state loading, error, dan data.
  - Mendukung mode backend penuh (`VITE_API_URL=http://localhost:8000`) maupun mode data lokal untuk pratinjau frontend (`VITE_API_URL` dikosongkan).
- **Database**: **PostgreSQL 16** (lokal melalui Docker Compose; target produksi di Supabase khusus sebagai PostgreSQL).
- **Deployment**: Frontend disiapkan untuk Vercel (`frontend/vercel.json`); backend disiapkan untuk hosting terpisah (Render / Railway / Laravel Cloud / home server).

### Alur Komunikasi Aplikasi

```text
Browser (React + Vite + Tailwind)
   |  HTTP Request (JSON + Bearer Token Sanctum)
   v
Laravel 13 REST API (/api/*)
   |  Eloquent ORM & Validasi
   v
PostgreSQL 16 (Docker: tubes_postgres)
```

## Fitur Utama & Ringkasan Endpoint API

| Domain | Fitur | Endpoint Utama Laravel | PIC |
| --- | --- | --- | --- |
| Auth & Profil | Login, Register, Logout, Profil | `POST /api/login`, `POST /api/register`, `GET/PUT /api/user` | *(isi)* |
| Tugas | Deadline Tugas (prioritas & status) | `GET/POST/PUT/DELETE /api/tugas` | *(isi)* |
| Tugas Kelompok | Kelompok, Anggota, dan Tugas Tim | `GET/POST/PUT/DELETE /api/kelompok` | *(isi)* |
| Catatan | Catatan Pribadi (Markdown), Berbagi, Jelajah, Simpan, Laporan | `GET/POST/PUT/DELETE /api/catatan`, `GET /api/jelajah`, `GET /api/tersimpan` | Nabil |
| Waktu & Belajar | Jadwal Mingguan | `GET/POST/PUT/DELETE /api/jadwal` | Arzaq |
| Waktu & Belajar | Kalender Bulanan (gabungan Tugas + Jadwal) | `GET /api/tugas`, `GET /api/jadwal` | Nabil |
| Waktu & Belajar | Checklist Belajar Mandiri | `GET/POST/DELETE /api/checklist` | *(isi)* |
| Notifikasi | Notifikasi Dalam Aplikasi | `GET /api/notifikasi`, `POST /api/notifikasi/baca-semua` | *(isi)* |
| Admin | Ringkasan, Moderasi, Laporan, Mata Kuliah, Kata Terlarang | `GET /api/admin/*`, `POST/PUT/DELETE /api/mata-kuliah` | *(isi)* |

## Struktur Folder

```text
WebPro/
├── backend/              # Laravel 13 REST API + Sanctum + Migration & Seeder
├── frontend/             # React 19 + Vite + React Router + Tailwind CSS v4
│   └── src/
│       ├── main.jsx      # Titik awal: memasang <App /> ke index.html
│       ├── App.jsx       # Daftar alamat URL -> halaman (React Router)
│       ├── index.css     # Style global + Tailwind
│       ├── layouts/      # Kerangka halaman (sidebar mahasiswa / admin)
│       ├── components/   # Komponen UI reusable (PageHeader, SidebarMenu, ...)
│       ├── hooks/        # useMuatData: memuat data dari src/api
│       ├── api/          # Client HTTP & fungsi endpoint per domain
│       ├── utils/        # Helper format tanggal dan nama hari
│       └── pages/        # Halaman per domain
│           ├── auth/     # Login, Daftar
│           ├── tugas/    # Deadline Tugas, Tugas Kelompok
│           ├── catatan/  # Catatan Saya, Editor, Jelajah, Detail, Tersimpan
│           ├── waktu/    # Jadwal Mingguan, Kalender, Checklist Belajar
│           └── admin/    # Ringkasan, Moderasi, Mata Kuliah, Kata Terlarang
├── docs/                 # Kontrak data API, panduan frontend, dokumen pendukung
├── docker-compose.yml    # Container PostgreSQL 16 lokal
├── .gitignore
└── .gitattributes
```

Dokumentasi teknis:

- [`docs/panduan-frontend.md`](docs/panduan-frontend.md): cara kerja React di proyek ini, contekan JSX, dan aturan penulisan komponen.
- [`docs/kontrak-data.md`](docs/kontrak-data.md): bentuk data, keputusan desain, daftar endpoint API, dan pembagian domain.

## Setup Awal (Sekali Saja)

### 1. Install prasyarat

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (atau Docker Engine di Linux)
- PHP >= 8.3 + Composer dengan ekstensi `pdo_pgsql` (disarankan lewat [Laragon](https://laragon.org/) di Windows)
- Node.js >= 20.19
- Git (CLI atau [GitHub Desktop](https://desktop.github.com/))

Kalau memakai WSL, clone repo di dalam home WSL (misal `~/WebPro`), jangan di `/mnt/c` atau `/mnt/e`. Dari drive Windows, backend jauh lebih lambat dan rentan terkena error `Permission denied`.

### 2. Clone repo

```bash
git clone https://github.com/blowmamain-spec/WebPro.git
cd WebPro
```

### 3. Jalankan database (PostgreSQL via Docker)

Dari root folder repo:

```bash
docker compose up -d
```

PostgreSQL langsung berjalan di `localhost:5432` (database `tracking_belajar`, user `postgres`, password `postgres`).

### 4. Setup backend (Laravel)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Pastikan koneksi database di `backend/.env` diarahkan ke `pgsql` (`DB_HOST=127.0.0.1`, `DB_PORT=5432`, `DB_DATABASE=tracking_belajar`, `DB_USERNAME=postgres`, `DB_PASSWORD=postgres`). Backend berjalan di `http://localhost:8000`.

Perintah `--seed` aman dijalankan berkali-kali dan otomatis mengisi kurikulum mata kuliah, kata terlarang, contoh data, serta akun demo berikut (password default: `password`, hanya untuk environment non-production):

- **Mahasiswa**: `mahasiswa@contoh.ac.id`, `budi@contoh.ac.id`, `siti@contoh.ac.id`
- **Admin**: `admin@contoh.ac.id`

### 5. Setup frontend (React + Vite)

Di terminal baru:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173`.

Isi `VITE_API_URL` di `frontend/.env` menentukan sumber datanya:

- **Kosong** (bawaan): semua fitur memakai data palsu (`src/api/data-palsu.js`), backend tidak perlu dijalankan.
- **`http://localhost:8000`**: semua fitur terhubung ke backend Laravel dan tersimpan di PostgreSQL.

Setelah mengubah file `.env`, jalankan ulang `npm run dev`.

## Deploy Frontend ke Vercel

1. Login ke [Vercel](https://vercel.com) menggunakan akun GitHub, pilih **Add New -> Project**, lalu pilih repo ini.
2. Isi **Root Directory** dengan `frontend` (framework Vite terdeteksi otomatis).
3. Di **Environment Variables**, isi `VITE_API_URL` dengan URL backend online (atau kosongkan sementara untuk mode data palsu).
4. Klik **Deploy**. File `frontend/vercel.json` mengarahkan semua path SPA ke `index.html` agar tidak 404 saat di-refresh.

## Alur Kerja Git

Branch utama:

- `main`: branch stabil, sumber deployment.
- `dev`: branch integrasi fitur sebelum masuk ke `main`.
- `fitur/<nama-fitur>`: satu branch per fitur.

Langkah kerja:

1. `git checkout dev && git pull`
2. `git checkout -b fitur/nama-fitur-kamu`
3. Kerjakan dan commit memakai format Conventional Commits (`feat(...)`, `fix(...)`, `docs(...)`, dll).
4. Push branch dan buka Pull Request ke `dev` di GitHub untuk direview sebelum merge.

## Role Pengguna

- **Mahasiswa**: mengelola deadline tugas, jadwal, kalender, catatan pribadi, checklist belajar mandiri, tugas kelompok, serta memposting dan menyimpan catatan.
- **Admin**: memoderasi konten yang diposting, menindaklanjuti laporan pengguna, mengelola kata terlarang, dan mengelola daftar mata kuliah.
