# Dari brief ke mekanik melesat

> Bikin arena latihan. Pemain harus melesat dua kali ke arah depan. Satu lompatan cepat menempuh tiga meter. Beri jeda dua detik, tampilkan sisa jeda dan pertahankan jeda setelah memuat simpanan.

## Keputusan desain

Gunakan preset blank. Arena datar, batas ±9 m, karakter mulai di (0, 6) dan sasaran di (0, 0) pada bidang XZ. Pemain menghadap −Z. Dua kali melesat dari posisi awal mencapai tujuan. Pemain masih boleh berjalan. Jika keluar arena atau melewati 30 detik, percobaan berakhir. Tidak ada dinding di lintasan ini.

## Jalankan dari direktori skill

```sh
python3 scripts/arunika.py new ../kilat "Latihan Kilat" --preset blank
python3 workflows/dash.py ../kilat
python3 scripts/arunika.py note ../kilat "E melesat 3 m, cooldown 2 detik."
python3 scripts/arunika.py docs ../kilat
python3 scripts/arunika.py build ../kilat --target web
node tests/dash.mjs ../kilat
```

Buka `../kilat/dist/web/index.html`. Tekan E, tunggu angka jeda hilang, lalu tekan E lagi. Pada perangkat sentuh ketuk **Melesat**. Simpan setelah dorongan pertama dengan K. Muat dari panel jeda dan coba langsung melesat. Selama penghitung belum nol, posisi harus tetap.

## Yang berubah

1. [Pemasang](dash.py) memeriksa apakah gameplay masih sama dengan blank standar. Ia menambahkan dashDistance, dashDelay dan aksi use ke data/config.mjs. Untuk proyek yang sudah disunting, gabungkan perubahan berikut secara manual agar fitur lama tetap terjaga.
2. [Implementasi lengkap](dash.mjs) menjadi src/gameplay.mjs. Aksi use dibaca sekali oleh sesi. Fungsi step mengurangi cooldown dengan dt, lalu memindahkan pemain menurut arah yaw. Koordinat diperiksa kembali sebelum memanggil finish. Pada arena berdinding lakukan uji sapuan sepanjang lintasan untuk mencegah tembus dinding.
3. initial mengisi state.extra.cooldown. valid menolak angka di luar 0–2. Perubahan ini ditujukan untuk proyek baru. Untuk proyek rilis naikkan versi slot di src/session.mjs dan isi cooldown nol pada migrasi dari skema sebelumnya.
4. status memakai teks tombol lokal jika siap. data/story.mjs memuat teks dua bahasa. HUD, sentuhan dan pemetaan tombol tetap menggunakan use.
5. [Tes integrasi](../tests/dash.mjs) memeriksa posisi 6 → 3 → 0, dorongan terlalu cepat, simpan, muat dan kemenangan. Perintah python3 tests/generator.py juga menjalankan contoh ini dengan proyek sementara.

Jika mekanik dipakai lintas genre, pindahkan aturan murninya ke systems/ dan sisakan pemilihan aksi serta aturan menang di preset. Catat keputusan di memori dan rujuk ID tugas yang benar saat menandai hasil.
