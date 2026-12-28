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

## Menyesuaikan skrip kiriman

scripts/scout-source/asset-scout.original.mjs menyimpan berkas kiriman tanpa perubahan. asset-scout.mjs pada direktori yang sama adalah sumber versi adaptasi. Yang langsung dijalankan adalah scripts/asset-scout.mjs. Untuk membangun ulang di salinan, tempatkan sumber adaptasi di scripts/ dengan nama scout-entry.mjs, sediakan axios 1.23.0, cheerio 1.0.0 dan esbuild 0.25.10 dari lingkungan tepercaya, lalu jalankan dari root berikut.

```sh
esbuild scripts/scout-entry.mjs --bundle --platform=node --format=esm --target=node20 --legal-comments=inline --banner:js='import {createRequire as loadBuiltin} from "node:module";const require=loadBuiltin(import.meta.url);' --outfile=scripts/scout-baru.mjs
node scripts/scout-baru.mjs selftest
```

Pastikan folder catalog dan vendor tetap sejajar dengan scripts. Untuk aplikasi sendiri impor localSearch dari bundle, misalnya `await localSearch("rubah",{kind:"rig"})`. Fitur online tetap perlu jaringan. Python di paket ini mencakup katalog lokal dan inspeksi GLB, bukan salinan penuh penyedia online.
