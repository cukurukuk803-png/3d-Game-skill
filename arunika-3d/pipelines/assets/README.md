# Jalur aset lokal

Untuk primitif sementara, gunakan [mode prototype](../../references/aset.md). Aturan berikut berlaku untuk produksi.

Cari kandidat dengan `node scripts/asset-scout.mjs local "sketchfab" --limit 22`. Buka metadata di catalog/assets.json dan teluk-bara/assets/models/KREDIT.md. Pertahankan sumber dan master asli. Gunakan ID huruf kecil berawalan huruf dengan format objek_varian_target, misalnya kelapa_pantai_mobile.

### Contoh perintah dari root skill

```sh
python3 scripts/sourcing.py ../proyek start kelapa_pantai_mobile model "palm tree"
node scripts/asset-scout.mjs search "palm tree" --sources sketchfab
# Setelah memverifikasi kandidat lokal dan lisensi di halaman kreator
python3 scripts/sourcing.py ../proyek select kelapa_pantai_mobile sketchfab --creator sujirour --source https://sketchfab.com/3d-models/d141941578044b0f861ca83b36d4c411 --license "CC BY 4.0" --changes "Dekimasi 0.65, batas tekstur 512"
python3 scripts/assets.py inspect teluk-bara/assets/models/kelapa.glb
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python pipelines/assets/optimize.py -- teluk-bara/assets/models/kelapa.glb ../kelapa_pantai_mobile.glb --ratio .65 --size 512
python3 scripts/assets.py import ../proyek ../kelapa_pantai_mobile.glb --id kelapa_pantai_mobile --creator sujirour --source https://sketchfab.com/3d-models/d141941578044b0f861ca83b36d4c411 --license "CC BY 4.0" --changes "Dekimasi 0.65, batas tekstur 512" --scene island
python3 scripts/assets.py audit ../proyek
```

Blender 4.3 bersifat opsional. Tanpa Blender, impor GLB master dan ganti deskripsi perubahan sesuai fakta. Pengoptimal menolak rig, morph dan animasi. Dekimasi dapat merusak detail UV. Gunakan rig master untuk animasi. Rasio poligon tidak sama dengan rasio ukuran berkas.

### Memasang di renderer

Panggil dari src/rendering.mjs setelah membuat scene. Tentukan tinggi dalam meter dan rotasi dalam radian. GLB yang diimpor baru tercatat dalam manifest sampai kode scene memakainya.

```js
import {variant} from '../pipelines/assets/index.mjs'
const data = await loader.loadAsync(window.ASSETS?.kelapa_pantai_mobile || 'assets/imported/kelapa_pantai_mobile.glb')
const palm = variant(data.scene, {height: 5.2, yaw: Math.PI * .25})
palm.position.set(4, g.height(4, -5), -5)
scene.add(palm)
```

Gunakan `atlas({pasir:imgA,rumput:imgB},2048)` untuk sumber albedo yang sudah didekode. Terapkan `remapUV(mesh.geometry, atlasData.uv.get('pasir'))` dan pasang atlasData.texture pada material bersama. Hanya UV dalam rentang 0–1. Untuk pengulangan tekstur, material transparan dan data linear, pisahkan atlas. Penggabungan draw call memerlukan batching atau instancing setelah mengganti material.

### Batas kepercayaan

- Impor aset baru dilakukan dari berkas lokal, tanpa permintaan HTTP dari pengemas. URL adalah kredit. Tolak URL bertanda tangan, token dan rahasia. Buka metadata dari penyedia yang sah, tinjau lisensi dan hak pihak ketiga.
- Pemeriksa menerima GLB 2 satu BIN hingga 32 MiB dengan gambar internal. Ia memeriksa panjang blok, batas bufferView dan jumlah elemen. Pemeriksaan ini bukan sertifikat keamanan. Gunakan lingkungan terisolasi saat membuka model asing. Batas dimensi tekstur terdekode perlu ditetapkan sesuai perangkat.
- GLTF eksternal yang sudah ditinjau dapat dikemas dengan scripts/gltf_pack.py. Jangan langsung membuka berkas .blend asing atau mengeksekusi skrip dari arsip. Untuk format lain gunakan konversi GLB di editor tepercaya.
- Impor otomatis hanya menyediakan dua pilihan lisensi, CC0-1.0 dan CC BY 4.0. Metadata deklaratif tidak memeriksa kepemilikan. Lisensi tambahan harus ditinjau terpisah. Jangan menggabungkan karya tanpa izin yang memadai. Pertahankan atribusi pada distribusi.
