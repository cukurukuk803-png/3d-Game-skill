# Cakupan 20 sistem Arunika 3D

**Terhubung** berarti ada alur yang memakainya pada CLI atau preset. **Tersedia** berarti modul dapat dipanggil dengan konfigurasi atau aset yang sesuai. **Eksternal** berarti langkah akhir memerlukan alat di luar ZIP. Daftar ini menjelaskan bagian yang sudah ada dan pekerjaan lanjutan secara terpisah.

| No. | Sistem | Implementasi dan batas |
|---|---|---|
| 01 | AI Project Planner | Terhubung. scripts/arunika.py plan memeriksa negasi, mengurutkan skor genre dan mengusulkan hingga tiga pertanyaan sebelum new. Perlu desain manual untuk mekanik baru. |
| 02 | Project Memory | Terhubung. new, note, add, done dan docs memelihara status serta cadangan metadata terakhir. |
| 03 | Context Router | Terhubung. catalog/routes.json memilih file yang relevan. route --project menampilkan keputusan dan tugas berikutnya. |
| 04 | Game Architecture Generator | Terhubung. new menghasilkan src, data, engine, systems, dependensi terkunci dan dokumentasi API. |
| 05 | Scene & World Manager | Terhubung. engine/scenes mengelola pergantian scene asinkron dan pelepasan objek. Preset membuka satu scene utama. |
| 06 | World Streaming | Terhubung. systems/world-streaming mengontrol antrean muat, anggaran dan penghentian pemuatan. Jurnal perubahan area tersedia lewat callback snapshot. |
| 07 | Rendering Optimization | Terhubung untuk LOD dan instancing. Culling frustum dari Three.js. Uji oklusi CPU tersedia untuk kotak penghalang padat. |
| 08 | Terrain & Environment | Terhubung. Medan prosedural, pewarnaan sesuai tinggi, pepohonan, air bergelombang, hujan, kabut dan siklus matahari. Heightmap dan post-processing tersedia terpisah. |
| 09 | Character Framework | Terhubung. Motor, lompatan, deteksi interaksi, atribut, XP, level dan pohon kemampuan. |
| 10 | Animation Framework | Terhubung. Mannequin UAL untuk setiap humanoid, crossfade, arah dan marker animasi. Build memeriksa pergeseran pose tulang. Retarget, IK, root motion dan morph membutuhkan konfigurasi per rig. |
| 11 | Combat Framework | Terhubung. Proyektil, area, combo, parry, dodge, serangan jarak dekat, fase tebasan, jangkauan, sudut, pertahanan, stamina, status dan jeda serangan. |
| 12 | NPC AI Framework | Terhubung. Pohon perilaku, radius pandang, suara, ingatan, penghindaran dan jadwal. Utility, crowd dan NavMesh tersedia sebagai API. |
| 13 | Quest & Dialogue | Terhubung. Tujuan, percabangan, pilihan hadiah dan teks berdasarkan kondisi. |
| 14 | Inventory & Equipment | Terhubung. Bobot, kategori, transaksi, ramuan, slot dan bonus. |
| 15 | Save & Persistence | Terhubung. Snapshot JSON pemain, progres, jam, kelompok dan NPC. Validasi berbasis preset, migrasi eksplisit dan satu cadangan. |
| 16 | Asset Pipeline | Terhubung. Asset Scout lama, import GLB lokal, audit per scene, manifest, asal dan kredit. Dekimasi eksternal lewat Blender. Atlas dan variasi tersedia di JS. |
| 17 | UI & Input | Terhubung. Layar mulai, panel, HUD dan tombol Kenney, pengaturan, tutorial, teks ID/EN, joystick, gamepad, keyboard dan kamera. Pengurangan gerak, invert Y dan volume per kanal tersimpan. Semua 11 aksi keyboard dan mouse dapat diubah dari panel jeda. Tombol ganda ditolak. |
| 18 | Audio & Cinematic | Terhubung untuk SFX OGG lokal dan mixer. Timeline, ducking, layer, subtitle, lip sync dan kamera tersedia melalui modul. Pengembang memasok rekaman dan cue. |
| 19 | Mobile Optimization | Terhubung. Profil grafis, resolusi adaptif dan batas chunk. Alokasi resource umum menggunakan perkiraan biaya dari pemanggil. |
| 20 | Build & Distribution | Terhubung. Web mandiri, desktop dengan launcher browser dan ekspor proyek Capacitor. Kompilasi native dan penandatanganan eksternal. |

## Antrean pengembangan lanjutan

- [x] Editor rute arena dan dialog bercabang di editor.html.
- [ ] Perluas editor ke prop, NPC dan impor ulang level. Tambah preset dan gaya lain bertahap setelah pengujian perangkat.
- [ ] Menyimpan jurnal perubahan terrain buatan pemain melalui adapter save per proyek.
- [ ] Gerakan wajah, IK dan retarget otomatis lintas keluarga rig dengan profil koreksi khusus.
- [ ] Lalu lintas berbasis NavMesh dinamis dan koordinasi kelompok dalam contoh dunia besar.
- [ ] Refleksi air planar, kompresi GPU KTX2 dan deteksi oklusi berbasis kedalaman untuk perangkat yang mendukung.
- [ ] Adapter proyek native Unity, Godot atau Unreal bila ada target yang jelas. Saat ini tersedia panduan porting.
