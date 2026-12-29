# Riwayat rilis

## Audit pada cabang audit-total

- Distribusi Studio mencakup 47 sumber tercatat, 43 dengan berkas yang dapat dibagikan. 1.167 SKILL.md memiliki ID jalur tersendiri. Empat repo dibatasi ke salinan lokal.
- Perbaikan peta tugas, mode offline, batas akses pratinjau dan manifest per bagian. Laporan serta bukti di audit/ pada checkout. Angka versi terdahulu di bawah ini adalah catatan historis.

## 3.1.0 · 28 Desember 2026

- Pencarian aset wajib per kategori, jurnal sumber dan pemeriksaan build. Tambahan 11 SFX OGG dan 6 tekstur VFX PNG CC0. Tujuh contoh dikemas ulang dengan efek lokal dan kontrol lanskap yang diperbaiki.
- Manifest npm dan build ulang Asset Scout serta Rapier, perbaikan tautan Khronos, pemeriksaan sinkronisasi gerak Teluk Bara.
- Panduan penambahan fitur, pelacakan bug dan optimasi diperluas. Evaluasi tambahan dan batasnya tersedia di eval/README.md.

## 3.0.0 · 28 Desember 2026

### Generator dan permainan

- Tujuh preset memiliki modul gameplay masing-masing. RPG menggunakan pertarungan dan pilihan hadiah. Platformer menggunakan checkpoint dan nyawa. Open-world menghubungkan lima distrik dan perjalanan kembali. Racing, shooter, puzzle dan blank memiliki aturan menang dan kalah tersendiri.
- CLI mengenali genre dalam dua bahasa, judul, putaran, nyawa, batas waktu, jumlah peluru dan batas kesalahan yang relevan. Genre tak dikenal masuk blank disertai peringatan. Router menambah sinonim, imbuhan, kamera, kendaraan dan level.
- ID Android dibuat dari projectId atau --app-id. Ekspor Android menolak nilai lama id.arunika.pijar. Nomor versi toolkit ada di VERSION. Metadata proyek tetap skema 2.
- Implementasi bersama ada di engine/ dan systems/. Generator tidak membawa game/systems/. Daftar item, inventaris awal, hadiah, tujuan, kalimat dan pilihan dipisahkan dari alur bersama.

### Penyimpanan dan antarmuka

- Slot versi 3 menyimpan data khusus tiap preset dengan validasi, migrasi bila kompatibel, dan satu cadangan. Penyimpanan otomatis mengikuti progres, waktu dan visibilitas halaman. Konfirmasi diperlukan untuk menghapus slot.
- Sebelas aksi keyboard dapat dipetakan ulang. Konflik ditolak. Esc, ganti panel atau kehilangan fokus membatalkan pemetaan. Pengaturan tersimpan terpisah.
- Teluk Bara menyimpan misi dan jelajah di slot berbeda. Kendaraan, uang, patroli, peti, posisi, sudut kamera dan pilihan suara dapat dipulihkan. Kedua runtime menjeda permainan saat WebGL terputus dan menawarkan pemuatan ulang.

### Pengerjaan dan distribusi

- Lima panduan peran memuat masukan, keluaran, daftar periksa dan contoh serah terima. Tersedia [contoh mekanik](workflows/new-mechanic.md), [evaluasi berpasangan](eval/README.md) dan [workflow CI](ci/arunika.yml).
- Tes meliputi runtime, pembuatan tujuh proyek, ekspor tiga target, simulasi hasil akhir, interaksi browser, penyimpanan, pemulihan grafis dan integritas ZIP.
- Kode asli memakai MIT. Lisensi aset, sumber hulu dan dependensi berlaku per komponen. Lihat [kredit](KREDIT.md).

Baca [panduan migrasi](workflows/migrate.md) sebelum memperbarui proyek atau memakai simpanan lama.

## 2.0.0

Generator awal, memori proyek, tiga konfigurasi contoh, paket sumber lokal, aset Sketchfab dan demo Teluk Bara.
