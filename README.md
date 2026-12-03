# Kantor 3D

Kantor 3D interaktif berbasis **three.js** dengan workflow resmi dari `Workflow Kantor 3D`.

## Hermes Agent

Kantor 3D punya panel **Hermes Agent**. Server lokal meneruskan `/api/agent` ke Hermes API Server; **API key tetap di server**, tidak dikirim ke browser.

```bash
cd /root/kantor-3d
npm start
```

Buka `http://127.0.0.1:8765`, lalu ketik pesan di panel **Hermes Agent**. Status `Terhubung` berarti Hermes API Server dan `API_SERVER_KEY` siap.

Cek kesehatan server tanpa menampilkan secret:

```bash
curl http://127.0.0.1:8765/api/health
```

- Hermes API Server: `http://127.0.0.1:8642`
- Konfigurasi Hermes: `~/.hermes/.env`
- Kantor 3D: `.env` (lihat `.env.example`; key bukan di sini)
- Endpoint agent: `POST /api/agent`
- API key Hermes tidak boleh ditaruh di `src/`, `index.html`, atau `localStorage`.

## Jalankan

```bash
cd /root/kantor-3d
npm install
npm start
```

Buka `http://127.0.0.1:8765`.

Tidak perlu build. `index.html` memakai ES modules + import map dan three.js dari `node_modules`.

## Fitur

- Ruang kerja 3D dengan 6 meja.
- Peran: Pemilik & Waluh, Perencana Raka, Peneliti Bimo, Penulis Sinta, Analis Dewi, Meja Cadangan.
- Pengembang Web dan Pengembang Android sebagai kolaborator manusia.
- Agen AI duduk dan mengetik saat `Dikerjakan`; berdiri saat kosong/selesai.
- Klik meja untuk melihat penanggung jawab dan hasil.
- Alur 7 tahap: **Brief → Riset → Rencana → Desain → Ngoding → Uji / QA → Rilis**.
- Mode **Umum / Website / Android** dengan rincian Tahap 5-7.
- Papan tugas interaktif: **Antrian → Dikerjakan → Menunggu Review → Perlu Perbaikan → Selesai**.
- Template tugas, ritme harian, tools, checklist rilis Website & Android.
- Penyimpanan lokal di `localStorage` (`kantor-3d-tasks-v1`).

## Prinsip workflow

1. **Satu tugas, satu penanggung jawab.**
2. **Selesai itu bisa dicek:** bukti tautan/berkas/tangkapan layar, review orang lain, tanpa bug kritis.
3. **Tidak rilis tanpa uji dan checklist.** Kalau kurang, kembali ke tahap yang kurang.
