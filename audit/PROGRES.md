# Progres audit-total

## 01 • Baseline

- Checkout dan clone pembanding lokal di /tmp/audit-original identik dengan origin/main pada 9d092a283ec6be15acc1c8464d9dfa4df41e3884. Cabang lokal audit-total. Tidak ada push.
- [Perintah dan kode keluar](baseline/status.txt). Node 24.22.3 dan Python 3.12.14. Chromium sistem memakai ANGLE SwiftShader dan LIBGL_ALWAYS_SOFTWARE=1. Helper dash.mjs dan play-project.mjs dijalankan oleh generator.py. Berkas log sesuai nama di kolom kedua.
- Build tools awal gagal karena esbuild belum terpasang. npm ci dengan skrip dinonaktifkan memasang lockfile. Kedua hash hasil build cocok saat uji ulang. npm audit hanya mencakup lockfile Arunika.
- Belum ada klaim runtime hulu. Berikutnya inventaris rekursif dan pemeriksaan 12 bagian.

## 02 • Ledger awal

Inventaris awal di baseline/LEDGER.csv berisi 33.895 baris termasuk isi arsip dan bukti audit saat itu. Dua potongan UAL2 terdeteksi dengan offset negatif 425984. UAL1 kehilangan direktori pusat. Baca byte dan tanda format tidak membuktikan runtime. Berikutnya pindai seluruh materi statis per bidang dan catat diagnostik.

## 03 • Audit statis awal dan spesifikasi tes

