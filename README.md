# Arunika 3D V2

Skill berbahasa Indonesia untuk membuat game 3D di sandbox. V2 menambahkan perencana proyek, memori lintas sesi, generator proyek Three.js dan tiga contoh game yang bisa dimainkan secara offline.

**[Unduh Skill.zip (94,7 MiB)](https://raw.githubusercontent.com/cukurukuk803-png/3d-Game-skill/main/Skill.zip)** · [Panduan](arunika-3d/README.md) · [Cakupan 20 sistem](arunika-3d/TASKS.md) · [Arsitektur](arunika-3d/ARCHITECTURE.md)

![Penjaga Pijar, contoh RPG dengan tiga lentera dan mercusuar](examples/Penjaga-Pijar.png)

## Mulai

1. Ekstrak `Skill.zip` atau buka folder [arunika-3d](arunika-3d/) setelah mengkloning repo.
2. Arahkan agen AI ke [SKILL.md](arunika-3d/SKILL.md). Jika agen mendukung pemasangan skill berbasis folder, salin seluruh folder `arunika-3d` ke direktori skill miliknya.
3. Buka salah satu file HTML di bawah dengan browser modern yang mendukung WebGL 2 dan import map. Jika browser memblokir file lokal, jalankan server sesuai petunjuk di bawah.

| Game | File dalam folder arunika-3d | Isi |
|---|---|---|
| Penjaga Pijar | [PENJAGA-PIJAR.html](arunika-3d/PENJAGA-PIJAR.html) | RPG dengan pertarungan, tas, keterampilan dan dua pilihan hadiah |
| Tangga Awan | [TANGGA-AWAN.html](arunika-3d/TANGGA-AWAN.html) | Lompatan ke empat platform bertingkat |
| Kepulauan Embun | [KEPULAUAN-EMBUN.html](arunika-3d/KEPULAUAN-EMBUN.html) | Penjelajahan lima pos, cuaca dan patroli |
| Teluk Bara | [teluk-bara/Teluk-Bara.html](arunika-3d/teluk-bara/Teluk-Bara.html) | Berkendara di kota pesisir, kontrak kurir dan jelajah bebas |
| Jejak Senja | [MAIN.html](arunika-3d/MAIN.html) | Eksplorasi, animasi karakter dan sinematik |

[Unduh proyek Penjaga Pijar (6,5 MiB)](https://raw.githubusercontent.com/cukurukuk803-png/3d-Game-skill/main/examples/Penjaga-Pijar-source.zip) untuk menyunting contoh RPG beserta hasil ekspor web, desktop dan wrapper Android. Pembuatan APK memerlukan Android SDK.

## Buat proyek baru

Gunakan Python 3.9 atau lebih baru. Generator menerima preset `rpg`, `platformer` dan `open-world`. Pilih direktori baru untuk setiap proyek.

```sh
cd arunika-3d
python3 scripts/arunika.py new ../pulau "RPG pulau dengan patroli dan dialog" --preset rpg
python3 scripts/arunika.py route "npc patroli" --project ../pulau
python3 scripts/arunika.py build ../pulau --target web
```

Buka `../pulau/dist/web/index.html`. Untuk melanjutkan pekerjaan, gunakan memori dan daftar tugas di folder proyek. Lihat [alur kerja](arunika-3d/workflows/) untuk penambahan fitur, perbaikan, optimasi, migrasi dan distribusi.

## Jelajahi pustaka

Dari direktori `arunika-3d` jalankan `python3 scripts/kit.py serve`. Alternatif dengan Node.js 20.18+ adalah `node scripts/asset-scout.mjs serve --dir . --port 3000`. Buka [galeri lokal](http://127.0.0.1:3000/), [Studio Cahaya](http://127.0.0.1:3000/game/studio.html) atau [koleksi Sketchfab](http://127.0.0.1:3000/teluk-bara/Koleksi-3D.html).

- [Indeks kode](arunika-3d/ISI-KODE.md) mencakup 6.398 file kode dan shader terpilih dari 64 proyek.
- [Katalog aset](arunika-3d/catalog/assets.json) mencakup 94 entri, termasuk 17 model ber-rig dengan 777 entri klip. Beberapa animasi dipakai bersama.
- [Koleksi Sketchfab](arunika-3d/teluk-bara/assets/models/KREDIT.md) memuat 22 GLB berlisensi CC BY 4.0 beserta kredit tiap kreator.
- [Modul lokal](arunika-3d/vendor/) mencakup Three.js, Rapier dan Cannon. [Skrip](arunika-3d/scripts/) mencakup Asset Scout, pengemas HTML dan GLB, rigging Blender dan TTS lokal.

[Sumber dan lisensi](arunika-3d/KREDIT.md) berbeda per komponen. Sebagian kode hulu membutuhkan toolchain atau dependensi proyek asal. Model TTS terlatih tidak disertakan.

## Verifikasi

Jalankan dari folder `arunika-3d`.

```sh
python3 scripts/kit.py check
node scripts/asset-scout.mjs selftest
node --test tests/systems.mjs teluk-bara/tests/*.mjs
```

SHA-256 untuk `Skill.zip` V2 adalah `e1d7823f115f464967f904ca81ed5cefb0e37ac2e7e4d91a782b4956277c5bb2`.
