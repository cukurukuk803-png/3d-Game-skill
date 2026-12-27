# Arunika 3D · Skill sandbox

**Mulai dengan mengekstrak ZIP.** Buka MAIN.html di browser modern yang mendukung WebGL 2 dan import map. File ini menyimpan semua yang dibutuhkan demo Jejak Senja. Internet dan server tidak diperlukan jika browser mengizinkan HTML lokal. Bila kebijakan perangkat memblokir file lokal, gunakan server berikut.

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
node --test tests/systems.mjs
```

SHA256SUMS memeriksa keadaan saat paket dibuat. Setelah mengedit file, perbedaan checksum di salinan kerja memang diharapkan. Simpan arsip asli. Jika platform memiliki batas ukuran unggahan atau jumlah berkas, ekstrak lewat workspace. Alternatifnya berikan SKILL.md, references/ dan file yang dibutuhkan saja. Skill ini tidak mengubah izin sandbox.