Dari studio/01 sampai 12, sources, scripts, engine, systems, templates dan sisanya. 4.354 berkas diparse, 35 metadata tidak lengkap, 57 nama ganda, 1.039 referensi relatif kandidat dan 259 impor relatif kandidat. Data mentah di baseline/*.csv. Sinyal pola bukan vonis. 150 ekspektasi pengembangan dan 30 holdout dibekukan sebelum pengukuran. Berikutnya bandingkan seluruh pohon 47 pin dan batasi impor menurut izin.

## 04 • Rekonsiliasi 47 pin

- FILE-HULU.csv merekam 97.979 entri termasuk 11 gitlink. Sebanyak 8.590 sama dengan checkout awal, 89.389 belum ada dan tidak ada byte yang berbeda di salinan awal. Dari seluruh entri, 80.157 masuk distribusi, 15.008 lokal, 2.814 tidak diambil. Setiap pengecualian memiliki alasan. Nama di kolom awal dibandingkan sebelum pemindahan 4 folder, tujuan memakai jalur baru.
- Babylon, PlayCanvas dan Phaser dipindah ke bagian engine dan Genex ke produksi. Berkas konfigurasi host diimpor sebagai data. Pola kunci termasuk fixture dan telemetri disamarkan tanpa menyimpan nilai. Dua salinan lama GSAP dipisahkan ke lokal. HEAD.csv memuat perbedaan hulu. Pin tidak dinaikkan.
- Pengukuran pengembangan awal 132 benar, 10 salah dan 8 kosong. Harness Chromium pertama mencampur parameter bawaan dan parameter uji generator untuk lima game. Setelah memakai persis CASES milik generator, seluruh 12 game lolos dengan SwiftShader. Berikutnya perbaikan Peta, dokumentasi, paket dan pemeriksaan sesudah impor.

## 05 • Arsip aset dan server lokal

Dua Universal Animation Library dipulihkan dan byte/CRC diperiksa (uji/animasi.txt). ZIP Kenney juga lolos CRC. Dua server menolak penyajian dua folder Studio dan node_modules. Delapan permintaan HEAD tercatat di uji/serve.txt. Kedua build lokal cocok. Berikutnya router dan metadata.

## 06 • Router dibekukan

Hasil pengembangan 150/150 pada tiga hasil pertama, sebelumnya 132/150. Lima tes studio termasuk semua alias peta cocok. Penambahan ID jalur membedakan varian dengan nama sama. Frontmatter ditambahkan ke 34 salinan, satu fixture eksplisit dipertahankan. Plan juga menyertakan panduan tugas. Berikutnya uji tahan 30 kasus tanpa penyetelan ulang, lalu rekonsiliasi tautan, dokumentasi dan arsip.

## 07 • Pengukuran terpisah pertama

Versi 6a9a4973 mendapat 27 benar dan 3 kosong dari 30. Hasil sebelum perbaikan 26 benar, 1 salah dan 3 kosong. Masukkan kasus ini sebagai regresi lanjutan. Bekukan 30 kasus uji baru di buta.tsv untuk evaluasi akhir tanpa penyetelan. Seluruh 1.169 ID (termasuk dua lokal) diuji melalui fungsi pencarian, tidak ada yang yatim.

## 08 • Pembekuan kedua

Perluasan kosakata untuk simulasi, simpan dan bermain bersama. Tes pengembangan tetap 150/150 dan regresi gelombang pertama menjadi 30/30. Angka ini mencakup kasus yang dipakai untuk memperbaiki router. Selanjutnya jalankan buta.tsv tanpa mengubah aturan berdasarkan hasilnya.

## 09 • Tautan, isi sumber, dokumentasi dan pembuatan ZIP

- Distribusi akhir 80.170 file hulu, 15.008 lokal, 2.801 dilewati. Tambahan 13 berkas setelah menyamarkan literal. 72 lokasi keseluruhan di REDAKSI.csv dan nol kecocokan ulang dengan aturan yang sama. Seluruh 97.979 entri direkonsiliasi di FILE-HULU.csv.
- 879 tujuan lokal dan 853 tujuan di pohon Git dipetakan, 143 kandidat tersisa. Teluk Bara dan aturan pencarian produksi pindah ke references/aset.md. Ringkasan router di ROUTER.md. 30/30 tepat pada uji independen baru. 12 hasil generator diuji ulang di browser software.
- ZIP dibangun ulang dari Git dengan checksum 12 bidang. Tes paket membandingkan tiap byte dan hash. Uji pemasangan parsial mengenali paket 02 dan 06, lalu 06 saja, lalu tanpa kekurangan untuk rute quest Godot. Berikutnya ekstraksi penuh, pengulangan statis, ledger dan konsolidasi temuan.

## 10 • Verifikasi checkout dan runtime

Sebelas perintah uji akhir berkode 0, termasuk browser dan Teluk Bara. Ekstraksi memverifikasi 87.697 anggota unik dan kesetaraan byte terhadap daftar Git. Sebanyak 111 aset beserta dependensi dicatat di ASET.csv. Inventaris juga mencatat 1.013 berkas pemberitahuan atau lisensi, 1.378 manifes dan konfigurasi serta 2.595 deklarasi versi yang bisa dibaca langsung. Kerentanan di luar lockfile npm inti belum diverifikasi. Putaran statis di final/ memeriksa 50.075 berkas sebelum pemulihan 13 berkas tambahan. Pemeriksaan terpisah di tambahan/ dan pemindaian penuh berikutnya membedakan tambahan dari perubahan hasil tes. Berikutnya konsolidasi bukti per ID dan pemeriksaan setiap baris ledger.

## 11 • Perbaikan cakupan TypeScript

Pemeriksaan silang mendapati satu berkas TypeScript belum masuk parser (akhir/pra-nul.txt:8). Pemisah NUL asli dinyatakan sebagai escape JavaScript di lintStreaks.ts:116. Pembalikan escape mereproduksi blob hulu, lihat akhir/nul.txt. Kedua pengimpor dan modulnya lolos parser statis. Tiga hitungan yang berubah menjadi 80.171 file distribusi, 15.007 lokal dan 453 salinan berbeda dari blob hulu. Terdapat 2.801 entri yang tidak disalin karena alasan per file. Salinan pasif di studio-lokal/ tidak ikut Git atau ZIP. Berikutnya verifikasi ulang korpus yang diperbarui dan kesetaraan semua laporan.
