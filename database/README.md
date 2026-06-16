# Setup Database Supabase

Backend aplikasi ini memakai Next.js Route Handlers dan Supabase PostgreSQL.

## 1. Buat project Supabase

1. Buka dashboard Supabase.
2. Buat project baru.
3. Masuk ke menu SQL Editor.
4. Jalankan isi file `database/schema.sql`.

## 2. Isi environment

Salin `.env.example` menjadi `.env.local`, lalu isi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

`SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di backend Next.js. Jangan dipakai di komponen client.

## 3. Jalankan aplikasi

```bash
npm run dev -- -p 3000
```

## 4. Endpoint backend

- `GET /api/dashboard`
- `GET /api/items`
- `POST /api/items`
- `GET /api/items/:id`
- `PATCH /api/items/:id`
- `GET /api/rooms`
- `POST /api/rooms`
- `GET /api/loans`
- `POST /api/loans`
- `POST /api/returns`
- `GET /api/activity-logs`

Frontend dashboard dan data barang sudah otomatis mencoba membaca endpoint API. Jika `.env.local` belum diisi, aplikasi tetap menampilkan data contoh.
