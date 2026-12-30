# Evaluasi pemilihan panduan

Ekspektasi ditulis sebelum uji. Perintah dari akar checkout memakai `python3 -B audit/test_router.py . /tmp/skor.csv audit/buta.tsv`. Ganti korpus atau akar checkout untuk perbandingan. Benar berarti label target muncul dalam tiga hasil pertama atau hasil kosong tepat untuk tanda minus. Posisi pertama juga menghitung penolakan yang tepat. Satuan adalah prompt, versi awal 9d092a28.

| Korpus | Prompt | Benar ≤3 | Salah | Kosong salah | Benar posisi 1 | Kosong tepat |
| --- | --- | --- | --- | --- | --- | --- |
| [Pengembangan awal](baseline/router.csv) | 150 | 132 | 10 | 8 | 132 | 4 |
| [Pengembangan pertama](uji/router.csv) | 150 | 150 | 0 | 0 | 150 | 4 |
| [Pengembangan akhir](uji/router-akhir.csv) | 150 | 150 | 0 | 0 | 150 | 4 |
| [Pemisahan pertama awal](baseline/holdout.csv) | 30 | 26 | 1 | 3 | 26 | 2 |
| [Pemisahan pertama 6a9a4973](uji/holdout.csv) | 30 | 27 | 0 | 3 | 27 | 2 |
| [Regresi sesudah perbaikan](uji/regresi.csv) | 30 | 30 | 0 | 0 | 29 | 2 |
| [Pemisahan akhir awal](baseline/buta.csv) | 30 | 29 | 0 | 1 | 29 | 3 |
| [Pemisahan akhir 748a3861](uji/buta.csv) | 30 | 30 | 0 | 0 | 30 | 3 |

- [150 kasus](prompts.tsv) dan [30 kasus pertama](holdout.tsv) dibekukan di b35d0d96. Pengukuran terpisah pertama gagal pada simulator kedai kopi, penyimpanan progres dan ejaan multi player. Hasil awal tetap tersimpan. Setelah dipakai sebagai regresi, 30 kasus itu bukan lagi ukuran independen.
- [30 kasus terakhir](buta.tsv) dibekukan di 19d84f6b. Router dibekukan di 748a3861 sebelum pengukuran. Tidak ada perubahan aturan berdasarkan hasil terakhir. Korpus ini disusun manual dan tidak mewakili distribusi penggunaan nyata.
- [ID lengkap](uji/id.csv) diuji satu per satu lewat pencarian. ID folder membedakan host dan salinan identik, nama asli tetap tersedia. Satu fixture hanya bisa dicari melalui ID. SKILL.md utama diakses dari BACA-DULU.md. Tes peta juga memeriksa setiap alias dan versi Phaser di dependensi pengembangan.
- Tes mengukur pilihan panduan. Kualitas artistik, performa GPU dan kualitas keseluruhan produk BELUM-DIVERIFIKASI. Hasil Chromium di [browser-12](akhir/browser-12.txt) memakai pengujian logika dalam browser serta interaksi antarmuka terpisah.

## Koreksi independensi dan hasil resmi

Kapitalisasi berbeda pada prompts.tsv:13 dan buta.tsv:27 menghasilkan kueri yang identik setelah normalisasi. Korpus mentah 210 entri memuat 209 permintaan unik. Pertahankan 29 kasus tanpa irisan. Satu ekspektasi baru dibekukan di b0aa9be7 untuk mengganti duplikat dalam penilaian independen. Tidak ada perubahan algoritma atau alias berdasarkan hasil uji akhir. Total ada 210 prompt unik termasuk pengganti.

Jalankan `python3 -B audit/test_router.py . /tmp/independen.csv audit/buta.tsv --independent --strict` dari akar checkout. Untuk versi awal, pakai akar checkout 9d092a28 sebagai argumen pertama serta hilangkan `--strict`. Filter menguji bahwa ketiga puluh teks setelah normalisasi unik dan berbeda dari semua data pengembangan dan regresi.

| Korpus terpisah setelah normalisasi | Tepat ≤3 | Salah | Kosong salah | Tepat posisi 1 |
|---|---:|---:|---:|---:|
| 9d092a28 | 29 | 0 | 1 | 29 |
| audit-total | 30 | 0 | 0 | 30 |

### Seluruh pengamatan terpisah

