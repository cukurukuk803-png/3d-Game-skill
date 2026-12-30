# Proyek Arunika

Buka PROJECT_MEMORY.md untuk tujuan proyek ini. Jalankan `python3 -m http.server 8040 --bind 127.0.0.1` dari direktori proyek lalu buka http://127.0.0.1:8040/ di browser WebGL 2. Jika ada dist/web/index.html, berkas tersebut dapat langsung dibuka di browser yang mengizinkan HTML lokal. Tidak perlu npm untuk versi web.

| Kontrol | Fungsi |
|---|---|
| WASD atau panah | Bergerak |
| Seret layar | Putar kamera |
| Shift / Spasi | Lari / lompat |
| F / E | Serang / interaksi |
| I / Esc | Tas / jeda dan pengaturan |
| K | Simpan progres secara manual |
| Gamepad standar | Stik kiri bergerak, kanan memutar, tombol 0 lompat, 1 serang, 2 aksi, 3 tas, 5 lari dan 9 jeda |
| Layar sentuh | Joystick kiri, tombol aksi kanan, ikon tas dan jeda di atas |

<!-- objective -->

HUD menampilkan aksi untuk preset aktif. Buka Jeda untuk mengatur tombol keyboard dan mouse, ukuran teks, pengurangan gerak, arah vertikal kamera serta volume per kanal. Untuk mengikat klik kanan, pilih aksi lalu klik kanan di ruang kosong. Tekan Esc untuk membatalkan pemetaan. Pilih tombol kosong dahulu jika ingin bertukar tombol antaraksi. Pengaturan dan progres tersimpan terpisah per proyek di origin browser. Tanpa akses ke penyimpanan lokal, progres hanya bertahan selama halaman terbuka.

Simpanan otomatis dibuat saat tujuan berubah, setiap 15 detik permainan dan saat meninggalkan tab. Muat mengembalikan simpanan aktif atau satu cadangan yang masih valid. Ulang dari awal meminta konfirmasi sebelum menghapus keduanya.

Ubah data/config.mjs untuk aturan, data/story.mjs untuk teks khusus preset, data/language.mjs untuk UI bersama dan data/items.mjs untuk isi inventaris. Gunakan scripts/arunika.py docs setelah mengubah ekspor modul. Perintah build mengemas HTML bersama kredit dan hash. Aset yang dipakai tercantum di data/assets.json. Kode orisinal memakai LICENSE dan komponen lain memakai lisensi masing-masing di licenses/.

Pada proyek prototype, primitif sementara boleh langsung digunakan dengan penanda placeholder di data/assets.json. Untuk setiap aset produksi baru ikuti SKILL.md di toolkit. Gunakan scripts/sourcing.py dari sana untuk mencatat pencarian di data/asset-search.json sebelum impor. Build memeriksa kecocokan jurnal dengan data/assets.json. Mannequin humanoid dan antarmuka Kenney tetap wajib dalam kedua mode. Folder assets/ual dan assets/kenney memuat pustaka GLB serta gambar kontrol. Build memerlukan Playwright Python, Chromium dan empat ZIP CC0 di induk toolkit. Mulai lewat tombol di layar judul. Seret area dunia untuk memutar kamera. Data properti padat dan lintasan tumbukan berasal dari pipelines/terrain/index.mjs.
