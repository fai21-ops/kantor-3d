export const principles = [
  {
    title: 'Satu tugas, satu penanggung jawab',
    body: 'Di papan tugas hanya ada satu nama di setiap kartu. Orang atau agen lain boleh membantu, tapi tanggung jawab tetap satu.'
  },
  {
    title: 'Selesai itu bisa dicek',
    body: 'Bukan "sudah dikerjakan", tapi ada bukti: tautan, berkas, tangkapan layar, atau hasil uji yang bisa dibuka orang lain.'
  },
  {
    title: 'Tidak rilis tanpa uji dan checklist',
    body: 'Web dan Android sama-sama melewati tahap uji dan checklist rilis. Melewatkan satu tahap berarti mengulang dari tahap itu.'
  }
];

export const roles = [
  {
    id: 'waluh',
    name: 'Pemilik & Waluh',
    type: 'Penentu akhir',
    kind: 'Manusia',
    responsibility: 'Menyetujui brief, anggaran, desain, dan rilis. Menentukan prioritas. Memutuskan kalau dua proyek bertabrakan.',
    output: 'Persetujuan tertulis di kartu. Keputusan akhir, pembayaran, akun Play Store / hosting, dan rilis ke publik selalu disetujui manusia.',
    working: false
  },
  {
    id: 'raka',
    name: 'Perencana Raka',
    type: 'Agen AI',
    kind: 'AI',
    responsibility: 'Memecah brief menjadi tugas kecil, menyusun urutan kerja, estimasi waktu, dan jadwal sprint.',
    output: 'Rencana kerja dan daftar tugas. Tugas maksimal 1 hari per tugas.',
    working: true
  },
  {
    id: 'bimo',
    name: 'Peneliti Bimo',
    type: 'Agen AI',
    kind: 'AI',
    responsibility: 'Riset kebutuhan pengguna, kompetitor, referensi fitur, teknologi, kelayakan teknis, dan biaya tools. Selalu dengan sumber.',
    output: 'Ringkasan riset dengan tautan sumber.',
    working: true
  },
  {
    id: 'sinta',
    name: 'Penulis Sinta',
    type: 'Agen AI',
    kind: 'AI',
    responsibility: 'Menulis teks website, deskripsi aplikasi, dokumentasi, panduan pengguna, teks dalam aplikasi, kebijakan privasi, dan catatan rilis.',
    output: 'Naskah final siap pakai. Konten final bukan teks contoh.',
    working: true
  },
  {
    id: 'dewi',
    name: 'Analis Dewi',
    type: 'Agen AI',
    kind: 'AI',
    responsibility: 'Menganalisis data, memeriksa hasil uji, menghitung estimasi biaya, menandai risiko proyek, memeriksa kecepatan, dan merangkum bug.',
    output: 'Laporan analisis dan rekomendasi.',
    working: false
  },
  {
    id: 'spare',
    name: 'Meja Cadangan',
    type: 'Kolaborator / spesialis',
    kind: 'Manusia / kolaborator',
    responsibility:
      'Meja cadangan untuk kolaborator atau spesialis yang sedang dibutuhkan proyek. Tabel peran juga mencantumkan Pengembang Web (Meja 5) dan Pengembang Android (Meja 6).',
    output:
      'Web: website staging lalu produksi, API diuji, SEO dasar, performa, deploy. Android: aplikasi di perangkat nyata, APK uji, AAB rilis, Play Store. Pengembang Web / Android selalu manusia atau kolaborator.',
    working: false
  }
];

export const developerRoles = [
  {
    id: 'web-dev',
    name: 'Pengembang Web',
    desk: 'Meja 5',
    type: 'Manusia / Kolaborator',
    responsibility: 'Membangun frontend dan backend website, menghubungkan API, melakukan deploy. Tidak mengkode langsung di branch utama.',
    output: 'Website di staging, lalu produksi. API diuji terpisah. Branch per fitur, review, baru merge.'
  },
  {
    id: 'android-dev',
    name: 'Pengembang Android',
    desk: 'Meja 6',
    type: 'Manusia / Kolaborator',
    responsibility: 'Membangun aplikasi Android, menguji di perangkat nyata, menyiapkan berkas rilis Play Store. Keystore disimpan terpisah dari repository dan dicadangkan.',
    output: 'APK uji dan AAB untuk rilis. AAB ditandatangani keystore resmi. Nomor versi dinaikkan.'
  }
];

