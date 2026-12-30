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

## Membaca bukti

- [Temuan dan semua lokasi](TEMUAN.md), [cakupan dan kebutuhan 47 sumber](SUMBER.md), [evaluasi router](ROUTER.md), [ledger setiap berkas dan isi ZIP](LEDGER.csv). Nama sebelum `!/` adalah arsip. Kolom sumber untuk isi paket memakai lokasi proyek asal. Metadata Git dan cache pemasangan yang diabaikan bukan bagian distribusi. Salinan terbatas di studio-lokal/ dicatat terpisah dari berkas terindeks.
- [Biner](BINER.csv) mencatat SHA-256, hasil buka atau pemeriksaan struktur dan petunjuk pemakaian. Nama yang sama dalam satu repositori dapat ambigu. Rujukan nama tidak membuktikan jalur itu dimuat saat runtime. [Katalog hak 111 aset](ASET.csv) termasuk dependensi. [Lisensi](LISENSI.csv) dan [kredit](../arunika-3d/KREDIT.md) melengkapi keterangan per sumber. [Referensi nama](REFERENSI-BINER.csv) menggunakan kemunculan statis pertama yang ditemukan.
- [Paket dan versi](DEPENDENSI.csv), [deklarasi versi](VERSI.csv), [klasifikasi jalur](JALUR.csv), [seluruh rujukan yang dipetakan ulang](TAUTAN.csv). Kolom BELUM-DIVERIFIKASI pada JALUR berarti parser tidak bisa memastikan target. `final/` adalah pengukuran setelah impor besar dan koreksi JSX. Tambahkan `tambahan/` untuk 13 file yang disamarkan. Untuk tiga path dari `nul/sintaks.csv`, gantikan hasil lama dengan `nul/`. [Perbandingan ulang](akhir/ulang.txt) memeriksa gabungan ini dengan pemindaian baru dari nol.
- [Pola sensitif](final/sinyal.csv) mencatat token operasi dan nomor baris, bukan putusan adanya pelanggaran. Sintaks escape JSON juga dapat memicu tanda drive Windows. Pendeteksian ini memiliki positif palsu dan dapat melewatkan operasi tidak langsung. `OK` dalam sintaks.csv hanya berarti berkas dapat diparse. Status eksekusi mengikuti ledger dan tabel alat, termasuk BUTUH-GPU. Tidak ada model GPU atau skrip hulu yang dijalankan.
- [Log akhir](akhir/status.txt), [hasil browser terperinci](akhir/browser-12.txt), [tes instalasi](akhir/ekstrak.txt), [uji kerusakan](akhir/integritas.txt), [pemeriksaan ulang ledger](akhir/validasi.txt). Laporan audit sendiri dicatat tanpa hash untuk menghindari ketergantungan melingkar. Referensi ke hash pin memakai Git blob ID. Hash berkas biasa di ledger memakai SHA-256.

## Penilaian berdasarkan bukti

Nilai ini adalah penilaian maintainer dengan skala 1–10, bukan persentase uji ataupun klaim rata-rata kualitas game.

