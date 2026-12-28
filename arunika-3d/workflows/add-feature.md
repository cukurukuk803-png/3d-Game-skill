# Menambah fitur

Misalkan pengguna meminta serangan es yang memperlambat patroli.

1. Jalankan `python3 scripts/arunika.py route "serang npc animasi" --project ../proyek`. Baca memori, tugas, lalu dokumen dan fungsi yang dipilih. Jalur katalog merujuk ke root skill. Untuk file yang ada di proyek, periksa versi proyek terlebih dahulu.
2. Tambahkan tugas via `python3 scripts/arunika.py add ../proyek "Efek es selama dua detik"`. Lacak event dari input, biaya stamina, hitbox, efek terukur di kecepatan NPC sampai indikator visual.
3. Definisikan aturan penumpukan dan waktu kedaluwarsa. Bila disimpan, tambahkan validasi dan migrasi sebelum menulis slot baru. Catat fallback jika klip hilang.
4. Perbarui `docs`. Catat alasan durasi dengan `note`. Gunakan `done` hanya untuk ID yang benar-benar sudah selesai. Sertakan perubahan API dan file baru ke integrator.

## Kontrak contoh serangan es

- Simpan durasi 2 detik dan pengali 0,5 di data/config.mjs. Pemilik status adalah simulasi NPC. Renderer hanya membaca sisa durasi.
- Terima satu event per pasangan ID serangan dan target. Validasi stamina, cooldown, target hidup dan kontak sebelum memberi efek. Serangan meleset tidak memperlambat NPC.
- Hit kedua menyegarkan durasi. Hitung kecepatan dari nilai dasar setiap tick agar pengali tidak menumpuk. Kurangi durasi memakai waktu simulasi, bekukan saat jeda dan bersihkan ketika target mati.
- Simpan sisa detik yang valid dalam rentang 0–2. Beri slot lama nilai nol. Pertahankan status saat zona dibongkar dan dimuat ulang.
- Ikuti references/vfx.md dan references/suara.md sebelum membuat efek. Catat kandidat di jurnal. Tampilkan ikon selain perubahan warna supaya status terbaca tanpa audio.
- Uji target kebal, dua hit berurutan, jeda, reload di tengah efek dan kedaluwarsa. Pastikan kecepatan dasar kembali sekalipun klip gagal dimuat.

Serahkan nama event, pemilik state, perubahan skema, ID aset, hasil tes dan cara menonaktifkan fitur. Lihat [contoh mekanik lengkap](new-mechanic.md) untuk urutan integrasi.