export const stages = [
  {
    n: 1,
    key: 'brief',
    name: 'Brief',
    short: 'Brief',
    owner: 'Waluh + Raka',
    detail: 'Catat tujuan produk, siapa penggunanya, fitur wajib, batas waktu, dan anggaran. Satu halaman saja, jangan lebih.',
    requirement: 'Brief disetujui Waluh.'
  },
  {
    n: 2,
    key: 'riset',
    name: 'Riset',
    short: 'Riset',
    owner: 'Bimo, dibantu Dewi',
    detail: 'Lihat kompetitor dan referensi, kumpulkan kebutuhan pengguna, cek kelayakan teknis dan biaya tools.',
    requirement: 'Ringkasan riset dengan sumber.'
  },
  {
    n: 3,
    key: 'rencana',
    name: 'Rencana',
    short: 'Rencana',
    owner: 'Raka',
    detail: 'Pecah pekerjaan menjadi tugas-tugas kecil maksimal 1 hari per tugas, urutkan, dan tentukan jadwal.',
    requirement: 'Daftar tugas lengkap di papan tugas.'
  },
  {
    n: 4,
    key: 'desain',
    name: 'Desain',
    short: 'Desain',
    owner: 'Pengembang + Sinta',
    detail: 'Susun struktur halaman / layar, alur pengguna, dan tampilan. Minta persetujuan sebelum ngoding dimulai.',
    requirement: 'Desain disetujui Waluh.'
  },
  {
    n: 5,
    key: 'ngoding',
    name: 'Ngoding',
    short: 'Ngoding',
    owner: 'Pengembang Web / Android',
    detail: 'Bangun fitur satu per satu sesuai daftar tugas. Setiap fitur selesai langsung didemokan, bukan ditumpuk di akhir.',
    requirement: 'Semua fitur wajib berfungsi di staging / perangkat uji.'
  },
  {
    n: 6,
    key: 'uji',
    name: 'Uji / QA',
    short: 'Uji',
    owner: 'Dewi + Pengembang',
    detail: 'Uji semua alur utama, perbaiki bug, catat bug yang belum selesai dan tingkat keparahannya.',
    requirement: 'Tidak ada bug kritis yang terbuka.'
  },
  {
    n: 7,
    key: 'rilis',
    name: 'Rilis',
    short: 'Rilis',
    owner: 'Waluh menyetujui, Pengembang merilis',
    detail: 'Rilis ke publik memakai checklist, umumkan, lalu pantau 3 hari pertama untuk bug mendesak.',
    requirement: 'Checklist rilis lengkap dan tercentang.'
  }
];

