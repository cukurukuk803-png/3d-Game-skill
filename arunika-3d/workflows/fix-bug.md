# Memperbaiki bug

Catat titik mulai, aksi, hasil yang diharapkan, hasil yang muncul dan kondisi yang memicu masalah. Ikuti satu rantai pemilik data. Gejala seperti hadiah ganda bisa datang dari dua pemroses event, pemuatan ulang tanpa ID tujuan atau save yang ditulis sebelum status cabang berubah.

Periksa project.previous.json dan NOTES.md. Jangan menghapus slot atau menimpa data pengguna untuk membuat masalah hilang. Pindahkan mutasi ke satu fungsi dan pastikan pemanggilan berikutnya aman. Simpan catatan penyebab dan perubahan yang menutup masalah. Pisahkan perbaikan inti dari perubahan tampilan.

## Contoh penelusuran hadiah ganda

1. Duplikasi slot sebelum klaim di profil uji. Catat versi skema, ID quest, cabang, jumlah item dan status tas.
2. Bandingkan satu klik, klik ganda, klik lalu sembunyikan tab dan muat ulang. Ulangi saat tas penuh. Simpan urutan event dan nomor tick tanpa data pribadi.
3. Telusuri input → penerimaan quest → mutasi tas → status klaim → autosave. Catat snapshot sebelum dan sesudah setiap tahap. Cari perubahan pertama yang melanggar aturan satu hadiah per klaim.
4. Jika dua listener menerima satu input, periksa pelepasan listener saat panel ditutup. Jika hanya gagal setelah reload, bandingkan waktu penulisan snapshot dan validasi saat load.
5. Validasi kapasitas lebih dulu. Terapkan hadiah dan status klaim pada satu salinan state, lalu commit dan simpan sekali. Tolak ID transaksi yang sama. Pertahankan slot lama bila penulisan gagal.
6. Buat tes yang gagal sebelum patch. Pastikan jumlah item naik tepat sekali setelah reload dan tas penuh tetap bisa mencoba lagi setelah dikosongkan. Jalankan tes generator jika kontrak preset berubah.

Serahkan langkah reproduksi, penyebab teramati, file yang diubah, hasil sebelum dan sesudah serta risiko migrasi di NOTES.md.
