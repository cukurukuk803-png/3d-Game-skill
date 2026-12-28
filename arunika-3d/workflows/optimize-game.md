# Mengoptimalkan game

Bedakan hambatan pengunduhan, memori, simulasi CPU, pergantian material, jumlah segitiga dan resolusi piksel. Pilih satu mekanisme yang menargetkan penyebabnya.

- Dunia besar menggunakan stream dan zona aktif. Simpan fakta dunia di luar objek Three.js. Batalkan pemuatan area yang ditinggal dan lepas geometri per zona. Resource bersama dilepas oleh pemiliknya saat semua zona selesai.
- Gunakan instance untuk mesh dan material berulang. Gunakan LOD dengan hysteresis dan tepi terrain yang sama. Pakai hidden hanya untuk blocker padat yang ukuran kotaknya sepenuhnya berada di dalam geometri.
- Gunakan atlas untuk material sejenis dan pertahankan UV asli di master. Pilih tekstur sRGB untuk albedo dan linear untuk data. Turunkan resolusi render dan bayangan sebelum menghapus tanda bahaya yang perlu dilihat pemain.
- Batas memori di profil adalah taksiran anggaran. Hitung tekstur RGBA8 dari lebar × tinggi × 4, tambah sekitar sepertiga bila menggunakan mipmap. Tambahkan render target, geometri dan memori CPU terpisah.