export const webWorkflow = {
  title: 'Workflow khusus website',
  intro: 'Untuk company profile, toko online, landing page, dashboard, dan web app. Tahap 1-4 sama; rincian di bawah untuk Tahap 5-7.',
  stage5: [
    'Struktur dan kerangka: siapkan repository, struktur folder, routing, halaman kosong sesuai sitemap disetujui.',
    'Frontend: bangun tampilan dari desain, layout, warna, tipografi, responsif HP / tablet / desktop.',
    'Konten: masukkan naskah final dari Sinta dan gambar asli. Jangan rilis dengan teks contoh atau gambar pengganti.',
    'Backend dan API bila ada: database, login, formulir, pembayaran, integrasi pihak ketiga. Uji setiap API terpisah sebelum disambungkan.',
    'SEO dasar dan performa: judul dan deskripsi tiap halaman, gambar terkompresi, waktu muat diperiksa. Target halaman utama di bawah 3 detik di koneksi HP.'
  ],
  stage6: [
    'Dibuka di Chrome, Firefox, dan browser HP; tampilan tidak rusak.',
    'Semua tautan, tombol, formulir berfungsi; formulir terkirim ke tujuan yang benar.',
    'Tampilan rapi di lebar layar 360px (HP), 768px (tablet), 1280px (desktop).',
    'Tidak ada teks contoh, gambar kosong, atau halaman coming soon.',
    'Halaman 404 tampil dengan benar untuk alamat yang salah.'
  ],
  stage7: [
    'Deploy dulu ke staging, periksa bersama Waluh.',
    'Setelah disetujui, deploy ke produksi, aktifkan HTTPS, cek ulang halaman utama dan formulir terpenting.',
    'Simpan backup versi rilis, catat tanggal dan nomor versi di papan tugas.',
    'Pantau error dan kecepatan selama 3 hari pertama; bug kritis diperbaiki di hari yang sama.'
  ],
  branchRule: 'Jangan ngoding langsung di branch utama. Setiap fitur dibuat di branch sendiri, direview, baru digabungkan. Branch utama selalu bisa dirilis.',
  stack: 'Contoh tumpukan tim kecil: HTML/CSS/JavaScript atau React / Next.js untuk frontend, Node.js atau Laravel untuk backend, MySQL / PostgreSQL untuk database. Pilihan final di Tahap Riset oleh Bimo dan disetujui Waluh.'
};

export const androidWorkflow = {
  title: 'Workflow khusus aplikasi Android',
  intro: 'Untuk aplikasi Android baru maupun pembaruan versi. Sama seperti web, Tahap 1-4 sama; rincian di bawah untuk Tahap 5-7.',
  stage5: [
    'Kerangka aplikasi: siapkan proyek Android Studio, struktur layar, navigasi, tema warna sesuai desain.',
    'Antarmuka UI: bangun setiap layar dari desain, termasuk keadaan kosong, loading, dan error.',
    'Logika dan data: hubungkan layar ke data lokal dan API, tangani login, penyimpanan, notifikasi bila dibutuhkan.',
    'Izin dan privasi: minta hanya izin yang benar-benar dipakai fitur, siapkan teks kebijakan privasi bersama Sinta.'
  ],
  stage6: [
    'Diuji minimal 3 perangkat / emulator dengan ukuran layar dan versi Android berbeda.',
    'Semua alur utama jalan tanpa crash: buka aplikasi, login, fitur inti, keluar.',
    'Aplikasi tetap berfungsi saat internet putus atau lambat, sesuai kebutuhan fitur.',
    'Ukuran aplikasi dan kecepatan buka pertama diperiksa dan dicatat Dewi.',
    'Ikon, nama aplikasi, tangkapan layar Play Store final.'
  ],
  stage7: [
    'Naikkan nomor versi versionCode dan versionName, buat AAB ditandatangani keystore resmi.',
    'Unggah dulu ke jalur pengujian tertutup / internal Play Console, uji dari sana seperti pengguna asli.',
    'Isi listing Play Store: deskripsi Sinta, tangkapan layar, kategori, kebijakan privasi.',
    'Setelah lolos uji dan disetujui Waluh, ajukan produksi. Pantau ulasan dan laporan crash selama 7 hari pertama.'
  ],
  keystore: 'Keystore penandatangan aplikasi disimpan tempat aman dan dicadangkan. Kalau keystore hilang, aplikasi yang sudah rilis tidak bisa diperbarui lagi dengan identitas yang sama.',
  language: 'Bahasa utama: Kotlin dengan Android Studio. Kalau satu basis kode untuk Android dan iOS, pilihan seperti Flutter dibahas di Tahap Riset dan diputuskan sebelum ngoding.'
};

export const statuses = ['Antrian', 'Dikerjakan', 'Menunggu Review', 'Perlu Perbaikan', 'Selesai'];

