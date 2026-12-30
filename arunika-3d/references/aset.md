# Cari aset sebelum membuat pengganti

**Prototipe offline.** Gunakan `new ... --mode prototype` untuk properti sementara tanpa pencarian. Primitif tidak boleh menggantikan humanoid maupun kontrol Kenney. Daftarkan tiap primitif di data/assets.json dengan ID unik dan nilai seperti `{"placeholder": true, "kind": "model"}` tanpa path. Build mengikuti mode proyek dan menulis dist/web-prototype. Aset berkas tetap memerlukan hash, izin dan kredit. Simpan jurnal bawaan agar mudah beralih. Ganti semua placeholder, lengkapi jurnal lalu jalankan `build ../proyek --mode production` untuk distribusi. Aturan pencarian berlaku untuk produksi.

Dalam produksi, pencarian wajib untuk setiap kebutuhan baru. Pilih satu ID per fungsi, misalnya `harbor_door`. Catat tujuan, sudut pandang, ukuran dunia, batas transfer, apakah pengguna perlu file sumber dan izin distribusi ulang mentah. Cari kandidat pada sumber pertama, lalu lanjutkan urut jika akses atau kecocokan gagal. Tidak perlu menolak sumber lain setelah menemukan pilihan yang memenuhi syarat.

| Kategori CLI | Urutan nilai provider untuk jurnal |
|---|---|
| model | sketchfab → polyhaven → kenney → quaternius → khronos |
| sfx | freesound → mixkit → opengameart → kenney |
| vfx | kenney → mixkit → opengameart → three-texture |
| reference | pinterest → openverse → wikimedia |

Khronos dipakai untuk memeriksa format. Jika tujuannya karakter produksi dan sampel tidak sesuai, jelaskan ketidakcocokan itu. three-texture berarti mencoba tekstur yang sah pada THREE.Points atau THREE.Sprite. Metadata Freesound dan OpenGameArt diperiksa manual di situs resminya. Adapter Mixkit di Asset Scout hanya melayani efek suara. Periksa VFX di situs penyedia bila ada dan jangan mengarang nama adapter. Rujuk [SFX](suara.md) dan [VFX](vfx.md).

## Sketchfab di generator

Simpan `SKETCHFAB_API_TOKEN` sebagai rahasia HTTP dengan tujuan tunggal `api.sketchfab.com`. Jangan masukkan nilainya ke chat, argumen, kode, log atau jurnal. Izinkan akses HTTPS ke host unduhan yang diberikan API secara terpisah. Unduhan GLB memakai URL sementara tanpa header autentikasi. Generator menolak pengalihan dan tidak menyimpan URL sementara.

Dengan token, `new` mengaktifkan produksi dan mencari satu pohon dan satu batu. Pencarian bisa mengembalikan lisensi singkat. Generator memeriksa ID, status unduh, animasi dan versi lisensi Creative Commons di detail model sebelum meminta URL unduhan. Pemuat menerima GLB statis hingga 32 MiB per model. Kegagalan pengambilan menghentikan proyek. Model yang dipilih bergantung pada katalog saat itu.

Periksa `data/asset-search.json`, `data/assets.json` dan `dist/web/CREDITS.txt`. Untuk RPG kamera orang ketiga yang telah dibangun, jalankan `python3 -B tests/browser.py --adventure ../proyek ../bukti`. Tes mencatat SHA-256 model di HTML, jumlah mesh, panggilan gambar dari kamera, klip dan UI di `../bukti/runtime.json`. Uji rutin `tests/generator.py` dan `tests/browser.py` mengisolasi token agar pembuatan proyek uji tidak menghabiskan kuota.

## Jurnal yang bisa diaudit

Perintah di bawah dimulai dari direktori skill. Perintah start, reject dan select mencatat pekerjaan. Pencarian sendiri dilakukan dengan perintah search atau pemeriksaan situs. Contoh memakai prop dari arsip lokal milik toolkit.

~~~sh
python3 scripts/sourcing.py ../proyek start kelapa model "coconut palm tree"
node scripts/asset-scout.mjs search "coconut palm" --sources sketchfab --kind model --limit 5
node scripts/asset-scout.mjs local "kelapa" --kind prop
python3 scripts/kit.py inspect teluk-bara/assets/models/kelapa.glb
~~~

Jika kandidat cocok, verifikasi kredit sesuai katalog, lalu jalankan select dengan ID yang sama seperti aset. Untuk referensi saja gunakan select dengan --source tanpa memasukkan gambar ke manifest aset. Saat meninjau hasil, tolak izin yang tidak mengizinkan tujuan akhir. Misalnya lisensi yang boleh dipakai di dalam game belum tentu mengizinkan pembagian file sumber dalam skill.

