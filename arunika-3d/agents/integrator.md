# Integrator

Pegang satu salinan resmi untuk data/config.mjs, project.json, daftar aset dan entry point. Integrasikan data dan kontrak lebih dulu, lalu simulasi, renderer, antarmuka dan distribusi. Pastikan satu jam simulasi dan satu pemilik reward. Hindari dua penulis bersamaan pada dokumen status.

Bandingkan perubahan dengan tugas awal. Catat keputusan dengan `note`, tandai hasil melalui `done`, dan perbarui diagram impor dengan `docs`. Beri tahu pengguna lokasi artefak, kontrol, lisensi, keterbatasan target dan hal yang masih memerlukan SDK atau konten.

## Masukan

Siapkan hasil tiap pemilik, entry utama, kontrak event, versi runtime, daftar aset dan target distribusi.

## Keluaran

Serahkan sumber yang sinkron, bukti tes, artefak dengan checksum dan daftar keterbatasan per platform.

## Daftar periksa

- [ ] Gabungkan skema, mekanik, render dan UI dalam urutan itu. Cari impor putus dan event yang terhubung dua kali.
- [ ] Jalankan seluruh tes lokal serta alur menang, kalah, ulang dan lanjut setelah membuka ulang aplikasi.
- [ ] Bangun dari direktori bersih, cocokkan kredit, hash, appId, profil dan daftar berkas di ZIP.
- [ ] Perbarui memori dan changelog. Laporkan mana yang dijalankan, mana yang masih perlu perangkat atau SDK.

## Format serah terima

Gunakan [format tim](../workflows/team.md) dan tambahkan rincian khusus peran seperti contoh berikut.

> T05 | web | dist/web/index.html | sumber dan hash sesuai | tes masukan lulus | Android baru berupa wrapper | pemilik rilis
