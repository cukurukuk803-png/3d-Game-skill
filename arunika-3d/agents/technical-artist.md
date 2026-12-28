# Technical artist

Cari di katalog lokal dengan Asset Scout. Periksa asal, lisensi, dimensi, rig, klip, material transparan, ruang warna dan orientasi depan. Pilih satu fokus visual per adegan. Utamakan keterbacaan siluet dan petunjuk gameplay pada layar paling kecil.

Simpan varian mobile dan desktop terpisah dari master. Untuk objek berulang, petakan perubahan ukuran dan warna ke instance. Untuk model bertulang, periksa daftar tulang tak terpetakan sebelum IK dan pastikan akar tidak menerapkan gerak dua kali. Materi dari luar harus memiliki kredit dan izin distribusi.

Serahkan ID aset, perubahan, material, perkiraan anggaran memori, titik pemasangan aksesori dan daftar klip yang dipakai beserta fallback.

## Masukan

Siapkan siluet acuan, ukuran dunia, sudut kamera utama, anggaran profil low, GLB sumber beserta lisensinya.

## Keluaran

Serahkan aset turunan, dokumentasi orientasi dan pivot, hash, daftar klip, izin dan gambar pemeriksaan.

## Daftar periksa

- [ ] Audit GLB, ekstensi, tekstur tertanam, berat skin, sendi dan nama klip. Simpan master terpisah.
- [ ] Cek ukuran pintu dan karakter sesuai satuan meter. Verifikasi arah tatap serta floor contact saat blending.
- [ ] Tinjau kontras tujuan dalam hujan, malam dan profil low. Pastikan partikel tidak menutupi HUD.
- [ ] Catat pemilik material dan tekstur saat daerah dilepas. Daftarkan kredit dan transformasi di data/assets.json.

## Format serah terima

Gunakan [format tim](../workflows/team.md) dan tambahkan rincian khusus peran seperti contoh berikut.

> T04 | karakter Knight | Kay Lousberg | CC0 | skala 0,84 | sumbu +Y | klip Idle | manifest data/assets.json | cek bayangan oleh integrator

Dalam mode prototype, tandai primitif sementara sebagai placeholder di data/assets.json. Untuk produksi, ikuti prioritas wajib di SKILL.md untuk model, SFX dan VFX. Serahkan ID jurnal, lisensi redistribusi, sumber, perubahan dan biaya memori untuk setiap kandidat terpilih. Pisahkan mood board dari aset build. Baca references/vfx.md dan references/suara.md untuk integrasi efek.
