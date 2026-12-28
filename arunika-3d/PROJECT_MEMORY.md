# Memori pengembangan Arunika 3D

Dokumen ini mencatat keputusan toolkit. Game hasil generator mempunyai memori sendiri.

## Tujuan

Membantu AI membuat game 3D orisinal di sandbox, menyambung pekerjaan lintas sesi dan membagikan game offline. Pengguna menginginkan isi kode dan aset nyata di dalam ZIP.

## Keputusan yang dipertahankan

- Three.js 0.180.0 dan ES modules lokal tetap menjadi inti. Python 3.9+ menangani perencanaan dan pengemasan tanpa npm. Node digunakan untuk Asset Scout. Blender hanya diperlukan untuk pekerjaan editor seperti dekimasi.
- Koleksi 64 sumber, 94 entri aset, 17 model ber-rig dan dua demo terdahulu tetap tersedia di jalur semula. Data pengguna dan kredensial dikecualikan dari metadata contoh.
- Generator membuat direktori baru. Ia menyalin runtime yang relevan dan satu model Knight. Katalog sumber dan seluruh vendor tidak ikut ke dalam game hasil ekspor.
- Rekam keputusan di project.json melalui CLI. PROJECT_MEMORY.md, TASKS.md dan ARCHITECTURE.md hasil generator adalah tampilan yang dapat diterbitkan ulang. Gunakan NOTES.md untuk tulisan manual yang perlu dipertahankan.
- Pertahankan pemisahan state permainan dan objek GPU. Satu update tetap 60 Hz, satu pemilik perubahan inventaris dan satu klaim hadiah per quest.

## Progres dan pekerjaan selanjutnya

Perencanaan, preset, sistem permainan, impor aset, pengaturan perangkat dan tiga bentuk ekspor telah dihubungkan. Lihat TASKS.md untuk cakupan dan batas per fitur. Untuk sesi lanjutan, identifikasi direktori proyek pengguna terlebih dahulu. Mulai dari tugas pertama yang sesuai dengan permintaan, jangan mengulang proses new pada proyek lama.
