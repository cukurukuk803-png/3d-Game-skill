# Temuan audit Arunika 3D

Lokasi awal merujuk 9d092a28. Path tanpa awalan audit/ relatif ke arunika-3d/ kecuali ZIP di akar. CSV yang disebut di setiap temuan melampirkan semua lokasi per kelompok. Angka parser menyatakan kandidat. Status DIPERBAIKI pada fixture berarti klasifikasi dan isolasi teruji, tanpa mengubah data negatif.

30 kelompok, 25 DIPERBAIKI, 5 TIDAK-BISA. 0 KRITIS · 12 TINGGI · 12 SEDANG · 6 RENDAH

### [A01] Ledakan tidak membuka VFX engine

**Tingkat:** TINGGI

**Posisi:** BACA-DULU.md:107 dan scripts/studio.py:73

**Bukti:** audit/baseline/router.csv:2,95,97–99 mengembalikan arsitektur

**Masalah:** Efek ledakan tidak menemukan panduan khusus.

**Penyebab:** Kosakata VFX terlalu sempit.

**Dampak:** Agen tidak mendapatkan implementasi partikel.

**Perbaikan:** Tambahkan sinonim Indonesia dan Inggris untuk Unity, Godot dan Niagara.

**Verifikasi:** audit/uji/router-akhir.csv pada baris yang sama dan tests/studio.py.

**Status:** DIPERBAIKI


### [A02] Simulasi restoran tidak mendapat panduan

**Tingkat:** SEDANG

**Posisi:** BACA-DULU.md:46 dan scripts/arunika.py:571

**Bukti:** audit/baseline/router.csv:3 kosong

**Masalah:** Permintaan masak kehilangan desain gameplay.

**Penyebab:** Preset belum mengenal genre dan plan tidak menampilkan panduan.

**Dampak:** Pemain mulai dari kerangka tanpa petunjuk.

**Perbaikan:** Peta menghubungkan loop dan manajemen restoran. Plan menampilkan skills dan menyatakan batas preset blank.

**Verifikasi:** audit/uji/router-akhir.csv:3, audit/uji/regresi.csv:4 dan akhir/generator.txt di folder audit.

**Status:** DIPERBAIKI


### [A03] Frasa percakapan dan salah ketik

**Tingkat:** SEDANG

**Posisi:** scripts/studio.py:78, BACA-DULU.md:44–169

**Bukti:** audit/baseline/router.csv:23–24,29,32,35,37,42,53,63,115,117,134 serta audit/uji/holdout.csv:4,8,11

**Masalah:** Sinonim dan transposisi huruf terlewat.

**Penyebab:** Pencocokan frasa literal.

**Dampak:** Mekanika tersisih oleh engine atau hasil kosong.

**Perbaikan:** Tambah padanan, perbaiki pertukaran huruf dan huruf rangkap hanya jika koreksi kata panjang tunggal.

**Verifikasi:** audit/ROUTER.md memisahkan tahap pengembangan, regresi dan pengukuran independen.

**Status:** DIPERBAIKI


### [A04] Metadata skill tidak lengkap

**Tingkat:** TINGGI

**Posisi:** audit/baseline/metadata.csv, semua baris berstatus tanpa frontmatter beserta path:baris

**Bukti:** 35 dari 1.170, termasuk fixture registry-pinned-command

**Masalah:** 34 panduan nyata tak punya identitas YAML.

**Penyebab:** Format host asal memakai judul Markdown.

**Dampak:** Penemuan oleh host lain tidak andal.

**Perbaikan:** Tambah metadata di 26 Genex dan 8 GameFactory. Biarkan fixture tetap asli dan keluarkan dari pencarian otomatis.

**Verifikasi:** audit/final/metadata.csv menyisakan satu fixture, pencarian ID tercatat di audit/uji/id.csv.

**Status:** DIPERBAIKI


### [A05] Nama skill bertabrakan

**Tingkat:** SEDANG

**Posisi:** scripts/studio.py:122 dan audit/baseline/nama-ganda.csv:2–128

**Bukti:** 57 kelompok dan 127 deklarasi awal, kini 58 kelompok dan 129 deklarasi di audit/final/nama-ganda.csv

