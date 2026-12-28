# Kolaborasi dan serah terima

Peran adalah pembagian tanggung jawab. Dalam sandbox satu agen, lakukan tiap tahap secara berurutan. Jika lingkungan dan pengguna mengizinkan kerja paralel, pisahkan kepemilikan berkas dan tetapkan satu integrator. Panduan peran tidak memulai agen atau layanan.

| Peran | Berkas utama | Serahkan |
|---|---|---|
| [Planner](../agents/planner.md) | brief, TASKS.md | urutan dependensi dan definisi selesai |
| [Desainer](../agents/game-designer.md) | angka, aturan, teks | data rancangan dan konsekuensi pilihan |
| [Programmer](../agents/programmer.md) | engine dan systems | fungsi, migrasi, daftar event dan batas state |
| [Technical artist](../agents/technical-artist.md) | aset dan renderer | varian, ID, skala, kredit, anggaran |
| [Integrator](../agents/integrator.md) | entry, konfigurasi, metadata dan ekspor | hasil gabungan dan sisa pekerjaan |

Sebelum membagi tugas, sepakati skema event, koordinat, pemilik transaksi dan peran yang menyunting entry. Gunakan format berikut untuk setiap serah terima.

```text
ID dan tujuan
Berkas yang diubah
API atau event yang berubah
Dampak pada save dan dependensi
Keluaran yang bisa diamati pemain
Kendala dan pemilik langkah selanjutnya
```
