# QA, porting dan pengiriman

## Peta proyek

| Bagian | Baca | Perlakuan |
|---|---|---|
| Source proyek GitHub | ISI-KODE.md dan catalog/repos.json | 64 direktori sumber, baca lokal. Daftar file ada langsung dalam folder. Mulai dari sample, lalu buka file tetangga. |
| Modul siap pakai | catalog/modules.json dan vendor/ | Import dengan path relatif yang lengkap. Modul ESM sudah dikemas. Tidak perlu npm untuk menjalankan demo. |
| Aset | catalog/assets.json | Pilih path, tags, dependencies dan license. Untuk tiap rumus baru cek satuan terhadap model. |
| Pencarian luas | catalog/discovery.json | Metadata tambahan yang dapat dicari offline. Isi kode proyek-proyek tambahan ini tidak disalin. |
| Kredit | KREDIT.md dan licenses/ | Ambil hanya kredit yang berkaitan dengan game, termasuk asal model, perubahan dan teks lisensi yang perlu. |

### Paket kerja minimum

Buat salinan game/, vendor/ dan aset yang benar-benar direferensikan. Pertahankan struktur relatif. Untuk demo bawaan, pertahankan juga assets/audio/meadow.mp3, assets/rigs/Fox.glb,  assets/sky/qwantani_sunset.hdr dan tekstur dry_ground_rocks serta rock_face_03 di assets/pbr. Studio memerlukan catalog/assets.json, assets/scans dan semua HDRI. Halaman utama galeri memerlukan catalog/, model-viewer, model dan sampel kode.

```sh
python3 scripts/pack.py hasil.html
python3 scripts/pack.py eksperimen.html --asset rigs/Knight.glb --asset scans/barrel_03.glb
```

pack.py membaca game/index.html dan game/main.mjs, mengumpulkan impor relatif statis berbentuk from './nama.mjs' dan menanam modul dalam import map. File ekstra dipanggil lewat url('rigs/Knight.glb') di main.mjs. Perbarui juga logika pemilihan klip dan skala. Beri nama file keluaran baru. Jalur ini khusus template. Impor dinamis, worker, impor tanpa from, dependensi npm mentah dan model berkas terpisah tidak otomatis dikumpulkan. Konversi glTF eksternal ke GLB tunggal lebih dahulu. Browser yang memblokir data/blob atau dokumen lokal perlu versi HTTP. Distribusikan berkas kredit untuk tambahan baru.

## Pengujian berlapis

1. Integritas master dengan python3 scripts/kit.py check. Ini memeriksa hash, jalur, header, atribut dasar, skin dan klip. Validasi mendalam memerlukan evaluator glTF dan review pose. Untuk proyek hasil edit buat manifest terpisah.
2. Jalankan node --test tests/systems.mjs. Periksa ketinggian lompatan, langkah stabil, obstacle, kontak fisika, IK yang dipakai, state misi, kamera dan jeda. Tambahkan kasus regresi jika memperbaiki bug.
3. Jalankan halaman di browser baru dengan akses eksternal dimatikan. Periksa MIME module, error console, path huruf besar serta URL tekstur. Untuk HTML tunggal cek tidak ada permintaan HTTP. Pada browser tanpa WebGL 2 berikan pesan yang berguna. Jangan klaim FPS perangkat lain dari satu mesin.
4. Uji alur dari awal ke menang, termasuk skip, jeda, input simultan, resize dan ulang. Coba hilang fokus saat bergerak, mute sebelum dialog, jaringan tidak ada dan penyimpanan ditolak. Uji perubahan ukuran landscape, portrait dan desktop. Bila AI tidak dapat membuka browser, sebutkan langkah yang belum teruji.
5. Rekam dua atau tiga bukti perbaikan. Kembalikan kontrol dan instruksi singkat. Jangan kirim token atau data sesi. Hindari ikut mengirim seluruh pustaka referensi dalam game final.

## Performa

Pilih anggaran berdasarkan perangkat. 60 FPS memberi 16,67 ms per frame. 30 FPS memberi 33,33 ms. Setelah pemanasan, ukur median dan persentil 95 waktu frame selama rute yang sama 30 detik. Catat rasio piksel, jumlah draw call, segitiga dan tekstur. renderer.info.render memberi metrik geometri, bukan durasi GPU.

- Bila mengurangi resolusi memberi perbaikan besar, cek fill rate, transparansi saling menimpa, shader panjang, efek layar penuh dan map bayangan.
- Bila tetap lambat pada resolusi kecil, ukur tugas CPU, update skeletal, pathfinding dan draw call. Gunakan instancing, grid spasial, reuse vektor dan frekuensi AI terpisah.
- Tekstur RGBA8 1024² sekitar 4 MiB per map atau 5,33 MiB termasuk mipmap. Ukuran JPG bukan ukuran VRAM. Batasi set yang terlihat dan lepaskan texture, geometry, render target, mixer saat level berakhir. Hindari dispose resource yang masih dipakai clone lain.
- Demo memakai jalur ringan pada layar kecil atau GPU software terdeteksi. Shadow map pada renderer CPU dimatikan. Lakukan evaluasi visual akhir pada GPU target.

## Pemetaan lintas engine

| Konsep | Three.js | Godot 4 | Unity | Unreal |
|---|---|---|---|---|
| Player | motor, shape cast | CharacterBody3D | CharacterController | CharacterMovement |
| Benda dinamis | Cannon atau Rapier | RigidBody3D | Rigidbody | Chaos |
| Animasi | AnimationMixer | AnimationTree | Animator | Animation Blueprint |
| Cutscene | sequence | AnimationPlayer | Timeline | Sequencer |
| Langit dan grading | HDR, ACES, composer | WorldEnvironment | Volume | Post Process Volume |

Konversi satuan gerak, sumbu depan, handedness, format normal dan sistem warna dengan objek uji. Blender memakai +Z atas, glTF memakai +Y atas, Unreal lazim memakai sentimeter. Pakai metode native engine untuk collision, event dan loop. Potongan C++, Rust dan GDScript di sources bukan plugin siap instal. Selalu cocokkan versi API, build flags dan dependensi sebelum porting.