**Masalah:** Nama tidak memilih satu salinan.

**Penyebab:** Host ganda dan fork menggunakan nama sama.

**Dampak:** Pengguna dapat membuka varian yang salah.

**Perbaikan:** Indeks menambahkan ID jalur yang persis, tanpa mengganti nama API hulu. Jangan daftarkan semua direktori sekaligus.

**Verifikasi:** audit/test_reach.py mencari 1.169 ID. Lihat audit/akhir/id.txt.

**Status:** DIPERBAIKI


### [A06] Rujukan Markdown tidak tersedia lokal

**Tingkat:** TINGGI

**Posisi:** audit/baseline/tautan.csv, audit/TAUTAN.csv dan audit/JALUR.csv (A06), seluruh path:baris

**Bukti:** 1.039 kandidat awal dengan parser ini. Setelah perluasan ada 1.875, berkurang menjadi 143.

**Masalah:** Tautan relatif mencakup target hilang dan contoh.

**Penyebab:** Pemindahan direktori host, dokumen per bahasa, hak distribusi, target tidak ada di pin.

**Dampak:** Offline bisa menemui jalan buntu.

**Perbaikan:** 879 tujuan dipetakan lokal, 853 diarahkan ke entri Git yang terkonfirmasi. Hindari menebak padanan. Dapatkan modul asal atau revisi yang menyediakannya untuk sisa rujukan nyata.

**Verifikasi:** audit/akhir/jalur.txt dan audit/final/tautan.csv. Pemeriksaan tidak mencakup semua anchor HTML atau akses jaringan saat pemakaian.

**Status:** TIDAK-BISA (53 rujukan modul tidak tersedia, 66 belum terpetakan, 2 khusus GitHub, 22 berupa template atau sintaks yang memerlukan konteks).


### [A07] Empat sumber tanpa distribusi publik

**Tingkat:** TINGGI

**Posisi:** catalog/studio-sources.json:165–176,196–208,219–230,299–311 dan KREDIT.md:71

**Bukti:** Empat baris 0% di audit/CAKUPAN.csv. LICENSE.md Claude Code baris 1 dan lisensi ketiga Tencent baris 3, lihat audit/SUMBER.md.

**Masalah:** Salinan terbatas tidak tersedia bagi pengguna checkout publik.

**Penyebab:** Ketentuan komersial atau teritorial.

**Dampak:** Rute tertentu memerlukan salinan berizin.

**Perbaikan:** Pertahankan direktori lokal terpisah dan instruksi per sumber. Distribusi memerlukan izin yang sesuai.

**Verifikasi:** git ls-files arunika-3d/studio-lokal menghasilkan nol, audit/FILE-HULU.csv memetakan semua entri.

**Status:** TIDAK-BISA (izin distribusi umum tidak terbukti).


### [A08] Dua skill Anthropic tanpa izin individual

**Tingkat:** SEDANG

**Posisi:** catalog/studio-sources.json:232–241

**Bukti:** upstreamSkills 20 dan importedSkills 18, template/SKILL.md:1 dan skills/doc-coauthoring/SKILL.md:1

**Masalah:** Dua direktori tidak memiliki LICENSE individual dalam pohon pin.

**Penyebab:** Cakupan izin yang dapat dibuktikan hanya 18.

**Dampak:** Dua ID hanya ditemukan saat tersedia lokal.

**Perbaikan:** Pisahkan dua salinan, catat hash dan minta pernyataan izin sebelum menyebarkan.

**Verifikasi:** audit/FILE-HULU.csv dengan alasan tanpa LICENSE per skill dan audit/LISENSI.csv.

**Status:** TIDAK-BISA (hak distribusi belum terbukti).


### [A09] Kode implementasi dan pengujian tidak dibawa

**Tingkat:** TINGGI

**Posisi:** catalog/studio-sources.json:84,147,272,290,394,430 dan seluruh tujuan awal di audit/FILE-HULU.csv

**Bukti:** PlayCanvas 2→2.854, EngineWire 2→5.826, TRELLIS 6→141, TRELLIS.2 4→175, Blender MCP 4→97 dan Godot MCP 4→11

