# MoonTask

Aplikasi task management sederhana: menambah, melihat, mengedit, dan menghapus task, mengubah status, serta memilih assignee.

## Akun untuk login

| Username | Password |
|---|---|
| andi | password123 |
| budi | password123 |
| citra | password123 |

Akun dan secret JWT bawaan hanya untuk pengembangan lokal. Secret dapat diganti lewat environment variable `SECRET_KEY`, koneksi database lewat `DATABASE_URL`, dan alamat API di frontend lewat `NEXT_PUBLIC_API_URL`.


## Teknologi

- Frontend: Next.js (React), TypeScript, Tailwind CSS
- Backend: Python, FastAPI, SQLAlchemy, JWT
- Database: PostgreSQL 17 (Docker)

## Prasyarat
Python 3.10+, Node.js versi LTS, dan Docker Desktop.


## Cara menjalankan
/========================================================================================================

### 1. Database

Dari folder utama:

```bash
docker compose up -d
```

PostgreSQL berjalan di `localhost:5433` (database, user, dan password: `moontask`).

### 2. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python -m app.seed           # membuat tabel dan user awal
fastapi dev app/main.py
```

API: `http://localhost:8000`, dokumentasi interaktif: `http://localhost:8000/docs`.

### 3. Frontend

Di terminal baru, dari folder utama:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Endpoint API

Semua endpoint selain login memerlukan header `Authorization: Bearer <token>`.

| Method | Path | Fungsi |
|---|---|---|
| POST | `/auth/login` | Login, menghasilkan token JWT (berlaku 8 jam) |
| GET | `/users` | Daftar user (assignee) |
| GET | `/tasks` | Daftar task |
| POST | `/tasks` | Tambah task |
| GET | `/tasks/{id}` | Detail task |
| PUT | `/tasks/{id}` | Edit task |
| PATCH | `/tasks/{id}/status` | Ubah status |
| DELETE | `/tasks/{id}` | Hapus task |
| POST | `/chat` | Bertanya ke chatbot |

## Dokumentasi

Folder `docs/` berisi:

- `MoonTask.postman_collection.json`: impor ke Postman, lalu jalankan **Login** lebih dulu.
- ERD: relasi `users` (satu) ke `tasks` (banyak) lewat `tasks.assignee_id`.

## Struktur folder

```
moontask/
├── backend/app/     # model, schema, autentikasi, dan router API
├── frontend/        # halaman (app), komponen, dan helper API (lib)
├── docs/            # Postman Collection dan ERD
└── docker-compose.yml
```

## AI Chatbot

**Library dan model:** `google-genai` dengan model Google Gemini `gemini-3.8-flash` (dapat diganti lewat `GEMINI_MODEL`).

**Cara menjalankan:** buat API key di https://aistudio.google.com/apikey, lalu buat file `backend/.env`:

```
GEMINI_API_KEY=isi_api_key_kamu
```

Jalankan ulang backend, login, lalu klik **Tanya AI** di dashboard.

**Cara kerja:**

1. Frontend mengirim pertanyaan ke `POST /chat` (memerlukan token JWT).
2. Gemini memilih filter dan memanggil fungsi `get_tasks` (function calling).
3. Fungsi mengambil task dari PostgreSQL. LLM tidak menulis SQL dan tidak bisa mengubah data.
4. Gemini menyusun jawaban dari hasil tersebut.

Judul, status, deadline, dan nama assignee dikirim ke layanan Gemini. Pada free tier, Google dapat memakai data itu untuk meningkatkan produknya, jadi gunakan data contoh saja.

Setiap pertanyaan diproses terpisah, tanpa riwayat percakapan.