| Aspek | Nilai | Dasar dan batas |
|---|---:|---|
| A. Instruksi | 8 | Jalur awal wajib, 34 metadata diperbaiki, satu fixture dipertahankan. Ketepatan semantik semua deskripsi dan konflik instruksi hulu belum dinilai manual. |
| B. Router | 9 | 150/150 pengembangan dan 30/30 uji terpisah terakhir tepat. Korpus ditulis manual. |
| C. Jangkauan | 9 | 1.169 ID Studio ditemukan lewat pencarian lokal dan satu entri utama melalui panduan. Dua ID bergantung pada materi lokal. |
| D. Kode | 6 | Parser per bahasa, daftar rujukan impor dan sinyal berisiko tersedia. Kompilasi lintas platform dan uji kerentanan transitif hulu belum lengkap. |
| E. Generator | 9 | 12 preset diuji sampai hasil logika menang dan kalah di browser, dengan resize serta sentuh. Tidak ada tolok ukur GPU atau mutu visual. |
| F. Paket | 10 | Semua anggota ZIP distribusi dibandingkan byte per byte dan diekstrak ke folder kosong. Pemasangan parsial dan tiga kegagalan integritas diuji. |
| G. MCP dan AI | 5 | Tabel prasyarat dan jalur penyiapan per repo tersedia. Tidak ada verifikasi operasi menyeluruh di editor, model atau penyedia berbayar. |
| H. Aset dan lisensi | 7 | Kredit katalog, hash, pemisahan lokal dan pemulihan ZIP diperiksa. Hak semua aset eksternal, pemakaian dinamis dan bukti visual belum lengkap. |
| I. Dokumentasi | 7 | Perhitungan katalog dan perubahan hulu ditelusuri. Ada rujukan yang tidak dapat dipetakan dan target daring yang tidak tersedia saat offline. |

## Cara mengulang

Jalankan dari akar checkout lengkap dengan Python 3.12, Node 24, Chromium, ffprobe, Pillow, PyYAML, Playwright Python dan TypeScript 5.9.3 yang tersedia dari NODE_PATH. Jalankan `npm ci --ignore-scripts` hanya untuk lockfile inti arunika-3d saat menguji build. Set `LIBGL_ALWAYS_SOFTWARE=1` dan gunakan Chromium lokal. Tes validasi sumber dan hitungan lokal membutuhkan salinan terbatas yang sah pada jalur di FILE-HULU.csv. Checkout publik saja tidak berisi berkas itu.

```sh
bash audit/test_suite.sh cek
python3 -B audit/test_install.py
python3 -B audit/test_integrity.py
python3 -B audit/test_serve.py
LIBGL_ALWAYS_SOFTWARE=1 python3 -B audit/test_browser.py
python3 -B audit/test_router.py . /tmp/skor.csv audit/buta.tsv --strict
python3 -B audit/test_reach.py /tmp/id.csv
python3 -B audit/test_static.py /tmp/arunika-scan
python3 -B audit/test_delta.py /tmp/arunika-scan
python3 -B audit/test_archived.py
python3 -B audit/test_inventory.py
python3 -B audit/test_ledger.py
python3 -B audit/test_validate.py
```

Perintah penghasil laporan menulis ulang tabel terkait. Gunakan salinan kerja tersendiri untuk reproduksi dan simpan bukti asli. `test_sources.py` adalah tahap awal sebelum kurasi manual, memerlukan pohon Git dan clone pembanding. Kini ia memakai direktori temporer terpisah. Jangan mengganti distribusi dengan hasil pra-kurasi. Jalankan `test_inventory.py` untuk verifikasi setelah kurasi.

## 12 • Kontrol independensi

Ditemukan pasangan prompt berbeda kapitalisasi, prompts.tsv:13 dan buta.tsv:27. Korpus mentah tetap disimpan. Opsi --independent menyaring berdasarkan normalisasi serta memakai ekspektasi pengganti yang dibekukan dalam test_router.py sebelum dinilai. Tidak ada penyetelan router sesudah 748a3861. Pemeriksaan font tambahan menunjukkan satu nama .woff sebenarnya berisi data WOFF2. Parser diperbaiki agar memeriksa header dan panjang struktur asli. Bukti per berkas di BINER.csv dan A27.

## 13 • Putaran ulang dan sisa pekerjaan

**Cabang lokal audit-total, tanpa push.** Baseline 9d092a283ec6be15acc1c8464d9dfa4df41e3884. Distribusi setelah koreksi NUL pada fb8dcd3c. Bukti audit selanjutnya mengoreksi cara menguji independensi dan format font tanpa menyentuh distribusi.