**Masalah:** Salinan selektif menghilangkan adapter dan implementasi.

**Penyebab:** Penyaringan berfokus pada panduan.

**Dampak:** Rujukan kode dan uji perilaku kurang lengkap.

**Perbaikan:** Impor sumber, kode, konfigurasi, pengujian, contoh dan pemberitahuan pada seluruh pin yang diizinkan. Tidak mengaktifkan plugin.

**Verifikasi:** audit/test_inventory.py, audit/akhir/inventaris.txt:1–2 dan audit/CAKUPAN.csv. Ketersediaan kode tidak membuktikan runtime.

**Status:** DIPERBAIKI


### [A10] Aturan produksi membebani pembacaan prototipe

**Tingkat:** RENDAH

**Posisi:** SKILL.md:50–67

**Bukti:** Mode prototype sudah ada pada baris 51, langsung diikuti prosedur produksi panjang.

**Masalah:** Pengecualian offline mudah terlewat.

**Penyebab:** Dua mode berada di satu alur baca.

**Dampak:** Pencarian tidak perlu dapat menghambat prototipe.

**Perbaikan:** Pertahankan jalur primitif offline dan pindahkan detail kewajiban produksi.

**Verifikasi:** SKILL.md bagian Mode aset, references/aset.md:3,125–138 serta audit/akhir/generator.txt.

**Status:** DIPERBAIKI


### [A11] Detail kota menumpuk di instruksi utama

**Tingkat:** RENDAH

**Posisi:** SKILL.md:42–47,53–67

**Bukti:** Dua blok Teluk Bara dan tabel sumber berdampingan dengan alur inti.

**Masalah:** Petunjuk khusus muncul untuk semua genre.

**Penyebab:** Informasi tingkat proyek dan aset tercampur.

**Dampak:** Konteks bertambah untuk game nonkota.

**Perbaikan:** Pindahkan kedua blok ke references/aset.md dan perbaiki jalur relatif.

**Verifikasi:** Bandingkan kedua blok dengan git show 9d092a28:arunika-3d/SKILL.md dan periksa audit/final/tautan.csv.

**Status:** DIPERBAIKI


### [A12] Evaluasi terlalu sempit untuk klaim mutu keseluruhan

**Tingkat:** SEDANG

**Posisi:** eval/README.md:3–12

**Bukti:** Enam brief dan tujuh pilihan preset, batas sudah diakui.

**Masalah:** Pemilihan panduan serta perilaku permainan belum diukur oleh evaluasi lama.

**Penyebab:** Evaluasi difokuskan pada preset.

**Dampak:** Potensi generalisasi berlebihan.

**Perbaikan:** Simpan evaluasi lama dan tambahkan 210 kasus dengan pemisahan eksplisit serta uji software seluruh 12 preset.

**Verifikasi:** audit/ROUTER.md dan audit/akhir/browser-12.txt. Tidak ada klaim kualitas visual atau kinerja GPU.

**Status:** DIPERBAIKI


### [A13] Dua potongan arsip UAL2

**Tingkat:** TINGGI

**Posisi:** Universal Animation Library 2_Standard_.zip dan Universal Animation Library 2_Standard_.zip (1)

**Bukti:** audit/baseline/LEDGER.csv:7512–7527, negative seek value -425763. Bukti penyatuan 425.984 byte di audit/uji/animasi.txt:1.

**Masalah:** Kedua berkas bukan dua ZIP mandiri.

**Penyebab:** Awalan berada di berkas bersufiks (1).

**Dampak:** Ekstraksi semula gagal.

**Perbaikan:** Gabungkan awalan dan ekor secara biner, pertahankan satu nama berakhiran zip.

**Verifikasi:** CRC 13 berkas dari 19 entri termasuk direktori dan hash gabungan pada audit/uji/animasi.txt:1.

**Status:** DIPERBAIKI


### [A14] UAL1 terpotong di dalam FBX

**Tingkat:** TINGGI

**Posisi:** Universal Animation Library_Standard_.zip

**Bukti:** audit/uji/animasi.txt:6, offset 5268238 dan 9778358 byte terurai sebelum putus

