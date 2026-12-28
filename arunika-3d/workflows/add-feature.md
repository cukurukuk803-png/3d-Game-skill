# Menambah fitur

Misalkan pengguna meminta serangan es yang memperlambat patroli.

1. Jalankan `python3 scripts/arunika.py route "serang npc animasi" --project ../proyek`. Baca memori, tugas, lalu dokumen dan fungsi yang dipilih. Jalur katalog merujuk ke root skill. Untuk file yang ada di proyek, periksa versi proyek terlebih dahulu.
2. Tambahkan tugas via `python3 scripts/arunika.py add ../proyek "Efek es selama dua detik"`. Lacak event dari input, biaya stamina, hitbox, efek terukur di kecepatan NPC sampai indikator visual.
3. Definisikan aturan penumpukan dan waktu kedaluwarsa. Bila disimpan, tambahkan validasi dan migrasi sebelum menulis slot baru. Catat fallback jika klip hilang.
4. Perbarui `docs`. Catat alasan durasi dengan `note`. Gunakan `done` hanya untuk ID yang benar-benar sudah selesai. Sertakan perubahan API dan file baru ke integrator.
