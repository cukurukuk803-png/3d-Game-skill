# Arunika 3D 3.1.0

Skill berbahasa Indonesia untuk membuat game 3D di sandbox. 12 preset Three.js punya aturan main, cara menang dan kondisi kalah masing-masing. Paket mencakup kode, aset, rig, generator, tes dan game HTML offline. [Catatan rilis](arunika-3d/CHANGELOG.md) · [Panduan tambah mekanik](arunika-3d/workflows/new-mechanic.md) · [Evaluasi pemilihan preset](arunika-3d/eval/README.md)

**[Unduh Skill.zip](Skill.zip)** · [Panduan](arunika-3d/README.md) · [Cakupan 20 sistem](arunika-3d/TASKS.md) · [Arsitektur](arunika-3d/ARCHITECTURE.md)

![Penjaga Pijar, contoh RPG dengan tiga lentera dan mercusuar](examples/Penjaga-Pijar.png)

[Progres audit](audit/PROGRES.md) · [Temuan](audit/TEMUAN.md) · [47 sumber dan lisensi](audit/SUMBER.md) · [Uji router](audit/ROUTER.md)

## Studio lintas engine

**AI wajib membaca [BACA-DULU.md](arunika-3d/BACA-DULU.md) terlebih dahulu.** Peta tugas mengarahkan AI ke file asli sesuai engine, mekanik dan tahap produksi. Misalnya [desain quest bercabang](arunika-3d/studio/02-gameplay/game-agent/skills/game-narrative-quest-structure/SKILL.md), [state quest bagian 6](arunika-3d/studio/02-gameplay/gamedev/skills/genres/rpg/references/stats-combat-quests.md) dan [arsitektur Godot](arunika-3d/studio/06-aset/scenario/skills/game-engines/godot/scenario-godot-architecture/SKILL.md).