~~~sh
python3 scripts/sourcing.py ../proyek select kelapa sketchfab --creator sujirour --license "CC BY 4.0" --source https://sketchfab.com/3d-models/d141941578044b0f861ca83b36d4c411 --changes "Skala pada node scene"
python3 scripts/sourcing.py ../proyek audit
~~~

Saat mengimpor model melalui assets.py import, sertakan --title untuk judul karya. Untuk model Teluk Bara berlisensi CC BY, pengimpor dapat mencari judul dari URL katalog lokal. Buka menu kredit untuk memeriksa hasil ekspor.

Jika sumber tidak cocok, catat alasan yang benar-benar diamati. Contoh berikut hanya berlaku jika ukurannya memang melebihi batas. ID tebing mewakili permintaan baru yang sudah dimulai.

~~~sh
python3 scripts/sourcing.py ../proyek reject tebing sketchfab "GLB 42 MiB melampaui batas 32 MiB"
node scripts/asset-scout.mjs search "coastal cliff" --sources polyhaven --kind model --limit 5
node scripts/asset-scout.mjs search "cliff" --sources kenney --kind model --limit 5
node scripts/asset-scout.mjs search "cliff" --sources quaternius --kind model --limit 5
node scripts/asset-scout.mjs search "cliff" --sources khronos --kind model --limit 5
~~~

Catat satu reject per sumber yang gagal sebelum maju. Bila semua tahap telah diperiksa, fallback boleh dicatat untuk model, VFX atau SFX. Ganti nama pembuat, lisensi dan jalur dengan data aktual. Jangan memilih lisensi atas karya orang lain.

~~~sh
python3 scripts/sourcing.py ../proyek fallback tebing "Tidak ada kontur yang cukup ringan untuk batas memori perangkat" --source src/tebing.mjs --creator "Tim game" --license MIT --changes "Mesh dari kontur level"
~~~

Build memeriksa jurnal proyek baru, urutan upaya, sumber fallback yang benar-benar ada, pilihan yang belum selesai, kesesuaian kredit dan larangan referensi final. Untuk membatalkan kebutuhan gunakan omit dengan alasan. Jurnal menyimpan tanggal, kueri dan keputusan, tanpa token atau URL unduh sementara. Reporter tidak memverifikasi kebenaran klaim operator dan tidak dapat mendeteksi kode prosedural yang sengaja tidak didaftarkan. Peninjau harus mencocokkan perubahan kode dengan jurnal. Proyek lama tanpa jurnal tetap bisa dibangun. Gunakan start untuk memulai jurnal saat menambah konten.

# Koleksi GLB Sketchfab lokal

Di root skill, jalankan `node scripts/asset-scout.mjs local "sketchfab" --limit 22` atau `python3 scripts/kit.py assets sketchfab --kind rig`. Berkas lengkap ada di teluk-bara/assets/models. Periksa nama kreator, lisensi dan perubahan di [KREDIT.md](../teluk-bara/assets/models/KREDIT.md). Pertahankan kredit CC BY 4.0 sewaktu menyalin ke game lain.

# Asset Scout dan sandbox

## Mulai lokal

Pilih aset dengan ukuran dan lisensi yang cocok. Cari bentuk sebelum warna. Untuk karakter periksa tulang dan klip aksi secara langsung. Untuk benda periksa titik tumpu, skala, jumlah material dan apakah tekstur ada. Untuk suasana, cari HDRI yang cocok dengan arah matahari dan permukaan tanah.

```sh
node scripts/asset-scout.mjs local "karakter" --kind rig --limit 3
node scripts/asset-scout.mjs search "idle" --offline --kind rig --license CC0
node scripts/asset-scout.mjs local "realistis" --kind prop
node scripts/asset-scout.mjs local "rock" --kind pbr
python3 scripts/kit.py assets --kind rig
python3 scripts/kit.py assets lamp
python3 scripts/kit.py inspect assets/rigs/Knight.glb
python3 scripts/kit.py modules loader
python3 scripts/kit.py repos fisika
```

Hasil lokal memakai path relatif untuk portabilitas. Perintah Node juga memberi absolutePath. Bawa dependencies untuk .gltf. Konversi benda kecil ke GLB dengan `python3 scripts/gltf_pack.py assets/props/staff.gltf tongkat.glb`. Pengemas ini mendukung satu buffer eksternal dengan gambar PNG, JPG atau WebP lokal, tanpa proses optimasi. Periksa hasil dengan inspect.