- 193.100 baris ledger terisi, 102.871 jalur berkas termasuk materi lokal dan 90.229 anggota arsip. Status per baris termasuk salinan ZIP adalah 952 OK, 1 BERMASALAH (fixture negatif Genex), 8.823 BUTUH-GPU, 31.205 BUTUH-LAYANAN dan 152.119 BELUM-DIVERIFIKASI. Tanpa duplikasi entri ZIP, urutannya 514, 1, 4.742, 17.456 dan 80.158. Status adalah cakupan pemeriksaan yang benar-benar dilakukan. Berkas kode yang lolos parser tetap dapat memerlukan runtime eksternal.
- 47 laporan cakupan di SUMBER.md. Semua 13 dugaan awal diperiksa. Dari 28 kelompok, 23 DIPERBAIKI serta 5 TIDAK-BISA dengan alasan di TEMUAN.md. Tidak ada keputusan izin yang diasumsikan. Plugin atau layanan eksternal tidak diaktifkan.
- Ketiga puluh prompt setelah pemisahan berdasarkan teks ternormalisasi tepat, sebelumnya 29. Hasil asli tetap ada. Sebanyak 150 prompt pengembangan dan 30 regresi juga cocok dalam tiga hasil teratas. Gunakan perintah dengan --independent di ROUTER.md untuk mengulang penilaian resmi.
- Seluruh 11 perintah akhir berkode 0. Tiga pengecekan integritas negatif ditolak sesuai harapan. Ekstraksi 13 ZIP distribusi identik dengan 87.698 berkas Git, 87.697 hash diperiksa. Pemeriksaan ulang mencocokkan 50.088 berkas kode di luar ZIP dan 176 berkas kode tambahan di dalam arsip. Tidak ada diagnostik sintaks. Ketujuh hasil pemindaian ulang memiliki nol baris baru dan nol baris hilang dibandingkan hasil gabungan. Ini batas pengujian statis yang diukur, bukan bukti tidak adanya cacat lain.
- **Sisa** meliputi 66 tujuan Markdown dan 448 impor relatif tanpa pemetaan, 53 rujukan modul yang absen pada pin, dua tautan khusus antarmuka GitHub dan 22 kandidat contoh atau fragmen sintaks. Ada 755 entri biner yang baru diperiksa sebagai byte dan 2.477 entri tanpa referensi nama statis, dengan kemungkinan tumpang tindih. Satu GLB sengaja rusak sesuai README penguji. Perilaku tiap host, kecocokan semua instruksi, dependensi dan kerentanan di luar lockfile inti, hak distribusi tambahan dan validasi lintas OS belum dibuktikan sepenuhnya. Tidak ada klaim pemeriksaan manual setiap baris atau pengujian GPU.
- Langkah lanjutan yang bergantung pihak lain adalah konfirmasi izin sumber terbatas, penyediaan target yang hilang oleh hulu serta uji editor dan layanan dalam lingkungan berizin. Pertahankan pin sampai pengujian terkait tersedia. Gunakan JALUR.csv, DEPENDENSI.csv dan filter status LEDGER.csv untuk daftar berkas lengkap.

## 14 • Router percakapan

Perubahan di `audit-total` ini berfokus pada pemilihan panduan dan modul. Batas verifikasi audit sebelumnya tetap berlaku.