**Masalah:** Direktori pusat ZIP hilang.

**Penyebab:** Salinan awal terpotong.

**Dampak:** Animasi root motion dan berkas berikut tidak tersedia.

**Perbaikan:** Rekonstruksi memakai anggota utuh dan salinan CC0 yang cocok dengan data yang masih ada. Pin sumber di KREDIT.md.

**Verifikasi:** audit/uji/animasi.txt dan audit/BINER.csv. CRC 9 anggota, impor editor BELUM-DIVERIFIKASI.

**Status:** DIPERBAIKI


### [A15] Build tools belum memiliki dependensi

**Tingkat:** SEDANG

**Posisi:** scripts/build-tools.mjs:1

**Bukti:** audit/baseline/tools.txt:6 ERR_MODULE_NOT_FOUND esbuild

**Masalah:** Pemeriksaan build gagal pada lingkungan awal.

**Penyebab:** node_modules belum dipasang.

**Dampak:** Tidak bisa memeriksa reproduksibilitas bundel.

**Perbaikan:** Pasang lockfile inti dengan npm ci --ignore-scripts --no-audit --no-fund.

**Verifikasi:** audit/baseline/tools-retry.txt, audit/akhir/tools.txt dan audit/baseline/npm-audit.json.

**Status:** DIPERBAIKI


### [A16] Server pratinjau dapat menyajikan data internal

**Tingkat:** TINGGI

**Posisi:** scripts/kit.py:89–91 dan scripts/scout-source/asset-scout.mjs:2351–2352

**Bukti:** Penjaga awal hanya memeriksa apakah target turunan root.

**Masalah:** Data terbatas dan konten host masuk cakupan direktori publik saat root dipilih.

**Penyebab:** Tidak ada pengecualian Studio, dotfile dan dependensi.

**Dampak:** Pengunjung yang dapat menghubungi server berpotensi membaca berkas tersebut.

**Perbaikan:** Tolak komponen privat sesudah resolusi jalur di kedua server dan bangun ulang bundel.

**Verifikasi:** audit/uji/serve.txt, delapan HEAD lokal, index 200 dan jalur internal 404.

**Status:** DIPERBAIKI


### [A17] Phaser 3 di devDependencies

**Tingkat:** SEDANG

**Posisi:** scripts/studio.py:90

**Bukti:** Versi hanya dibaca lewat dependencies, pengenalan engine menggunakan dua kelompok.

**Masalah:** Router bisa menyarankan spesialis Phaser 4 pada proyek v3.

**Penyebab:** Sumber versi tidak konsisten.

**Dampak:** Contoh API bisa tidak tersedia.

**Perbaikan:** Tambahkan fallback devDependencies.

**Verifikasi:** audit/test_reach.py dan audit/akhir/id.txt:2.

**Status:** DIPERBAIKI


### [A18] Manifest hilang tidak dianggap gagal

**Tingkat:** TINGGI

**Posisi:** scripts/kit.py:75–85

**Bukti:** if manifest.exists() melewati verifikasi saat berkas hilang.

**Masalah:** Integritas dapat dilaporkan baik tanpa dasar pemeriksaan.

**Penyebab:** Ketiadaan manifest tidak ditambahkan ke failures.

**Dampak:** Instalasi rusak tidak dibedakan dari bagian opsional yang sah.

**Perbaikan:** Wajibkan manifest inti dan verifikasi manifest turunan untuk setiap paket yang ada.

**Verifikasi:** audit/akhir/integritas.txt:1–3 serta audit/akhir/ekstrak.txt:1–18.

**Status:** DIPERBAIKI


### [A19] Catatan jumlah aset tertinggal

**Tingkat:** RENDAH

**Posisi:** PROJECT_MEMORY.md:12 dan 29

**Bukti:** 94 entri dibandingkan 111 pada katalog.

**Masalah:** Dua angka aktif berbeda.

**Penyebab:** Penambahan efek belum tercermin di bagian keputusan.

**Dampak:** Pemilihan koleksi memakai angka lama.

**Perbaikan:** Selaraskan menjadi 111 dan perbarui metadata byte 64 sumber setelah penyuntingan.

