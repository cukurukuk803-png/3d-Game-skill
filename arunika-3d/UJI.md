# Pengujian Teluk Bara

Dari subfolder teluk-bara jalankan `node --test tests/*.mjs`. Delapan tes mencakup hasil akhir misi dengan kontrol yang disimulasikan dan validasi semua GLB Sketchfab. Browser Chromium headless dengan SwiftShader memuat 22 model, menguji unduhan GLB, kredit, jeda, pengaktifan audio, masuk dan keluar mobil serta peta sentuh. HTML mandiri diuji dengan jaringan dimatikan melalui set_content. Browser cloud memblokir navigasi file langsung. Belum diukur pada ponsel fisik.

# Catatan pengujian

Hasil yang diamati saat paket dibuat di Linux, Python 3.12, Node 24, Blender 4.3 dan Chromium headless dengan renderer software. Gunakan perintah README untuk mengulangi tes lokal.

| Pemeriksaan | Hasil |
|---|---|
| Asset Scout | Selftest internal 13 pemeriksaan, registrasi 12 penyedia. Pencarian lokal rig dan tekstur berfungsi. Pencarian online, pengunduhan dan verifikasi Fox melalui Khronos berhasil. Tujuh aset Poly Haven berhasil diunduh dan diverifikasi. Penyedia lain belum diuji end-to-end. |
| Simulasi | 11 tes Node lulus, termasuk gravitasi, tabrakan, Cannon, Rapier WASM, AI, kamera, dialog dan pencarian aset. |
| Blender | ArunaBot berhasil diekspor dan dimuat, 19 sendi, klip Joint_Check. Export GLB tanpa Draco. Mode auto-weight untuk GLB pengguna perlu evaluasi terpisah per mesh. |
| Galeri | Browser memuat ke-13 rig dan membaca daftar animasi, 64 entri kode, properti dan tekstur. Pemeriksaan mencakup ketersediaan klip, belum meliputi kualitas pose setiap frame. |
| Studio | Ketujuh GLB Poly Haven termuat. Palet bulan dan unduh JSON berhasil. |
| Jejak Senja | Browser dalam mode offline memuat isi MAIN.html, melewati pembukaan, jeda dan lanjut, mengumpulkan tiga serpih, masuk gerbang dan menampilkan Main lagi. HTML dimuat dari isi file ke halaman pengujian karena kebijakan browser cloud memblokir navigasi file langsung. |
| Voice | Validasi naskah lewat --plan lulus. Render suara bahasa Indonesia dengan Piper atau eSpeak dan lip sync wajah produksi belum diuji. Suara browser bergantung pada layanan lokal di perangkat. |

Kompilasi seluruh source hulu, pengukuran GPU fisik dan pengujian ponsel fisik berada di luar tes ini. Sumber rujukan disalin sebagian. Sebagian pustaka memerlukan engine atau build system sendiri bila ingin dipakai sebagai proyek mandiri.
