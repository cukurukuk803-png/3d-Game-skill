# Progres audit-total

## 01 • Baseline

- Checkout dan clone pembanding lokal di /tmp/audit-original identik dengan origin/main pada 9d092a283ec6be15acc1c8464d9dfa4df41e3884. Cabang lokal audit-total. Tidak ada push.
- [Perintah dan kode keluar](baseline/status.txt). Node 24.22.3 dan Python 3.12.14. Chromium sistem memakai ANGLE SwiftShader dan LIBGL_ALWAYS_SOFTWARE=1. Helper dash.mjs dan play-project.mjs dijalankan oleh generator.py. Berkas log sesuai nama di kolom kedua.
- Build tools awal gagal karena esbuild belum terpasang. npm ci dengan skrip dinonaktifkan memasang lockfile. Kedua hash hasil build cocok saat uji ulang. npm audit hanya mencakup lockfile Arunika.
- Belum ada klaim runtime hulu. Berikutnya inventaris rekursif dan pemeriksaan 12 bagian.

## 02 • Ledger awal

Inventaris awal di baseline/LEDGER.csv berisi 33.895 baris termasuk isi arsip dan bukti audit saat itu. Dua potongan UAL2 terdeteksi dengan offset negatif 425984. UAL1 kehilangan direktori pusat. Baca byte dan tanda format tidak membuktikan runtime. Berikutnya pindai seluruh materi statis per bidang dan catat diagnostik.
