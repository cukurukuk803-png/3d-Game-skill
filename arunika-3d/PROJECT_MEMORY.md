# Memori pengembangan Arunika 3D

Dokumen ini mencatat keputusan toolkit. Game hasil generator mempunyai memori sendiri.

## Tujuan

Membantu AI membuat game 3D orisinal di sandbox, menyambung pekerjaan lintas sesi dan membagikan game offline. Pengguna menginginkan isi kode dan aset nyata di dalam ZIP.

## Keputusan yang dipertahankan

- Three.js 0.180.0 dan ES modules lokal tetap menjadi inti. Python 3.9+ menangani perencanaan dan pengemasan tanpa npm. Ekspor juga menjalankan Playwright dan Chromium. Node digunakan untuk Asset Scout. Blender hanya diperlukan untuk pekerjaan editor seperti dekimasi.
- Koleksi 64 sumber, 111 entri aset, 17 model ber-rig dan dua demo terdahulu tetap tersedia di jalur semula. Data pengguna dan kredensial dikecualikan dari metadata contoh.
- Generator membuat direktori baru. Ia menyalin dua GLB UAL dan PNG dari kedua paket Kenney. Hanya tema yang dipilih dan model yang diperlukan masuk ke ekspor. Katalog sumber dan seluruh vendor tidak ikut ke dalam game hasil ekspor.
- Rekam keputusan di project.json melalui CLI. PROJECT_MEMORY.md, TASKS.md dan ARCHITECTURE.md hasil generator adalah tampilan yang dapat diterbitkan ulang. Gunakan NOTES.md untuk tulisan manual yang perlu dipertahankan.
- Pertahankan pemisahan state permainan dan objek GPU. Satu update tetap 60 Hz, satu pemilik perubahan inventaris dan satu klaim hadiah per quest.

## Progres dan pekerjaan selanjutnya

Perencanaan, preset, sistem permainan, impor aset, pengaturan perangkat dan tiga bentuk ekspor telah dihubungkan. Lihat TASKS.md untuk cakupan dan batas per fitur. Untuk sesi lanjutan, identifikasi direktori proyek pengguna terlebih dahulu. Mulai dari tugas pertama yang sesuai dengan permintaan, jangan mengulang proses new pada proyek lama.

## Rilis 3.0.0

Tujuh modul gameplay, identitas Android, pemisahan data, simpanan, kontrol dan pemulihan WebGL telah terhubung. Proyek baru memakai skema metadata 2 dan snapshot sesi 3. Simpanan dua demo yang mengganti tujuan memakai ID baru. Kode orisinal memakai MIT. Lisensi pihak ketiga dipertahankan.

Gunakan tests/generator.py untuk menguji hasil generator, tests/browser.py untuk HTML produksi dan tests/teluk.py untuk Teluk Bara. Evaluasi pemilihan genre memakai enam prompt dan dua format jawaban. Prioritas lanjutan mencakup pengujian perangkat fisik, penandatanganan Android serta cakupan alur bermain penuh di browser untuk preset lain.

## Rilis 3.1.0

111 entri aset. Jurnal pencarian aktif untuk proyek baru. Pertahankan lisensi efek dan periksa salinan gerak saat mengubah fisika. Evaluasi model besar masih terbatas. Lanjutkan dari eval/extended.json untuk pengukuran lengkap.

## Tindak lanjut audit 3.1.0

- Plan dan new berbagi detektor lokal. Simpan keputusan melalui --answer atau note. Mekanik sekunder menjadi tugas integrasi, dan skor seri memerlukan pilihan utama.
- Lima preset baru memakai sesi bersama. Tiga gaya dan tiga kamera bisa dipilih terpisah dari genre. Editor mengekspor rute blank atau dialog visual-novel untuk --level.
- Build produksi tetap menjadi default. Primitif sementara dalam prototype wajib terdaftar sebagai placeholder. Panel kredit dimasukkan saat build. Contoh HTML lama tetap merupakan cuplikan rilis terdahulu.
- Lanjutkan dengan uji perangkat fisik, sesi penuh lewat browser bagi preset baru dan penyempurnaan konten tiap genre. Daftar perluasan ada di TASKS.md.

## Koleksi Studio

Peta awal ada di BACA-DULU.md. Router membaca tabel langsung agar jalur manual dan CLI sama. Materi asli dikelompokkan berdasarkan bidang dan sumber di studio/, di luar runtime dan ekspor game. Sesudah memperbarui sumber, cek commit dan lisensi di catalog/studio-sources.json, buat ulang indeks dengan `python3 -B scripts/studio.py` dan uji pemilihan file dengan `python3 -B tests/studio.py`. Paket tambahan dipisah per bidang. Batas materi lokal saja ada di KREDIT.md.

## Audit total

Gunakan ID pada catalog/studio.json untuk membedakan nama yang sama. Jangan pernah mengaktifkan kumpulan sumber sebagai plugin. Uji ulang rute, indeks dan kemasan setelah mengubah BACA-DULU.md atau studio/. Bukti dan urutan kerja disimpan di audit/PROGRES.md di akar checkout.

## Router bahasa percakapan

Pencarian panduan dan modul lokal memakai interpretasi yang sama dari scripts/studio.py. HP tanpa petunjuk lain dianggap ponsel. Petunjuk statistik di sekitar setiap penyebutan bisa mengubah artinya menjadi nyawa. Rute masalah kontak benda padat mengutamakan fisika. Permintaan umpan balik aksi mengutamakan game-feel. Periksa kedua daftar keluaran CLI dengan audit/test_gaul.py dari checkout, serta kasus batas di tests/studio.py.
