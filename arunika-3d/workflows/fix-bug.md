# Memperbaiki bug

Catat titik mulai, aksi, hasil yang diharapkan, hasil yang muncul dan kondisi yang memicu masalah. Ikuti satu rantai pemilik data. Gejala seperti hadiah ganda bisa datang dari dua pemroses event, pemuatan ulang tanpa ID tujuan atau save yang ditulis sebelum status cabang berubah.

Periksa project.previous.json dan NOTES.md. Jangan menghapus slot atau menimpa data pengguna untuk membuat masalah hilang. Pindahkan mutasi ke satu fungsi dan pastikan pemanggilan berikutnya aman. Simpan catatan penyebab dan perubahan yang menutup masalah. Pisahkan perbaikan inti dari perubahan tampilan.
