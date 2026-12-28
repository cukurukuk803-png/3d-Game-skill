# Mengoptimalkan game

Bedakan hambatan pengunduhan, memori, simulasi CPU, pergantian material, jumlah segitiga dan resolusi piksel. Pilih satu mekanisme yang menargetkan penyebabnya.

- Dunia besar menggunakan stream dan zona aktif. Simpan fakta dunia di luar objek Three.js. Batalkan pemuatan area yang ditinggal dan lepas geometri per zona. Resource bersama dilepas oleh pemiliknya saat semua zona selesai.
- Gunakan instance untuk mesh dan material berulang. Gunakan LOD dengan hysteresis dan tepi terrain yang sama. Pakai hidden hanya untuk blocker padat yang ukuran kotaknya sepenuhnya berada di dalam geometri.
- Gunakan atlas untuk material sejenis dan pertahankan UV asli di master. Pilih tekstur sRGB untuk albedo dan linear untuk data. Turunkan resolusi render dan bayangan sebelum menghapus tanda bahaya yang perlu dilihat pemain.
- Batas memori di profil adalah taksiran anggaran. Hitung tekstur RGBA8 dari lebar × tinggi × 4, tambah sekitar sepertiga bila menggunakan mipmap. Tambahkan render target, geometri dan memori CPU terpisah.

## Contoh penurunan FPS saat pindah distrik

1. Tetapkan lintasan kamera, kepadatan NPC, preset, resolusi dan perangkat. Pisahkan waktu muat pertama dari tiga lintasan setelah pemanasan.
2. Rekam waktu frame per lintasan, median dan p95 dalam milidetik. Catat renderer.info.render.calls, triangles, jumlah tekstur dan geometri. Bandingkan dengan anggaran 1000 dibagi target FPS.
3. Turunkan resolusi sementara tanpa mengubah simulasi. Jika p95 membaik, ukur bayangan, transparansi dan post-processing satu per satu. Jika tetap, profilkan pembaruan NPC, fisika dan alokasi JS.
4. Saat lonjakan hanya terjadi di batas area, catat waktu unduh, decode, unggah tekstur dan pembuatan collider. Coba pramuat satu zona, batasi pekerjaan per frame dan abaikan hasil permintaan yang sudah kedaluwarsa.
5. Lintasi batas bolak-balik. Bila jumlah resource terus naik, cari listener atau referensi cache yang tertinggal. Lepas material, tekstur dan geometry milik zona saat referensi terakhir selesai.
6. Bandingkan lintasan yang sama setelah satu perubahan. Periksa objek yang muncul mendadak, indikator bahaya, tabrakan, progres NPC dan save setelah kembali.

Laporkan perangkat, p95 awal dan akhir, penggunaan memori, kompromi visual dan cara mengembalikan setelan. Jika perangkat target tidak tersedia, tandai angka perangkat itu belum diukur.
