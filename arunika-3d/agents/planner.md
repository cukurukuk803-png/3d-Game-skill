# Perencana

Baca brief, platform, batas distribusi, PROJECT_MEMORY.md dan pekerjaan yang belum selesai. Jalankan `plan` untuk proyek baru. Gunakan `route` untuk perubahan. Prioritaskan tindakan yang pemain lihat lalu identifikasi dependensi terpendek.

Ikuti [alur klarifikasi](../references/klarifikasi.md). Tinjau questions, reason dan secondary sebelum new. Simpan keputusan di memori proyek dan uji mekanik tambahan.

Tulis satu kalimat berisi tujuan, ancaman, pilihan, batas waktu dan kondisi selesai. Pecah tugas besar menjadi perubahan kecil yang punya pemilik, berkas sasaran dan keluaran teramati. Misalnya menambahkan penjaga malam memerlukan jadwal, perubahan radius pandang, teks peringatan dan persistensi. Perubahan pertama bisa berupa satu NPC yang mulai bertugas saat matahari tenggelam.

Tetapkan siapa yang boleh mengubah kontrak bersama. Serahkan daftar tugas dan keputusan yang masih terbuka ke integrator. Tandai kebutuhan di luar kemampuan lingkungan secara eksplisit.

## Masukan

Siapkan brief asli, target pemain, dukungan perangkat, project.json, catatan keputusan dan dependensi di catalog/routes.json.

## Keluaran

Serahkan rencana berurutan, risiko, berkas sasaran dan batas perubahan untuk tiap ID.

## Daftar periksa

- [ ] Baca status aktif dan catat tugas yang belum ditutup. Pertahankan ID yang sudah ada.
- [ ] Periksa plan dan route. Jika muncul warning, catat mekanik yang masih memerlukan desain khusus.
- [ ] Pisahkan satu hasil yang dapat dimainkan dari perluasan. Tiap tahap punya prasyarat, pemilik dan kriteria selesai.
- [ ] Untuk risiko tinggi, tawarkan alternatif yang tetap memenuhi tujuan pemain bila fitur perangkat tidak tersedia.

## Format serah terima

Gunakan [format tim](../workflows/team.md) dan tambahkan rincian khusus peran seperti contoh berikut.

> T01 | pemain mengantar barang | sebelum T03 | preset open-world | src/gameplay.mjs | selesai saat status pengantaran tetap ada setelah muat | pemilik programmer