## Pencarian online

Versi Node menyertakan Axios dan Cheerio di dalam bundle ESM. Gunakan Node 20.18+ atau 22/24. CLI menetapkan batas awal untuk search dan download biasa sebesar 25 hasil, 3 halaman maksimum ketika mengikuti pagination, 15 detik timeout dan 64 MiB transfer per aset. Perintah tambahan tertentu dari skrip asli memiliki perilaku terpisah. Gunakan perintah eksplisit berikut.

```sh
node scripts/asset-scout.mjs platforms
node scripts/asset-scout.mjs search Fox --sources khronos --limit 3
node scripts/asset-scout.mjs search "stone" --sources polyhaven --kind model --limit 6
node scripts/asset-scout.mjs sketchfab rigged --params '{"count":5}'
node scripts/asset-scout.mjs info khronos:Fox
node scripts/asset-scout.mjs files polyhaven:vintage_oil_lamp
node scripts/asset-scout.mjs download khronos:Fox --format glb --out ./inbox --max-bytes 4000000
node scripts/asset-scout.mjs verify ./inbox/khronos/Fox--glTF-Binary
node scripts/asset-scout.mjs download polyhaven:vintage_oil_lamp --format gltf --resolution 1k --out ./inbox --max-bytes 10000000
```

- Poly Haven dan ambientCG untuk material atau lingkungan. Khronos untuk uji format. Kenney, Quaternius dan Sketchfab untuk model. NASA untuk referensi spesifik. Untuk media periksa supported kinds melalui platforms. Openverse, Wikimedia, Pinterest, Iconify dan Mixkit punya hak dan batas berbeda. Gambar referensi bukan otomatis aset berlisensi.
- Nikmati pencarian tanpa kunci saat API mendukungnya. Penyedia dapat meminta autentikasi, berubah, atau menolak akses. Jangan lewati izin penyedia. Jangan masukkan token pribadi ke dalam game, ZIP, output atau log.
- Saat offline pilih local atau --offline. Kesalahan DNS, 403, 429, CAPTCHA, timeout atau hasil kosong tidak membuktikan bahwa aset tidak ada. Jangan mencoba memintas pembatasan. Kembali ke koleksi lokal. Jika nama item tersedia tetapi lisensinya null, cocokkan halaman sumber dan bukti hukum sebelum publikasi.
- Untuk aset luar, pisahkan folder inbox dari proyek. Tolak path absolut, traversal, tautan simbolik keluar, buffer eksternal tak dikenal dan arsip yang mengembang berlebihan. Periksa hash, ukuran dan tipe berkas. Jangan eksekusi kode dari deskripsi. Simpan nama kreator, URL, tanggal, lisensi, modifikasi dan kredit yang diperlukan.
- Gunakan `python3 scripts/kit.py discover navmesh` hanya untuk daftar proyek tambahan. Hasil pencarian ini metadata, bukan kode lokal. Jangan percaya bintang sebagai indikator izin pakai atau keamanan.

## Membangun ulang Asset Scout dan Rapier

Sumber kiriman tetap ada di scripts/scout-source/asset-scout.original.mjs. Adaptasi yang dibangun ada di scripts/scout-source/asset-scout.mjs. Gunakan [package.json](../package.json), [lockfile](../package-lock.json) dan [skrip build](../scripts/build-tools.mjs) dari direktori skill. Menjalankan CLI bundel secara offline tidak membutuhkan npm install. Proses rebuild membutuhkan npm serta cache lengkap atau internet.

~~~sh
npm ci --ignore-scripts
npm audit
npm run check:tools
npm run build:tools
node scripts/asset-scout.mjs selftest
npm test
~~~

check:tools membandingkan SHA-256 keluaran di memori dengan berkas terkirim. build:tools menulis ulang dua bundle. Versi langsung dan integritas dicocokkan dengan catalog/dependencies.json. Perubahan versi perlu disertai pembaruan lock, pemberitahuan lisensi dan tes pencarian HTML. Override css-what, domutils dan parse5 mengunci revisi perbaikan. Adapter build meneruskan predikat dari domhandler yang masih dipakai css-select. Uji satu pencarian HTML di lingkungan online setelah menggantinya.

Rapier compat 0.18.2 mengekspor init() tanpa argumen. build-tools mengubah panggilan internal ke wasm-bindgen supaya byte WASM dikirim dalam objek module_or_path. Ia berhenti jika pola sumber berubah. Tinjau API rilis baru sebelum memperbarui patch. Peringatan tetap terlihat pada runtime.