export const dailyRhythm = [
  { time: 'Pagi', title: 'Buka hari 15 menit', body: 'Pilih maksimal 3 prioritas hari ini dan pindahkan kartu ke Dikerjakan. Tugas mendesak menggantikan tugas lain, bukan ditumpuk.' },
  { time: 'Siang', title: 'Demo singkat', body: 'Fitur yang selesai langsung didemokan di staging / perangkat uji di hari yang sama.' },
  { time: 'Sore', title: 'Tutup hari 10 menit', body: 'Perbarui status semua kartu, catat hambatan, tulis satu baris progres hari ini.' },
  { time: 'Akhir minggu', title: 'Review', body: 'Dewi merangkum tugas selesai dan bug terbanyak. Raka memperbarui jadwal minggu depan.' }
];

export const tools = [
  { need: 'Kantor dan pemberian tugas', tools: 'Kantor 3D Agent AI', note: 'Tugas untuk Sinta, Bimo, Raka, Dewi diberikan dari sini.' },
  { need: 'Papan tugas', tools: 'Fitur Tasks di Kantor Virtual', note: 'Satu papan untuk web dan Android, dipisah dengan label.' },
  { need: 'Kode Web', tools: 'Editor kode + Git', note: 'Satu repository per proyek, branch per fitur.' },
  { need: 'Kode Android', tools: 'Android Studio + Git', note: 'Keystore disimpan terpisah dari repository.' },
  { need: 'Desain', tools: 'Figma atau tools desain sejenis', note: 'Desain final adalah yang disetujui di Tahap 4.' },
  { need: 'Dokumen dan catatan', tools: 'Fitur Notes di Kantor Virtual', note: 'Brief, riset, catatan rilis disimpan di sini.' }
];

export const taskTemplate = `Judul tugas : [contoh: Buat halaman kontak website]
Jenis proyek : Web / Android
Penanggung jawab : [satu nama]
Tujuan : [hasil akhir yang diinginkan, 1-2 kalimat]
Rincian : [fitur / bagian yang harus ada]
Batas waktu : [tanggal]
Bukti selesai : [tautan / berkas / tangkapan layar yang harus diserahkan]`;

export const releaseChecklist = {
  web: [
    'Checklist uji Halaman 4 semua tercentang.',
    'HTTPS aktif dan domain resmi terhubung.',
    'Formulir terpenting diuji dari produksi.',
    'Backup versi rilis tersimpan.',
    'Disetujui Waluh untuk rilis.'
  ],
  android: [
    'Checklist uji Halaman 5 semua tercentang.',
    'Nomor versi dinaikkan, AAB ditandatangani.',
    'Lolos uji jalur internal Play Console.',
    'Listing dan kebijakan privasi lengkap.',
    'Disetujui Waluh untuk rilis.'
  ]
};

export const initialTasks = [
  {
    id: 'task-brief-proyek-pertama',
    title: 'Brief proyek pertama',
    type: 'Web',
    owner: 'Waluh + Raka',
    goal: 'Setujui tujuan, pengguna, fitur wajib, batas waktu, anggaran dalam satu halaman.',
    detail: 'Pakai template tugas. Brief disetujui Waluh.',
    deadline: '',
    evidence: '',
    status: 'Antrian'
  },
  {
    id: 'task-riset-kompetitor',
    title: 'Riset kompetitor dan kebutuhan pengguna',
    type: 'Web',
    owner: 'Bimo',
    goal: 'Kumpulkan referensi dan sumber.',
    detail: 'Cek kelayakan teknis dan biaya tools.',
    deadline: '',
    evidence: '',
    status: 'Antrian'
  },
  {
    id: 'task-pecah-rencana',
    title: 'Pecah rencana kerja',
    type: 'Web',
    owner: 'Raka',
    goal: 'Daftar tugas lengkap, urutan, jadwal, maksimal 1 hari per tugas.',
    detail: 'Masukkan semua tugas ke papan.',
    deadline: '',
    evidence: '',
    status: 'Antrian'
  }
];
