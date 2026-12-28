# Memperbarui proyek lama

Buat salinan bernama baru. Catat entry point, versi dependensi, kunci penyimpanan dan pemilik perubahan yang belum selesai. Jangan mengekstrak paket baru di atas direktori pengguna.

- Jika sudah ada project.json skema 1 berisi title, preset, idea dan tasks dengan field task, perintah `python3 scripts/arunika.py migrate ../salinan` menulis cadangan project.v1.backup.json, memperbarui metadata ke versi 2 dan membuat ulang dokumen status. NOTES.md tetap terpisah.
- Untuk game lama tanpa metadata Arunika, pertahankan entry point. Buat proyek pembanding baru dan pindahkan fitur satu per satu. Jejak Senja serta Teluk Bara memiliki struktur tersendiri. Perintah migrate tidak mengonversi keduanya.
- Skema proyek dan skema save berbeda. Migrasi slot game hanya berlaku pada data yang dikenal. Nomor versi yang lebih baru dari runtime harus ditolak. Simpan salinan sebelum mengubah ID item, tujuan, posisi atau bentuk medan.
- Peningkatan Three.js harus memindahkan core dan seluruh addon pada revisi yang sama. Periksa metadata catalog/modules.json, catalog/dependencies.json dan lisensi. Regenerasi dependencies.lock.json dari generator yang sudah diperbarui setelah perubahan dipahami. Hindari mengubah hash untuk melewati kegagalan integritas.

## Dari 2.0 ke 3.0

1. Simpan salinan proyek, dist dan isi penyimpanan browser sebelum menguji versi baru. Perintah migrate hanya menaikkan skema metadata 1 ke 2. Proyek V2 tetap dapat dibangun dari sumber lamanya. Jangan mengganti folder src saja.
2. Buat proyek pembanding dengan preset yang sesuai. Pindahkan perubahan gameplay, data item, ID, bahasa, referensi aset dan kontrak event. Bandingkan versi modul dan tambahkan LICENSE. Gunakan ID lama pada config hanya jika skema dan arti progres tetap sama.
3. Kunci slot arunika/v2 tetap dipertahankan. Format isi slot 3 menambahkan result dan extra. Runtime menerima slot 1 dan 2 melalui migrasi hanya jika validator preset baru meloloskannya. Untuk contoh Penjaga Pijar, ID proyek dan tujuan tetap. Platformer dan open-world lama memakai misi lentera. Contoh baru menggunakan slot tersendiri sehingga simpanan lama tetap ada.
4. Untuk ekspor Android lama dengan appId id.arunika.pijar, tentukan identitas unik di build.json. Mengubah ID menciptakan instalasi Android yang berbeda. Jika paket lama pernah dirilis dengan ID itu, rencanakan migrasi secara khusus sebelum publikasi.