**Verifikasi:** audit/akhir/inventaris.txt dan audit/ASET.csv.

**Status:** DIPERBAIKI


### [A20] Jalur impor bergantung toolchain hulu

**Tingkat:** SEDANG

**Posisi:** audit/JALUR.csv seluruh baris A20 dan audit/final/impor.csv dengan koreksi audit/nul/impor.csv

**Bukti:** 1.838 kandidat sesudah impor, menjadi 1.836 setelah A26. 1.107 memiliki sumber .fx dan 53 digunakan setelah pembuatan proyek.

**Masalah:** Sebagian impor tidak dapat diputuskan dari ekstensi berkas saja.

**Penyebab:** Build, alias host, pemisahan lisensi, target dinamis atau dependensi yang tidak ada.

**Dampak:** Kode referensi belum dapat diasumsikan dapat dieksekusi.

**Perbaikan:** Klasifikasikan seluruh jalur. Gunakan struktur asli di lingkungan berizin dan buat keluaran build sesuai toolchain untuk validasi lebih lanjut.

**Verifikasi:** audit/akhir/jalur.txt, audit/akhir/generator.txt serta audit/akhir/ulang.txt.

**Status:** TIDAK-BISA (integrasi hulu tidak dijalankan, termasuk kandidat yang belum dapat dipetakan).


### [A21] JSX diberi diagnostik sebagai JavaScript biasa

**Tingkat:** RENDAH

**Posisi:** audit/ulang/kode.csv:2–8, seluruh jalur website Unity MCP

**Bukti:** Tujuh Unexpected token < pada komponen React.

**Masalah:** Parser salah mengenali format.

**Penyebab:** Berkas JSX memakai ekstensi .js.

**Dampak:** Positif palsu pada komponen situs.

**Perbaikan:** Gunakan parser TypeScript mode JSX hanya untuk subtree terkait.

**Verifikasi:** audit/final/kode.csv hanya header dan audit/akhir/ulang.txt.

**Status:** DIPERBAIKI


### [A22] GLB negatif untuk tes pratinjau

**Tingkat:** RENDAH

**Posisi:** studio-lokal/genex/tests/fixtures/asset-previews/broken.glb dan studio/01-produksi/genex/tests/fixtures/asset-previews/README.md:10

**Bukti:** broken.glb deliberately contains invalid text. Pemeriksaan header menghasilkan AssertionError.

**Masalah:** GLB tidak bisa dibuka sebagai model.

**Penyebab:** Fixture sengaja tidak valid.

**Dampak:** Tidak boleh dipilih sebagai aset.

**Perbaikan:** Pertahankan data uji apa adanya, tandai BERMASALAH di ledger dan keluarkan dari ZIP.

**Verifikasi:** audit/BINER.csv, audit/LEDGER.csv dan audit/akhir/archive.txt.

**Status:** DIPERBAIKI


### [A23] Literal menyerupai kredensial pada materi hulu

**Tingkat:** TINGGI

**Posisi:** audit/REDAKSI.csv:2–73 berisi seluruh path dan nomor baris tanpa nilai

**Bukti:** 72 kecocokan termasuk fixture dan telemetri. Tidak ada pembuktian kunci aktif.

**Masalah:** Pengimpor mentah dapat membawa nilai yang tidak diperlukan.

**Penyebab:** Konfigurasi dan uji hulu menyimpan literal.

**Dampak:** Risiko nilai disalin ke checkout dan ZIP.

**Perbaikan:** Redaksi literal, kecualikan materi kunci khusus dan simpan alasan per berkas.

**Verifikasi:** audit/akhir/redaksi.txt melaporkan 0 kecocokan aturan. Pemindaian pola tidak membuktikan ketiadaan seluruh rahasia.

**Status:** DIPERBAIKI


### [A24] Risiko menjalankan instruksi host dan skrip impor

**Tingkat:** TINGGI

**Posisi:** audit/final/sinyal.csv dan audit/tambahan/sinyal.csv, seluruh lokasi berindikator instruksi, host, eksekusi, jaringan atau hapus

**Bukti:** studio/01-produksi/genex/AGENTS.upstream.md:33 memuat Bypass permissions. audit/tambahan/sinyal.csv:5 mendeteksi rm -rf.

