# Arunika 3D · Skill sandbox

**AI wajib membuka [BACA-DULU.md](BACA-DULU.md) terlebih dahulu.** Jalankan `python3 -B scripts/arunika.py route "quest bercabang Godot"` untuk memilih rujukan, atau `python3 -B scripts/arunika.py skills "rigging" --source blender-skills` untuk mencari langsung. Paket Studio tersedia dalam 12 bagian. Ekstrak bersama Skill.zip ke induk direktori yang sama, atau gunakan checkout lengkap. Lihat [cakupan dan lisensi](KREDIT.md#studio).

## Versi 3.1.0 · 12 preset yang bisa dimainkan

Ekstrak paket dan masuk ke folder arunika-3d. **PENJAGA-PIJAR.html** adalah game RPG contoh mandiri. Dekati kristal, tekan E untuk menyalakan, F untuk menyerang dan I untuk membuka tas. Pilih hadiah di depan mercusuar. Esc membuka jeda dan pengaturan. K menyimpan progres. Pada layar sentuh gunakan joystick dan tombol aksi.

[Instruksi AI](SKILL.md) · [20 sistem dan batasnya](TASKS.md) · [Arsitektur](ARCHITECTURE.md) · [Peran](workflows/team.md) · [Aset](pipelines/assets/README.md) · [Distribusi](workflows/distribution.md)

### Dalam lima langkah

Jalankan dari folder yang memuat SKILL.md. Ekstrak empat ZIP CC0 bersama folder skill ke induk yang sama dan biarkan keempat ZIP tetap utuh. Python 3.9+ menjalankan new. Build memerlukan Playwright Python dan Chromium. Lihat [kontrak generator](SKILL.md#aset-wajib-generator). Ganti ../pulau dengan jalur proyek yang diinginkan.

```sh
python3 scripts/arunika.py plan "RPG pulau dengan patroli NPC dan pilihan dialog"
python3 scripts/arunika.py new ../pulau "RPG pulau dengan patroli NPC dan pilihan dialog" --preset rpg
python3 scripts/arunika.py route "npc patroli" --project ../pulau
python3 scripts/arunika.py docs ../pulau
python3 scripts/arunika.py build ../pulau --target web
```

Buka ../pulau/dist/web/index.html. Generator membuat titik awal berdasarkan preset dan kata kunci. AI tetap bertugas menyesuaikan isi game terhadap brief. Untuk pengembangan lanjut, sunting src/ dan data/config.mjs di proyek yang terbentuk. Lihat templates/base/README.md untuk kontrol dan alur misi.

Paket 01-produksi melengkapi enam HTML contoh selain Penjaga Pijar. Paket 06-aset melengkapi assets/scans dan assets/pbr. Kedua paket opsional untuk new dan build.

| Preset | Mekanik awal | Titik awal desain |
|---|---|---|
| rpg | Pertarungan, XP, tas, keterampilan dan dua pilihan hadiah | [Penjaga Pijar](PENJAGA-PIJAR.html) |
| platformer | Pijakan bertingkat, nyawa, jatuh dan checkpoint | [Tangga Awan](TANGGA-AWAN.html) |
| open-world | Jemput dan antar warga melintasi lima distrik sebelum badai | [Kepulauan Embun](KEPULAUAN-EMBUN.html) |
| racing | Akselerasi, rem, kemudi, gerbang dan putaran berbatas waktu | [Sirkuit Senja](SIRKUIT-SENJA.html) |
| shooter | Hadap ke penjaga, tekan F untuk menembak, kelola sisa peluru | [Orbit Merah](ORBIT-MERAH.html) |
| puzzle | Aktifkan ubin bernomor dengan E sesuai urutan HUD | [Kode Prisma](KODE-PRISMA.html) |
| blank | Masuk zona finis tanpa keluar arena atau kehabisan waktu | [Titik Awal](TITIK-AWAL.html) |
| horror | Ambil kunci, matikan senter dengan F dan diam untuk bersembunyi, lalu buka pintu dengan E | Pintu Terakhir |
| survival | Kumpulkan dua kayu, buat tenda dan bertahan dua malam | Kemah Embun |
| fighting | Menang dua ronde dengan F untuk menyerang dan E untuk menangkis | Duel Senja |
| visual-novel | Pilih jawaban dengan E, F atau sentuh. Lihat riwayat untuk membaca ulang | Surat dari Mercusuar |
| tower-defense | Bangun atau tingkatkan menara dengan E di pad, tahan tiga gelombang | Benteng Arus |

### Dari ide ke permainan

Ikuti [alur klarifikasi](references/klarifikasi.md). Jika konsep belum jelas, plan mengusulkan blank dan menampilkan questions. New menunggu keputusan sebelum menulis proyek. Untuk skor seri pilih --preset atau kirim --answer. Genre tambahan masuk ke TASKS.md dan perlu diimplementasikan. --defaults menerima asumsi yang tercetak di terminal. Tanpa judul eksplisit, nama mengikuti preset.

```sh
python3 scripts/arunika.py plan "buatin game"
python3 scripts/arunika.py new ../sihir "rpg sekolah sihir" --preset rpg --style anime-cel --camera third --mood ceria
python3 scripts/arunika.py build ../sihir
```

- Gaya tersedia di styles/ sebagai anime-cel, low-poly dan semi-realistic. Kamera mendukung first, third dan top. Tanpa pilihan, generator mempertahankan tampilan awal preset. Suasana ceria, cerah, senja, seram dan gelap mengatur jam awal. Suasana lain dicatat sebagai arahan desain.
- [Editor level](editor.html) berjalan lokal. Pilih titik mulai dan hingga 20 tujuan berurutan atau susun dialog maju dengan dua pilihan per halaman. Unduh JSON, lalu pakai `new ../arena blank --level level.json` atau `new ../cerita visual-novel --level level.json`. Untuk rute panjang tambahkan durasi ke brief, misalnya "blank 90 detik".
- Gunakan [mode prototipe](references/aset.md) untuk primitif sementara. Untuk distribusi, ikuti [pemeriksaan produksi](workflows/distribution.md).

Contoh "game balapan mobil 3 putaran 90 detik" memilih racing. Pengguna dapat menentukan --name, --preset dan --app-id. Nomor versi ada di VERSION. Lihat [perubahan](CHANGELOG.md), [migrasi](workflows/migrate.md), [contoh melesat](workflows/new-mechanic.md) dan [hasil evaluasi pemilihan preset](eval/README.md).

### Melanjutkan sesi

Gunakan ID sebenarnya saat menandai pekerjaan selesai. Perintah note dan done menyimpan revisi di project.json serta memperbarui dua dokumen Markdown. Simpan teks bebas dalam NOTES.md. Ubah metadata dan kode di satu sesi penulis pada satu waktu.

```sh
python3 scripts/arunika.py add ../pulau "Pilih tempat berteduh saat badai"
python3 scripts/arunika.py note ../pulau "Jadwal patroli mengikuti jam dunia."
python3 scripts/arunika.py done ../pulau T01 "Tujuan dan syarat gagal sudah disepakati."
python3 scripts/assets.py audit ../pulau
```

Jangan menyertakan token dalam brief atau catatan. Manifes dependensi mencatat versi dan integritas modul. Keluaran desktop memakai launcher browser. Keluaran Android menyediakan wrapper Capacitor dan panduan SDK. Tidak ada APK bertanda tangan di paket. Alur Unity, Godot dan Unreal berupa panduan porting.

## Koleksi dan demo sebelumnya

**Mulai dengan mengekstrak ZIP.** Buka MAIN.html di browser modern yang mendukung WebGL 2 dan import map. File ini menyimpan semua yang dibutuhkan demo Jejak Senja. Internet dan server tidak diperlukan jika browser mengizinkan HTML lokal. Bila kebijakan perangkat memblokir file lokal, gunakan server berikut.

### Tambahan Teluk Bara

Buka **teluk-bara/Teluk-Bara.html** untuk memainkan kontrak kurir empat tahap dan mode bebas. Buka **teluk-bara/Koleksi-3D.html** untuk galeri putar dengan 22 model Sketchfab CC BY 4.0. Keduanya tersedia dalam bentuk satu HTML mandiri. Sumber serta tes ada di [teluk-bara/](teluk-bara/README.md). Jika file lokal diblokir, gunakan peladen di bawah dan pilih [game](http://127.0.0.1:3000/teluk-bara/) atau [galeri](http://127.0.0.1:3000/teluk-bara/gallery.html).

Asset Scout kini mencakup aset kota. Perintah `node scripts/asset-scout.mjs local "sketchfab" --limit 22` mencari semuanya secara lokal. Total kedua koleksi di katalog mencapai 17 model ber-rig dengan 777 entri klip, termasuk animasi yang dipakai ulang dan pose statis. Kredit wajib ada dalam [KREDIT.md](teluk-bara/assets/models/KREDIT.md).

### Pilih kebutuhan

| Tujuan | Langkah |
|---|---|
| Pasang pada agen yang mengenal SKILL.md | Salin folder arunika-3d ke direktori skill milik agen, misalnya ~/.agents/skills/arunika-3d. Muat ulang daftar skill. |
| AI dengan akses berkas | Ekstrak ZIP di ruang kerja lalu arahkan AI membaca SKILL.md. |
| Hanya chat teks | Salin SKILL.md dan references/teks.md lalu berikan bagian referensi yang relevan. Chat harus punya akses ke kode untuk menggunakannya. |
| Lihat kode GitHub asli | Buka ISI-KODE.md dan sources/. Tiap folder proyek berisi kode terpilih, revisi dan lisensi. |
| Mainkan | Klik Mulai. WASD/panah bergerak, Shift berlari, Spasi melompat, seret kamera, Esc untuk melewati sinema atau jeda. Sentuh tombol layar pada ponsel. |
| Lihat rig dan studio cahaya | Dari direktori ini jalankan perintah di bawah, kemudian buka halaman depan. |

```sh
python3 scripts/kit.py serve
# Atau dengan Node.js 20.18+ dari folder ini
node scripts/asset-scout.mjs serve --dir . --port 3000
```

- http://127.0.0.1:3000/ menampilkan galeri rig, properti, tekstur dan contoh kode lokal.
- http://127.0.0.1:3000/game/studio.html menampilkan properti PBR, pencahayaan HDR dan ekspor preset JSON.
- http://127.0.0.1:3000/game/index.html memuat game dari source yang bisa diedit. Tambahkan ?low untuk mengurangi beban.
- http://127.0.0.1:3000/MAIN.html menjalankan versi satu file. Tekan Ctrl+C untuk menghentikan server.

Pada Windows, ganti python3 dengan py -3 jika perlu. Python 3.9+ memakai pustaka standar. Node dan Python adalah dua jalur terpisah. Blender 4.3 diperlukan hanya untuk membuat rig dengan skrip Blender. Browser atau sistem yang tidak menyediakan WebGL 2 tetap bisa mengaudit model dan menjalankan tes logika.

### Isi sebenarnya

| Lokasi | Yang tersedia setelah diekstrak |
|---|---|
| sources/ | 64 proyek dengan 6.398 file kode dan shader. Dipilih per direktori, tanpa riwayat Git dan tanpa jaminan bisa dikompilasi sendiri. 63 sumber dari arsip GitHub dan pohon src Three.js dari rilis npm 0.180.0. |
| vendor/ | 57 modul ESM siap impor, model-viewer dan decoder Draco. Tersedia Three.js, Cannon, Rapier WASM, Yuka, BVH, IK, pathfinding dan efek visual. |
| game/ | Game kecil, sistem yang dapat dipakai ulang dan Studio Cahaya. |
| assets/ | 13 GLB rigged dengan total 766 klip terpasang. Beberapa karakter berbagi set gerak. 40 properti KayKit, 7 properti PBR Poly Haven, 8 set tekstur, 3 HDRI, ambience dan naskah dialog. |
| scripts/ | Pencarian online dan offline, pengemas GLB, audit, pengemas HTML, pembuat rig dan perintah TTS. |
| catalog/ | repos.json hanya memuat sumber di ZIP. discovery.json memuat 618 kandidat tambahan dari pencarian GitHub, terpisah dari kode lokal dan belum ditinjau satu per satu. |
| licenses/ | Pemberitahuan pustaka, sumber model dan lisensi. Baca KREDIT.md sebelum menggunakan hasil di proyek lain. |

### Contoh instruksi untuk AI

> Baca SKILL.md. Buat game eksplorasi satu level di salinan proyek. Gunakan aset lokal, karakter Rogue_Hooded, kamera orang ketiga dan perubahan dari kabut ke senja. Bikin misi menyalakan lampu minyak dengan satu komentar lucu yang hanya muncul sekali. Ekspor HTML offline, sertakan kredit dan tunjukkan hasil tes.

### Cek mandiri

```sh
python3 scripts/kit.py doctor
python3 scripts/kit.py check
python3 scripts/kit.py repos lighting --limit 5
node scripts/asset-scout.mjs selftest
node scripts/asset-scout.mjs local "karakter" --kind rig --limit 2
node --test tests/systems.mjs tests/runtime.mjs teluk-bara/tests/*.mjs
python3 -B tests/generator.py
```

Jalankan `python3 -B scripts/kit.py check` dari folder ini. SHA256SUMS memeriksa inti dan manifest tiap bidang. Masing-masing studio/<bagian>/SHA256SUMS menggunakan jalur relatif terhadap folder skill. Bagian opsional yang absen muncul di optionalPartsAbsent. Setelah mengedit file, perbedaan checksum di salinan kerja memang diharapkan. Simpan arsip asli. Jika platform memiliki batas ukuran unggahan atau jumlah berkas, ekstrak lewat workspace. Alternatifnya berikan SKILL.md, references/ dan file yang dibutuhkan saja. Skill ini tidak mengubah izin sandbox.


### Tes browser dan CI

Tes browser memerlukan Python dengan Playwright 1.62.0 dan Chromium. Instal dependensi uji dalam lingkungan terpisah. CHROMIUM dapat diarahkan ke executable Chromium lokal. Build menguji HTML akhir di Chromium memakai SwiftShader. Kegagalan runtime membatalkan penerbitan ekspor.

~~~sh
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium
python3 -B tests/browser.py
python3 -B tests/teluk.py
~~~

Pada checkout, audit/test_browser.py menguji plan, new dan build untuk seluruh preset serta menang, kalah, ulang, sentuh dan resize dengan Chromium SwiftShader. Skenario blank menguji menang, kalah, perubahan tombol, simpan, muat, konfirmasi ulang, sentuhan dan kehilangan WebGL. Tes simulasi Node memakai input serta penempatan terkontrol untuk memeriksa hasil akhir tiap preset. Tes Teluk Bara mencakup gerak mobil, jeda, pemuatan ulang, suara dan pemulihan WebGL. Browser perangkat lunak tidak mengukur performa GPU atau menggantikan uji perangkat fisik.

[Definisi GitHub Actions](ci/arunika.yml) dipasang di .github/workflows/arunika.yml pada root repo untuk menjalankan rangkaian ini. Tes arsip memerlukan checkout Git lengkap dengan Skill.zip dan 12 ZIP di paket/. Pengujian model bahasa bersifat opsional dan terpisah dari CI.

## Pencarian wajib dan audit

Katalog memuat 111 entri. Ikuti [urutan pencarian](references/aset.md), [suara gameplay](references/suara.md) dan [partikel](references/vfx.md). Build proyek baru memeriksa jurnal sumber. Agen tetap harus memeriksa hasil pencarian dan lisensi secara langsung.

Untuk pengembang alat, jalankan dari arunika-3d dengan Node 22+ dan npm. Pemakaian paket offline tidak membutuhkan instalasi ini.

```sh
npm ci --ignore-scripts
npm audit
npm run check:tools
npm test
python3 scripts/sync-motion.py
```

Gunakan npm run build:tools untuk membangun ulang Asset Scout dan Rapier. Audit npm hanya mencakup dependensi lockfile.