Manifest npm mencakup tool yang dibangun ulang di sini. Rujuk catalog/modules.json, catalog/dependencies.json, licenses/ dan metadata tiap folder sources/ untuk komponen lain. npm audit hanya memeriksa graph dependensi pada lockfile ini.

## Teluk Bara dan aset kota

Untuk game kota, berkendara atau aksi orang ketiga, buka [petunjuk Teluk Bara](../teluk-bara/README.md). Jalankan teluk-bara/Teluk-Bara.html atau buka teluk-bara/index.html lewat server lokal. Gunakan src/sim.mjs untuk kontrol kendaraan, misi, pengejaran dan uji logika. Di dalam teluk-bara/src/models.mjs ada contoh kloning rig, aksesori, animasi dan pemakaian GLB.

Gunakan teluk-bara/Koleksi-3D.html untuk meninjau 22 aset Sketchfab lokal dan empat rig manusia. Cari dengan `node scripts/asset-scout.mjs local "sketchfab" --kind rig` atau `python3 scripts/kit.py assets sketchfab mobil`. File ada di teluk-bara/assets/models/. Sertakan [kredit model](../teluk-bara/assets/models/KREDIT.md) dan catat perubahan saat mengekspor. Paket dapat dipakai tanpa token.

### Wajib cari dulu sebelum membuat aset produksi baru

Untuk setiap kebutuhan baru, sebutkan kategori, fungsi, gaya, ukuran, format, izin redistribusi dan ID. Gunakan Asset Scout atau kit.py untuk memeriksa koleksi lokal dan ikuti urutan sumber di bawah. Jika perangkat offline, cari salinan berlisensi yang tersedia untuk sumber itu. Catat keterbatasan akses dengan jujur. Jangan mengaku sudah mencari secara daring jika pencarian belum berjalan. Aset pengguna dan materi proyek yang sudah ada dapat dipakai kembali sesuai haknya. Aturan ini berlaku sebelum membuat pengganti baru.

| Kategori | Urutan pemeriksaan wajib | Jalan terakhir |
|---|---|---|
| Model 3D, prop, karakter | 1. `node scripts/asset-scout.mjs search "nama" --sources sketchfab --kind model` 2. Poly Haven 3. Kenney lalu Quaternius 4. Khronos untuk uji format | Geometri prosedural atau primitif hanya setelah semua tahap gagal. Wajib simpan alasan kegagalan tiap tahap dan alasan akhir dalam manifest proyek. |
| VFX, api, asap, ledakan, partikel sihir | 1. Paket siap pakai dari Kenney, Mixkit, OpenGameArt 2. THREE.Points atau THREE.Sprite dengan tekstur yang diperoleh dari sumber tersebut | Shader atau partikel kustom sepenuhnya hanya jika kedua jalur gagal. |
| SFX gameplay non-dialog, langkah, pukulan, antarmuka, pintu, ambience | 1. Freesound.org 2. Mixkit 3. OpenGameArt lalu Kenney Audio | Noise sintetis Web Audio hanya setelah pencarian gagal dan tercatat. |
| Referensi visual dan mood board | Pinterest, Openverse, Wikimedia | Hanya untuk riset. Jangan masukkan gambar referensi ke tekstur, aset final, game atau ZIP distribusi. |

- Ikuti [prosedur pencarian dan pencatatan](aset.md), [SFX](suara.md) dan [VFX](vfx.md). Mulai dengan `python3 scripts/sourcing.py ../proyek start ID model "kata pencarian"`. Untuk kategori lain ganti model dengan sfx, vfx atau reference. Ikuti sumber next sampai menemukan kandidat yang sah atau urutan habis.
- Pencarian metadata belum memberi hak distribusi. Catat penolakan dengan reject untuk setiap sumber. select harus menyertakan pencipta, URL kanonis, lisensi dan perubahan aset produksi. fallback membutuhkan semua penolakan, alasan akhir, pencipta, jalur implementasi, lisensi dan perubahan. Gunakan omit bila kebutuhan dibatalkan. Jangan mengarang alasan atau hasil. Tanpa alat, berikan rencana pencarian kepada pengguna dan tandai pencarian belum dilakukan.
- Simpan jurnal di data/asset-search.json dan berkas final di data/assets.json. Jalankan audit sebelum build. Untuk proyek engine lain gunakan skema jurnal yang sama di manifest proyek. Jangan menjadikan bentuk sementara, shader atau noise yang sudah ada di demo sebagai alasan melewati pencarian aset baru.