**Masalah:** Perintah pada data pihak ketiga bukan kebijakan proyek.

**Penyebab:** Dokumen dan perkakas mengasumsikan host asal.

**Dampak:** Aktivasi otomatis berpotensi menghapus berkas atau mengirim data.

**Perbaikan:** Pertahankan direktori host pasif dan gunakan pembacaan per tugas. Batasi server dan pisahkan kredensial.

**Verifikasi:** BACA-DULU.md:8, AGENTS.md:3–7, audit/uji/serve.txt. Sinyal regex hanya lokasi pemeriksaan, bukan bukti perilaku berbahaya.

**Status:** DIPERBAIKI


### [A25] Kesiapan rantai dependensi hulu belum dibuktikan

**Tingkat:** SEDANG

**Posisi:** audit/DEPENDENSI.csv:2–1379 dan audit/VERSI.csv:2–2596

**Bukti:** 1.378 manifes atau konfigurasi, 2.595 deklarasi versi yang dapat diekstrak. npm audit inti melaporkan nol kerentanan.

**Masalah:** Audit satu lockfile tidak mencakup semua ekosistem.

**Penyebab:** Sebagian toolchain memerlukan editor, layanan atau model.

**Dampak:** Kompatibilitas platform dan kerentanan paket transitif lain belum diketahui.

**Perbaikan:** Pisahkan audit per manifest. Periksa advisori versi terpasang pada lingkungan berizin sebelum aktivasi.

**Verifikasi:** audit/baseline/npm-audit.json dan audit/SUMBER.md.

**Status:** TIDAK-BISA (tidak ada validasi penuh semua lockfile hulu, host Windows, Termux, editor dan model).


### [A26] Berkas TypeScript dibaca sebagai biner

**Tingkat:** SEDANG

**Posisi:** studio/11-narasi/hyperframes/packages/cli/src/telemetry/lintStreaks.ts:116, lintRun.ts:6 dan lintStreaks.test.ts:17 dalam direktori yang sama

**Bukti:** audit/akhir/pra-nul.txt:8–9, satu berkas NUL di luar parser.

**Masalah:** Dua referensi telemetry kehilangan modul yang sebenarnya tersedia.

**Penyebab:** Satu byte NUL dalam template literal membuat pemisah biner salah mendeteksi jenis berkas.

**Dampak:** Berkas tak terdistribusi dan cakupan pengujian kurang satu.

**Perbaikan:** Tulis pemisah yang ekuivalen dengan escape JavaScript, catat perubahan, hitung ulang manifest dan bangun ulang ZIP.

**Verifikasi:** audit/akhir/nul.txt membuktikan kecocokan blob setelah membalik perubahan. audit/nul/sintaks.csv dan audit/akhir/ulang.txt membuktikan ketiga berkas diuji.

**Status:** DIPERBAIKI


### [A27] Ekstensi font Babylon berbeda dari header

**Tingkat:** RENDAH

**Posisi:** studio-lokal/babylon/packages/tools/sandbox/Assets/font.woff

**Bukti:** Perintah file melaporkan Web Open Font Format (Version 2), CFF, length 63292. Empat byte pertama 77 4f 46 32.

**Masalah:** Pengecekan awal hanya menerima WOFF 1 untuk nama ini.

**Penyebab:** Data memakai format WOFF2 dan nama .woff.

**Dampak:** Pemeriksaan berbasis ekstensi memberi positif palsu dan loader spesifik bisa memilih dekoder yang keliru.

**Perbaikan:** Deteksi kedua header dan validasi panjang berdasarkan data aktual. Pertahankan nama asli pada salinan lokal terbatas, gunakan tipe WOFF2 saat meninjau.

**Verifikasi:** audit/BINER.csv mencatat header WOFF2 (ekstensi berbeda), retensi lokal dan SHA-256. Render font BELUM-DIVERIFIKASI.

**Status:** DIPERBAIKI


### [A28] Duplikat setelah normalisasi pada pengukuran terpisah

**Tingkat:** SEDANG

**Posisi:** audit/prompts.tsv:13 dan audit/buta.tsv:27

