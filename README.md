# Arunika 3D

Skill untuk agen AI yang membuat dan menguji game 3D di sandbox. Paket ini menyertakan kode, aset, demo, panduan berbahasa Indonesia, serta alat untuk bekerja tanpa internet.

**[Unduh Skill.zip (81,8 MB)](https://raw.githubusercontent.com/cukurukuk803-png/3d-Game-skill/main/Skill.zip)** · [Baca panduan](arunika-3d/README.md) · [Lihat kode lokal](arunika-3d/ISI-KODE.md) · [Hasil uji](arunika-3d/UJI.md)

## Mulai

1. Ekstrak `Skill.zip` atau buka folder [arunika-3d](arunika-3d/) setelah mengkloning repo.
2. Arahkan agen AI untuk membaca [SKILL.md](arunika-3d/SKILL.md). Jika agen mendukung pemasangan skill berbasis folder, salin seluruh folder `arunika-3d` ke direktori skill miliknya.
3. Untuk langsung bermain, buka `arunika-3d/MAIN.html` di browser modern dengan WebGL 2. Demo **Jejak Senja** memuat seluruh adegan dari satu file.

Untuk membuka galeri karakter, Studio Cahaya dan versi game yang dapat diedit, jalankan dari root repo dengan Python 3.9 atau lebih baru.

```sh
cd arunika-3d
python3 scripts/kit.py serve
```

Buka [galeri lokal](http://127.0.0.1:3000/) atau [Studio Cahaya](http://127.0.0.1:3000/game/studio.html). Jika hanya tersedia Node.js 20.18+, jalankan `node scripts/asset-scout.mjs serve --dir . --port 3000` dari folder yang sama.

## Isi paket

| Folder | Isi |
|---|---|
| [sources](arunika-3d/sources/) | 6.398 file kode dan shader dari 64 proyek. Direktori terpilih mencakup fisika, animasi, rendering, AI dan audio. |
| [vendor](arunika-3d/vendor/) | 57 modul ESM lokal termasuk Three.js, Rapier dan Cannon. |
| [game](arunika-3d/game/) | Demo, studio pencahayaan, latihan fisika dan modul gameplay. |
| [assets](arunika-3d/assets/) | 13 rig dengan 766 klip terpasang termasuk gerakan yang dipakai bersama, 47 properti, 8 set material PBR dan 3 HDRI. |
| [scripts](arunika-3d/scripts/) | Asset Scout, inspeksi model, pengemasan HTML dan GLB, rigging Blender dan TTS lokal. |
| [references](arunika-3d/references/) | Panduan teknis, penyutradaraan, penulisan dialog, humor dan penilaian desain. |

[Sumber dan lisensi](arunika-3d/KREDIT.md) berbeda per komponen. Sebagian kode hulu membutuhkan toolchain atau dependensi proyek asal. Model TTS terlatih tidak disertakan.

## Verifikasi

Jalankan dari folder `arunika-3d`.

```sh
python3 scripts/kit.py check
node scripts/asset-scout.mjs selftest
node --test tests/systems.mjs
```

SHA-256 untuk `Skill.zip` versi ini adalah `0cf84a4247fbb20c1f583a1e939e8e23364fdf1d16f9336a54a3654181ed1336`.