Koleksi distribusi mencakup **1.167 berkas SKILL.md** (1.105 isi unik) dari 29 repo, plus dokumentasi atau kode dari 14 repo lainnya. [Manifest 47 repo](arunika-3d/catalog/studio-sources.json) juga menandai materi khusus lokal dan [batas distribusi](arunika-3d/KREDIT.md#studio). Generator bawaan tetap menghasilkan Three.js. Unity, Unreal, Godot, PlayCanvas, Babylon.js, Phaser dan engine lain mengikuti alat masing-masing.

- **Checkout lengkap** — pertahankan empat ZIP CC0 di sebelah folder `arunika-3d/`. Generator mengekstrak anggota yang dipakai secara otomatis.
- **ZIP modular** — ekstrak `Skill.zip` dan [12 paket Studio](paket/README.md) ke direktori induk yang sama. Inti mencakup ZIP UAL 1, UAL 2 dan kedua paket UI Kenney. Jangan pisahkan dari folder skill. Paket 01-produksi memuat enam contoh HTML tambahan, 06-aset memuat galeri scan dan PBR. Untuk instalasi sebagian, perhatikan field `missing` di hasil router.

```sh
cd arunika-3d
python3 -B scripts/arunika.py route "RPG quest bercabang di Godot"
python3 -B scripts/arunika.py route "Niagara Unreal"
python3 -B scripts/arunika.py skills "tilemap" --source phaser
```

## Mulai

1. Ekstrak paket sesuai petunjuk di atas atau buka folder [arunika-3d](arunika-3d/) setelah mengkloning repo.
2. Mulai dari [peta tugas](arunika-3d/BACA-DULU.md), kemudian buka [SKILL.md](arunika-3d/SKILL.md). Jika agen mendukung pemasangan skill berbasis folder, salin folder `arunika-3d` beserta empat ZIP CC0 di induknya.
3. Buka salah satu file HTML di bawah dengan browser modern yang mendukung WebGL 2 dan import map. Jika browser memblokir file lokal, jalankan server sesuai petunjuk di bawah.

| Game | File dalam folder arunika-3d | Isi |
|---|---|---|
| Penjaga Pijar | [PENJAGA-PIJAR.html](arunika-3d/PENJAGA-PIJAR.html) | RPG dengan pertarungan, tas, keterampilan dan dua pilihan hadiah |
| Tangga Awan | [TANGGA-AWAN.html](arunika-3d/TANGGA-AWAN.html) | Lompat, jatuh, checkpoint dan nyawa |
| Kepulauan Embun | [KEPULAUAN-EMBUN.html](arunika-3d/KEPULAUAN-EMBUN.html) | Misi evakuasi lintas lima distrik sebelum badai |
| Sirkuit Senja | [SIRKUIT-SENJA.html](arunika-3d/SIRKUIT-SENJA.html) | Akselerasi, kemudi, putaran dan batas waktu |
| Orbit Merah | [ORBIT-MERAH.html](arunika-3d/ORBIT-MERAH.html) | Hadapi penjaga dengan peluru terbatas |
| Kode Prisma | [KODE-PRISMA.html](arunika-3d/KODE-PRISMA.html) | Aktifkan ubin dengan urutan yang benar |
| Titik Awal | [TITIK-AWAL.html](arunika-3d/TITIK-AWAL.html) | Capai target dalam batas arena |
| Teluk Bara | [teluk-bara/Teluk-Bara.html](arunika-3d/teluk-bara/Teluk-Bara.html) | Berkendara di kota pesisir, kontrak kurir dan jelajah bebas |
| Jejak Senja | [MAIN.html](arunika-3d/MAIN.html) | Eksplorasi, animasi karakter dan sinematik |

[Unduh sumber Penjaga Pijar](examples/Penjaga-Pijar-source.zip) untuk menyunting contoh RPG beserta hasil ekspor web, desktop dan wrapper Android. Pembuatan APK memerlukan Android SDK.

## Buat proyek baru

Gunakan Python 3.9 atau lebih baru. Build memerlukan [Playwright Python dan Chromium](arunika-3d/README.md#tes-browser-dan-ci). Baca [kontrak aset wajib](arunika-3d/SKILL.md#aset-wajib-generator) untuk UAL, Kenney dan akses Sketchfab. Pilih `rpg`, `platformer`, `open-world`, `racing`, `shooter`, `puzzle`, `horror`, `fighting`, `survival`, `visual-novel`, `tower-defense` atau `blank`. Periksa pertanyaan dan skor dari plan sebelum new. Lihat [panduan gaya dan klarifikasi](arunika-3d/README.md#dari-ide-ke-permainan) dan [editor level](arunika-3d/editor.html). Pilih direktori baru untuk setiap proyek.

```sh
cd arunika-3d
python3 scripts/arunika.py plan "game balapan mobil 3 putaran 90 detik"
python3 scripts/arunika.py new ../pulau "RPG pulau dengan patroli dan dialog" --preset rpg
python3 scripts/arunika.py route "npc patroli" --project ../pulau
python3 scripts/arunika.py build ../pulau --target web
```

Buka `../pulau/dist/web/index.html`. Untuk melanjutkan pekerjaan, gunakan memori dan daftar tugas di folder proyek. Lihat [alur kerja](arunika-3d/workflows/) untuk penambahan fitur, perbaikan, optimasi, migrasi dan distribusi.

## Jelajahi pustaka

Dari direktori `arunika-3d` jalankan `python3 scripts/kit.py serve`. Alternatif dengan Node.js 20.18+ adalah `node scripts/asset-scout.mjs serve --dir . --port 3000`. Buka [galeri lokal](http://127.0.0.1:3000/), [Studio Cahaya](http://127.0.0.1:3000/game/studio.html) atau [koleksi Sketchfab](http://127.0.0.1:3000/teluk-bara/Koleksi-3D.html).

- [Indeks kode](arunika-3d/ISI-KODE.md) mencakup 6.398 file kode dan shader terpilih dari 64 proyek.
- [Katalog aset](arunika-3d/catalog/assets.json) mencakup 111 entri, termasuk 17 model ber-rig dengan 777 entri klip. Beberapa animasi dipakai bersama.
- [Koleksi Sketchfab](arunika-3d/teluk-bara/assets/models/KREDIT.md) memuat 22 GLB berlisensi CC BY 4.0 beserta kredit tiap kreator.
- [Modul lokal](arunika-3d/vendor/) mencakup Three.js, Rapier dan Cannon. [Skrip](arunika-3d/scripts/) mencakup Asset Scout, pengemas HTML dan GLB, rigging Blender dan TTS lokal.

[Sumber dan lisensi](arunika-3d/KREDIT.md) berbeda per komponen. Sebagian kode hulu membutuhkan toolchain atau dependensi proyek asal. Model TTS terlatih tidak disertakan.

## Verifikasi

Jalankan dari folder `arunika-3d`.

```sh
python3 scripts/kit.py check
node scripts/asset-scout.mjs selftest
node --test tests/runtime.mjs tests/systems.mjs teluk-bara/tests/*.mjs
python3 -B tests/generator.py
python3 -B tests/studio.py
python3 -B tests/archive.py
```

[Tes browser dan CI](arunika-3d/README.md#tes-browser-dan-ci) · [Lisensi MIT untuk kode orisinal](LICENSE) · [Lisensi komponen pihak ketiga](arunika-3d/KREDIT.md)

SHA-256 untuk `Skill.zip` 3.1.0 adalah `0254e39cda8c759d207a40ca1ad8cb57b3705ba31a4d7058cb0a325d96dd3bc9`.