**Bukti:** react three fiber dan React Three Fiber menjadi kata yang sama setelah casefold.

**Masalah:** Satu dari tiga puluh prompt pernah muncul di pengembangan.

**Penyebab:** Pemisahan awal membandingkan teks yang tampak berbeda.

**Dampak:** Skor mentah mencakup satu permintaan yang tidak independen.

**Perbaikan:** Saring dengan normalisasi router, pertahankan hasil mentah, bekukan satu kasus pengganti pada b0aa9be7 lalu nilai tanpa mengubah router.

**Verifikasi:** audit/test_router.py dengan --independent --strict. audit/ROUTER.md melampirkan hasil terpisah 30 kasus.

**Status:** DIPERBAIKI

### [A29] Generator menolak lisensi ringkas dari pencarian Sketchfab

**Tingkat:** TINGGI

**Posisi:** Pada `17a08cdc`, `scripts/sourcing.py:152–165` dan `tests/generator.py:124–128`.

**Bukti:** Permintaan akun dan pencarian menghasilkan HTTP 200. Ke-24 hasil pencarian pohon tidak memiliki `license.slug`. Salah satu lisensi berisi `uid` dan `label="CC Attribution"` saja. Detail model mengembalikan `slug="by"` dan tautan Creative Commons BY 4.0. Perintah `new` sebelumnya berhenti dengan `Sketchfab gagal untuk environment`.

**Masalah:** Pembuatan proyek dengan token aktif gagal meski model berlisensi tersedia. Kandidat pertama juga berupa satu scene berukuran 53.854.892 byte, di luar kemampuan pemuat GLB.

**Penyebab:** Respons simulasi memakai bentuk lisensi dari endpoint detail. Kode lama membaca slug langsung dari hasil pencarian dan tidak memeriksa metadata arsip GLB sebelum mengunduh.

**Dampak:** Pengguna tidak bisa membuat proyek produksi dengan akses Sketchfab.

**Perbaikan:** `scripts/sourcing.py:150–226` menyaring kandidat statis dan memeriksa ID, izin unduhan, slug dan versi lisensi pada detail model. Header token hanya untuk API. Kegagalan unduh tetap menghentikan generator.

**Verifikasi:** `tests/generator.py:121–217`, termasuk penolakan enam detail tidak sah. Uji langsung Penjaga Pijar mengunduh dua GLB CC BY 4.0. Hash keduanya cocok dengan berkas di dalam HTML. Lihat bagian 16 di PROGRES.md.

**Status:** DIPERBAIKI

### [A30] Model Sketchfab bertumpuk dengan titik penting level

**Tingkat:** SEDANG

**Posisi:** Pada `17a08cdc`, `pipelines/terrain/index.mjs:60–65`, `templates/horror/preset.json:8–26`, `templates/rpg/preset.json:8–38` dan `templates/puzzle/preset.json:8–24`.

**Bukti:** Di antara 24 posisi dari 12 preset, lima posisi lebih dekat dari jarak bebas medan 3,6 m. Batu horror tepat di musuh (5, 2). RPG memiliki pohon 1 m dari lentera dan batu 3,16 m dari musuh. Pohon serta batu puzzle berjarak 2,24 m dari tujuan masing-masing.

**Masalah:** Penempatan relatif pemain dapat memotong jalur akses atau menyembunyikan target.

**Penyebab:** Model unduhan selalu memakai koordinat X awal ±5 dan Z awal −4 tanpa pemeriksaan titik penting seperti pada objek medan lainnya.

**Dampak:** Musuh bisa muncul di dalam collider dan petunjuk tujuan terhalang.

**Perbaikan:** Gunakan pemeriksaan jarak yang sama, cari lokasi aman dalam batas level dan cadangkan lokasi dari objek medan tambahan.

**Verifikasi:** `node --test --test-name-pattern="Sketchfab props" tests/systems.mjs` dari arunika-3d. Tes `tests/systems.mjs:22–42` gagal di preset horror sebelum perbaikan. Seluruh 24 posisi memenuhi jarak bebas dan menghentikan gerak melintasi penghalang setelah perbaikan.

**Status:** DIPERBAIKI


