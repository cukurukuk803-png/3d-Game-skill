# Teluk Bara · Kurir Senja

Game aksi berkendara 3D orisinal berlatar kota pesisir fiksi. Satu kontrak empat tahap, satu mode jelajah, satu peta bergaya low-poly. Semua tekstur, font, model, kode dan efek suara yang diperlukan tersedia lokal. Game memakai Three.js dan WebGL 2.

## Buka dan mainkan

- **Teluk-Bara.html** menjalankan game secara mandiri di browser modern yang mendukung WebGL 2 dan import map.
- **Koleksi-3D.html** menampilkan 22 model Sketchfab. Pilih nama, seret untuk memutar kamera, gunakan roda tetikus untuk memperbesar dan perkecil. Pilih klip untuk karakter. Tombol Unduh GLB menyimpan model yang sedang dilihat. File asli proyek tersedia di assets/models/.
- Untuk membuka versi sumber atau jika browser memblokir berkas HTML lokal, jalankan perintah berikut dari direktori ini lalu kunjungi [game](http://127.0.0.1:8000/) atau [galeri](http://127.0.0.1:8000/gallery.html). Server ini hanya menerima koneksi lokal.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

### Kontrak

1. Mulai dari Pantai Lazuardi. Lurus ke utara, mendekat ke tepi kanan jalan dan berhenti di lingkaran kuning. Turun dan dekati tas di halte. Mobil boleh ditinggal di jalan.
2. Naiki kembali mobil dan antar tas ke Pelabuhan Arus dalam 82 detik. Ikuti jalur kuning di peta. Penanda di layar menunjukkan jarak lurus.
3. Jauhi dua patroli sejauh lebih dari 61 meter selama tujuh detik berturut-turut. Gunakan jalan panjang dan nitro. Saat satu patroli dekat dan kendaraan melambat, hitung mundur penangkapan dimulai.
4. Bawa mobil ke penanda garasi Bara Motor di selatan. Pembayaran dasar jika selesai Rp6.800.000. Rekor akhir disimpan di penyimpanan browser jika diizinkan.

**Jelajah bebas** memberi akses ke kota dan 12 peti. Buka peta dan pilih lokasi untuk menandai jalan terdekat. Peti memberi Rp500.000 dan memulihkan hingga 16 poin bodi jika diambil dengan mobil. Empat belas mobil parkir dari tiga tipe bisa dinaiki. Kendaraan yang sedang berlalu lintas, perahu dan properti latar berfungsi sebagai elemen kota.

### Kontrol

| Tombol | Fungsi |
|---|---|
| WASD atau panah | Gas, rem/mundur, belok atau jalan kaki |
| F | Turun setelah melambat, naik saat dekat mobil parkir |
| Shift | Nitro atau lari |
| Spasi | Rem tangan atau lompat |
| C / H | Lihat belakang / klakson |
| Seret layar | Arah kamera |
| M atau ketuk peta | Peta lengkap |
| Esc | Jeda atau kembali |
| R | Kembali ke tengah jalan. Saat berkendara biayanya hingga Rp100.000 dan bodi pulih ke setidaknya 65 poin. |

Di layar sentuh, tahan arah dan gas bersamaan. Gunakan tombol Turun atau Naik dan ketuk peta. Audio mesin, tabrakan, klakson dan sirene menggunakan Web Audio. Ketuk ikon pengeras suara untuk mengaktifkan. Tombol tanda tanya di menu memuat bantuan dan kredit.

## Untuk pengembang

- src/sim.mjs mengelola waktu simulasi, pengemudi, kendaraan, tabrakan, patroli, rute dan misi. Satu meter sama dengan satu unit. Simulasi tetap 60 Hz.
- src/main.mjs menangani input, kamera, antarmuka dan loop. src/hud.mjs menggambar peta serta informasi pemain.
- src/city.mjs dan src/art.mjs membangun kota, jalan, air, langit, material dan pencahayaan. src/vehicles.mjs membuat mobil pemain, kendaraan polisi, dan karakter cadangan.
- src/models.mjs memuat GLB lokal, menggandakan rig, menjalankan AnimationMixer, mengatur aksesori kurir dan menempatkan objek. src/gallery.mjs menangani penampil model. src/sfx.mjs membuat efek suara.
- **assets/models/catalog.json** menyimpan identitas, atribusi, hash dan status inGame. Hanya 12 model yang ditandai masuk ke HTML game. Sepuluh lainnya tersedia sebagai koleksi tambahan.
- **lib/** berisi Three.js 0.180.0, GLTFLoader, SkeletonUtils, lisensi dan modul gerak Arunika. Impor ES disimpan secara lokal.
- Pengemasan menggunakan Python 3.9+ tanpa instalasi paket. Tes membutuhkan Node.js 20+.

```sh
python3 pack.py
node --test tests/*.mjs
```

Tes simulasi mengemudikan mobil, turun, mengambil tas, naik lagi, mengantar, lolos dan pulang lewat input permainan dari posisi awal. Tes lain mencakup waktu habis, ditangkap, kerusakan, perbaikan, masuk-keluar kendaraan dan audit GLB. Simulasi tabrakan memakai bentuk sederhana. Lampu lalu lintas dan sebagian dekorasi bersifat visual. Bangunan hanya memiliki eksterior. Performa tergantung GPU. Untuk menonaktifkan bayangan dinamis pada desktop, tambahkan `?low` ke URL.

## Kredit dan penggunaan ulang

Model berasal dari Sketchfab dengan [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simpan **[kredit per model](assets/models/KREDIT.md)** bersama salinan atau ekspor dan perbarui keterangan perubahan jika diubah lagi. Saat mendistribusikan GLB terpisah, sertakan kreditnya. Token Sketchfab tidak dibutuhkan untuk memainkan game atau mengambil model dari galeri lokal.

- [Three.js](https://github.com/mrdoob/three.js) dan addon GLTFLoader, SkeletonUtils memakai [MIT](lib/three-0.180.0-LICENSE.txt).
- Asphalt 02 oleh Rob Tuytel, [Poly Haven](https://polyhaven.com/a/asphalt_02), [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Tekstur dioptimalkan untuk pemakaian lokal.
- [Anton](assets/Anton-OFL.txt) dan [Barlow](assets/Barlow-OFL.txt) dari Google Fonts, SIL Open Font License.
- Modul gerak dari Arunika 3D. Kode game, galeri dan contoh orisinal di paket ini dapat digunakan dan diubah untuk proyek game. Komponen pihak ketiga tetap mengikuti lisensi masing-masing.

## Melanjutkan permainan

Pada browser dan origin yang sama, pilih **Lanjut misi** atau **Lanjut jelajah**. Masing-masing mode punya satu slot. Simpan otomatis terjadi setiap 10 detik simulasi, saat uang atau tahap berubah, ketika jeda dan saat halaman disembunyikan. Mengulang mode dengan slot yang valid meminta konfirmasi terlebih dahulu. Hasil akhir tidak menimpa titik terakhir yang masih bisa dimainkan.

Simpanan memuat uang, tahap, waktu, mobil, posisi karakter, patroli, peta dan peti. Pilihan suara tersimpan terpisah dan dipulihkan setelah interaksi pemain. Browser dapat menolak localStorage saat membuka file lokal. Bila grafis WebGL terputus, tunggu pesan pemulihan lalu gunakan tombol muat ulang.