- Sebelum mengubah router, 50 prompt baru dan ekspektasi dikunci di `fddd8ec6`. Pengukuran awal dicatat di `78380b94` dan diulang dari kode `de43d660`. Hasilnya identik. [Perbandingan per kelompok dan cara mengulang](ROUTER.md#50-prompt-gaul-untuk-hp-tabrakan-dan-game-feel) menunjukkan kenaikan dari 10/50 ke 50/50. Seluruh kasus dipakai dalam pengembangan.
- HP ditafsirkan per kemunculan. Tanpa petunjuk lain HP berarti ponsel. Kata tentang gerak dan penghalang padat memprioritaskan fisika. Pasangan aksi dan kualitas respons mengutamakan game-feel. Tes tambahan mencakup baterai, satuan fps, statistik karakter, dinding transparan, masalah performa dan permintaan asli.
- Panduan pertama dari `plan` dan `route` cocok untuk delapan pemeriksaan langsung. Tiga kumpulan lama tetap identik (150, 30 dan 30 baris). Versi 30 kasus yang menghapus duplikat setelah normalisasi juga tetap tepat. Hasil tes Studio 6/6, generator 11/11, Node 29/29.
- `Skill.zip` diperbarui. Verifikasi arsip mencocokkan 13 ZIP distribusi dan pemeriksaan integritas meliputi 87.697 hash. Pada ekstraksi bersih, hasil 50 prompt identik dengan checkout saat hanya inti terpasang maupun setelah menambahkan `paket/02-gameplay.zip`. Untuk tiga permintaan utama, indikator `missing` menunjuk paket itu sebelum pemasangan dan hilang setelahnya.
- Validasi akhir mencocokkan 193.104 entri ledger, termasuk empat berkas baru untuk uji ini. Semua entri memiliki status. Saat menambah kosakata berikutnya, jalankan ulang `audit/test_gaul.py` dan ketiga kumpulan lama sebelum mengemas ulang.

## 15 • Aset wajib generator

- Keempat arsip asli di akar disertakan juga di Skill.zip. Masing-masing menyatakan CC0 dalam License.txt. SHA-256 terkunci di `scripts/sourcing.py`. `new` memasang kedua GLB non-root-motion beserta PNG untuk lima peran kontrol per tema dan keempat lisensi. Ekspor hanya menyertakan tema terpilih. Pengecualian animasi terbatas pada mobil tanpa manusia dan bidak kartu dalam preset blank tanpa humanoid.
- `scripts/arunika.py build` menguji HTML sementara pada Chromium dengan SwiftShader. Uji ini menggerakkan setiap aktor melalui idle, jalan, lari, serang, kena pukul dan mati sambil memeriksa AnimationAction, bobot dan perubahan kuaternion tulang. UI diverifikasi dari gambar yang didekode dan gaya kontrol. Pengujian mutasi menolak pemain primitif, pengendali yang terkunci di idle dan tombol tanpa gambar, selain berkas hilang, rig dimatikan atau nama klip rusak. Penempatan properti mengikuti koordinat dunia yang juga dipakai untuk tabrakan.
- `SKETCHFAB_API_TOKEN` belum tersedia pada pengujian pertama. Respons pencarian dan unduhan saat itu disimulasikan dengan GLB lokal. Tes memastikan kredensial sementara hanya diberikan kepada API, tidak masuk URL, keluaran maupun proyek. Tes juga memeriksa mode produksi, kegagalan unduh, kehadiran model lingkungan dan properti di scene, serta penolakan properti yang dihapus. Uji API langsung dan koreksi format respons ada di bagian 16.
- Contoh Penjaga Pijar dibangun dari direktori kosong. Ekspor web, desktop dan Android melewati pemeriksaan runtime HTML. Kompilasi APK dan perangkat fisik **BELUM-DIVERIFIKASI**. Sampel sumber dan tangkapan layar diperbarui di `examples/`. Enam contoh HTML lainnya masuk paket 01, sedangkan galeri scans dan pbr masuk paket 06. Checkout lengkap mempertahankan jalur aslinya.
- Pindai nama ulang juga mengidentifikasi delapan jalur berkas laporan lama yang memakai nama perangkat Windows NUL. Lihat PLATFORM.csv. Jalur ini berada di audit/, di luar distribusi skill.

### Permainan dengan input pengguna yang disimulasikan

Perintah berikut dijalankan dari arunika-3d memakai direktori baru. Untuk uji ulang, kosongkan variabel kredensial di lingkungan uji offline. Skrip menghasilkan dua screenshot desktop, satu tampilan sentuh dan runtime.json di direktori bukti.

```sh
python3 -B scripts/arunika.py new ../penjaga-pijar "Game petualangan RPG fantasi di pulau dengan mercusuar, dua musuh dan tiga lentera" --preset rpg --camera third
python3 -B scripts/arunika.py build ../penjaga-pijar
python3 -B tests/browser.py --adventure ../penjaga-pijar ../bukti
```

Sesi pertama kehabisan waktu menunggu serangan sesudah melompat. Uji ulang menekan F sebelum bergerak dan menunggu waktu pemulihan serangan. Posisi, HP dan pose tidak disetel langsung oleh tes ini. Kamera berubah 0,24 radian setelah seretan mouse. HP pemain berubah dari 110 ke 101 dan dua musuh berakhir pada 0 dan 48 HP. Tidak ada error konsol. Hasil ini mencatat satu pertarungan dan pemeriksaan kontrol. Tes sesi per preset menguji kondisi menang dan kalah secara terpisah.

| Aktor | Klip yang teramati aktif pada mixer |
|---|---|
| Pemain | Idle_Loop, Walk_Loop, Sprint_Loop, Jump_Loop, Melee_Hook, Hit_Knockback |
| Musuh 1 | Idle_Loop, Walk_Loop, Melee_Hook, Hit_Knockback, Death01 |
| Musuh 2 | Idle_Loop, Walk_Loop |

Melee_Hook dan Hit_Knockback berasal dari UAL 2. Lima klip lainnya berasal dari UAL 1. Setiap pustaka berisi 43 klip. Gambar berikut terdekode dari `assets/kenney/adventure/`. Hitungan elemen juga mencakup panel yang tersembunyi.

| PNG | Piksel | Elemen dengan gambar tersebut |
|---|---:|---:|
| panel_brown_dark_corners_a.png | 64 × 64 | 15 |
| button_brown.png | 48 × 24 | 20 |
| button_red.png | 48 × 24 | 7 |
| panel_brown_dark.png | 64 × 64 | 4 |
| minimap_icon_jewel_yellow.png | 16 × 16 | 4 |

### Verifikasi paket

- [Ekstraksi](akhir/ekstrak.txt) menghasilkan 87.702 berkas unik identik dengan checkout dari 13 ZIP. Generator membuat dan membangun RPG dari inti saja dan balapan dari instalasi lengkap. Keempat [uji kehilangan ZIP](akhir/integritas.txt) menghentikan generator. Pemeriksaan kit mencocokkan 87.697 hash.
- [Browser](akhir/browser.txt) memeriksa editor serta 12 preset pada SwiftShader. [Generator](akhir/generator.txt) menjalankan 11 kasus lama, empat kasus baru dan pengulangan tiga kasus setelah penyempurnaan audit PNG dan deteksi genre. Semua perintah tersebut keluar dengan kode 0. Tes Node memeriksa kondisi menang dan kalah, serta kontak dengan pohon dan batu pada kedua preset berbukit. Seluruh 29 tes npm dan enam tes Studio lulus.
- [Inspeksi kode dalam arsip](akhir/arsip-kode.txt) memeriksa 177 berkas. Teks lisensi asli ikut disalin ke panel kredit HTML. Spasi dan tab penutup baris milik lisensi ikut terbawa.
- [Ledger terkini](akhir/validasi.txt) mencakup 194.655 entri termasuk salinan bertingkat. Hasil 150 prompt awal, 30 regresi, 30 kasus terpisah dan 50 percakapan tetap identik. Label pemeriksaan statis, GPU dan layanan pada materi hulu tetap berlaku.

## 16 • Uji langsung Sketchfab

Setelah akses HTTPS dan rahasia HTTP tersedia, endpoint akun dan pencarian merespons HTTP 200. Pengujian memakai API Sketchfab langsung. Permintaan unduhan model tidak membawa header token API. Di `17a08cdc`, generator menolak hasil pencarian dengan lisensi singkat. Lihat [temuan A29 dan A30](TEMUAN.md#a29-generator-menolak-lisensi-ringkas-dari-pencarian-sketchfab).

Perintah berikut memakai variabel lingkungan yang sudah diikat di pengaturan. Pembuatan baru menggunakan kuota Sketchfab. Hasil pencarian dan model dapat berubah. Ganti nama folder untuk pengujian berikutnya.

```sh
python3 -B scripts/arunika.py new ../Penjaga-Pijar "Game petualangan RPG fantasi di pulau dengan mercusuar, dua musuh dan tiga lentera" --preset rpg --name "Penjaga Pijar" --mode production --camera third --target web
python3 -B scripts/arunika.py build ../Penjaga-Pijar --mode production
python3 -B scripts/assets.py audit ../Penjaga-Pijar
node tests/play-project.mjs ../Penjaga-Pijar
python3 -B tests/browser.py --adventure ../Penjaga-Pijar ../Bukti-Sketchfab
```

| Model hasil unduhan | Pembuat | Lisensi | Byte | SHA-256 |
|---|---|---|---:|---|
| [Low poly tree](https://sketchfab.com/models/6d986e0b24b54d85a5354e5cac6207a1) | Kotzuo | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 9.932 | `975d107e70ae5237015f0022bfb83fe1339625472186d44936494221d6cf5f65` |
| [Low Poly Rock](https://sketchfab.com/models/491da500467d4dd08fd9cba89c919f64) | MMandali | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 746.296 | `5815166b34b4ca20e6ecbbbcf5e9ff23cc95d764443330f67dc58adc7d91bf11` |

Kedua model dipakai dengan penyesuaian skala dan posisi. Berkas unduhan tetap berada dalam proyek uji di luar Git. Model bawaan Penjaga Pijar versi offline tidak berubah. Pada level RPG, koordinat XZ pohon berubah dari (−5, 3) ke (−5, −2) dan batu dari (5, 3) ke (5, 4). Tes Node memeriksa jarak ke titik penting dan tabrakan dengan kedua model pada 12 preset. Perintah `npm test` menghasilkan 30 tes berhasil, 0 gagal.

Chromium dengan SwiftShader memainkan ekspor produksi. Setelah tombol mulai ditekan, dua mesh pohon menerima total 14 panggilan gambar dari kamera utama dan satu mesh batu menerima 7. Jumlah ini bergantung pada waktu cuplikan. Kedua SHA-256 dari data HTML cocok dengan GLB lokal. Panel kredit dan CREDITS.txt menyertakan judul, pembuat, sumber, lisensi dan perubahan pada setiap model.

Dalam permainan, kamera berputar 0,24 radian. HP pemain akhir 101 dari 110, HP musuh 0 dan 48. Tujuh klip UAL serta lima gambar Kenney yang tercantum di bagian 15 teramati kembali. Tidak ada error konsol. Pengujian sesi lewat Node memeriksa menang, kalah dan simpan-muat secara terpisah. Perangkat fisik dan performa GPU tetap **BELUM-DIVERIFIKASI**.

Regresi dengan kredensial jaringan dinonaktifkan untuk proses tes mencakup 17 tes generator, 6 tes Studio, 30 tes Node dan 13 pemeriksaan Asset Scout. Seluruhnya berhasil. Ekstraksi bersih `Skill.zip` juga menjalankan ulang tiga tes generator khusus Sketchfab dan satu tes penempatan Node. Pemeriksaan `tests/archive.py` dan `audit/test_install.py` mencocokkan 87.702 berkas dari 13 ZIP. Paket inti diperbarui dan 12 paket bidang identik dengan versi sebelumnya. Pemeriksaan integritas mengenali ketujuh kasus berkas hilang.