| Prompt | Target | Awal | Akhir |
|---|---|---|---|
| Unity3D menampilkan partikel salju | scenario-unity-vfx | scenario-unity-vfx | scenario-unity-vfx |
| Susun alur misi untuk penyihir | game-narrative-quest-structure | game-narrative-quest-structure | game-narrative-quest-structure |
| goyang kamera saat mendarat | camera-systems | camera-systems | camera-systems |
| gamepad kedua tidak aktif | input-systems | input-systems | input-systems |
| sfx button | audio | audio | audio |
| sinkronisasi save antar perangkat | save-systems | save-systems | save-systems |
| benerin animasi kaki Unity | unity-animation | unity-animation | unity-animation |
| build untuk kacamata pakai Unity | unity-build-pipeline | unity-build-pipeline | unity-build-pipeline |
| percakapan pemain dengan pedagang | dialogue-systems | dialogue-systems | dialogue-systems |
| netcode bola voli berdua | game-multiplayer-netcode-basics | game-multiplayer-netcode-basics | game-multiplayer-netcode-basics |
| gravitasi planet mini | physics-tuning | physics-tuning | physics-tuning |
| tower defense dilawan robot | tower-defense | tower-defense | tower-defense |
| mulai Phaser 3 untuk balita | phaser-core | phaser-core | phaser-core |
| bara api memakai Niagara UE5 | unreal-niagara | unreal-niagara | unreal-niagara |
| enemy mengejar dari belakang | game-ai-npc-behavior | kosong | game-ai-npc-behavior |
| rekam playwright trace saat tes | playwright-trace | playwright-trace | playwright-trace |
| level design untuk kastil | level-design | level-design | level-design |
| seimbangkan ekonomi petani | game-economy-balance-sheet | game-economy-balance-sheet | game-economy-balance-sheet |
| core loop untuk barista | game-design-loop | game-design-loop | game-design-loop |
| partikel di bawah air Godot | scenario-godot-vfx | scenario-godot-vfx | scenario-godot-vfx |
| rigging blender bagian bahu | blender-character-rigging | blender-character-rigging / blender-core | blender-character-rigging / blender-core |
| blender export props | blender-export-pipelines | blender-export-pipelines | blender-export-pipelines |
| inventory capacity | §5 • Inventory and equipment | §5 • Inventory and equipment | §5 • Inventory and equipment |
| subtitle untuk cutscene | game-accessibility-l10n | game-accessibility-l10n | game-accessibility-l10n |
| buat demo memakai Babylon.js | babylon.md | babylon.md | babylon.md |
| cek lisensi aset texture pack | game-license-auditor | game-license-auditor | game-license-auditor |
| jam berapa kereta datang | - | kosong | kosong |
| saran buku perjalanan | - | kosong | kosong |
| jelaskan anatomi bunga | - | kosong | kosong |
| Gimana bikin viewport mini buat pratinjau produk 3D di React Three Fiber? | React Three Fiber • Canvas | React Three Fiber • Canvas | React Three Fiber • Canvas |

## 50 prompt gaul untuk HP, tabrakan dan game feel

**10/50 sebelum, 50/50 sesudah.** [Prompt dan ekspektasi](gaul.tsv) serta [tes CLI](test_gaul.py) dikunci di `fddd8ec6`, sebelum perubahan router. [Hasil awal](baseline/gaul.csv) direkam di `78380b94` dengan kode router `de43d660`. [Hasil akhir](uji/gaul.csv) menyimpan kedua daftar keluaran untuk setiap prompt. Sebanyak 40 kasus berubah dari salah ke benar. Kesepuluh kasus yang sudah benar tetap benar. Kenaikan 80 poin persentase ini berlaku untuk kasus yang diketahui saat implementasi. Akurasi pada percakapan baru belum diukur.

| Kelompok | Sebelum | Sesudah |
|---|---:|---:|
| HP sebagai perangkat | 0/10 | 10/10 |
| HP sebagai nyawa | 1/6 | 6/6 |
| Perangkat dan pertarungan bersama | 0/2 | 2/2 |
| Benda melewati batas padat | 0/12 | 12/12 |
| Bobot dan umpan balik aksi | 0/10 | 10/10 |
| Kontrol pembeda | 9/10 | 10/10 |
| **Total** | **10/50 (20%)** | **50/50 (100%)** |

Satu prompt dihitung tepat hanya jika seluruh syarat dipenuhi dalam keluaran standar `route`. Kolom `skill` memeriksa `skills` dan `modul` memeriksa `routes`. Awalan `^` mensyaratkan hasil pertama, nama lainnya wajib hadir dalam tiga teratas, dan tanda minus membebaskan kolom tersebut. Semua label larangan harus absen dari kedua daftar. Kontrol negatif bisa tepat meskipun tidak ada rekomendasi. Saat engine eksternal dipilih, CLI hanya memberi panduan Studio.

- Pada 10 prompt perangkat, Pertarungan keliru muncul 8 kali sebelum perbaikan dan 0 kali sesudahnya. Pada 6 prompt nyawa, Platform keliru muncul 5 kali dan kini 0 kali. Setiap penyebutan HP dinilai sendiri. Tanpa petunjuk kesehatan, HP dianggap ponsel.
- Menembus penghalang padat mengutamakan fisika. Perbaikan tetap tersedia sebagai petunjuk kedua untuk bug. Godot dan Unity memakai panduan fisika masing-masing.
- Isyarat kualitas yang berdekatan dengan aksi memilih game-feel dari koleksi gamedev. Permintaan menaikkan angka damage tetap menuju rumus kerusakan.
- Uji di luar 50 prompt tercatat di `arunika-3d/tests/studio.py` pada `test_context`. Ini mencakup HP dengan satuan fps atau konteks baterai, spesifikasi rendah, dinding transparan, label tunggal HP, dan permintaan asli. Ketiga korpus lama menghasilkan CSV identik. Uji terpisah lama dengan penyaring duplikat juga tetap 30/30.

Untuk mengulang dari akar checkout, ekstrak kode dan katalog versi awal ke direktori sementara. Opsi `--baseline` mengizinkan ketidakcocokan saat mengukur versi lama. Kedua perintah `cmp` harus keluar dengan kode 0.

```sh
uji=$(mktemp -d)
git archive de43d660 -- arunika-3d/scripts arunika-3d/catalog arunika-3d/BACA-DULU.md | tar -x -C "$uji"
python3 -B audit/test_gaul.py "$uji" "$uji/awal.csv" --baseline
python3 -B audit/test_gaul.py . "$uji/akhir.csv"
cmp audit/baseline/gaul.csv "$uji/awal.csv"
cmp audit/uji/gaul.csv "$uji/akhir.csv"
python3 -B arunika-3d/tests/studio.py
```
