# Memperbarui proyek lama

Buat salinan bernama baru. Catat entry point, versi dependensi, kunci penyimpanan dan pemilik perubahan yang belum selesai. Jangan mengekstrak paket baru di atas direktori pengguna.

- Jika sudah ada project.json skema 1 berisi title, preset, idea dan tasks dengan field task, perintah `python3 scripts/arunika.py migrate ../salinan` menulis cadangan project.v1.backup.json, memperbarui metadata ke versi 2 dan membuat ulang dokumen status. NOTES.md tetap terpisah.
- Untuk game lama tanpa metadata Arunika, pertahankan entry point. Buat proyek pembanding baru dan pindahkan fitur satu per satu. Jejak Senja serta Teluk Bara memiliki struktur tersendiri. Perintah migrate tidak mengonversi keduanya.
- Skema proyek dan skema save berbeda. Migrasi slot game hanya berlaku pada data yang dikenal. Nomor versi yang lebih baru dari runtime harus ditolak. Simpan salinan sebelum mengubah ID item, tujuan, posisi atau bentuk medan.
- Peningkatan Three.js harus memindahkan core dan seluruh addon pada revisi yang sama. Periksa metadata catalog/modules.json, catalog/dependencies.json dan lisensi. Regenerasi dependencies.lock.json dari generator yang sudah diperbarui setelah perubahan dipahami. Hindari mengubah hash untuk melewati kegagalan integritas.
