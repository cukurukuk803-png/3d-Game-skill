# Evaluasi pemilihan panduan

Ekspektasi ditulis sebelum uji. Perintah dari akar checkout memakai `python3 -B audit/test_router.py . /tmp/skor.csv audit/buta.tsv`. Ganti korpus atau akar checkout untuk perbandingan. Benar berarti label target muncul dalam tiga hasil pertama atau hasil kosong tepat untuk tanda minus. Posisi pertama juga menghitung penolakan yang tepat. Satuan adalah prompt, versi awal 9d092a28.

| Korpus | Prompt | Benar ≤3 | Salah | Kosong salah | Benar posisi 1 | Kosong tepat |
| --- | --- | --- | --- | --- | --- | --- |
| [Pengembangan awal](baseline/router.csv) | 150 | 132 | 10 | 8 | 132 | 4 |
| [Pengembangan pertama](uji/router.csv) | 150 | 150 | 0 | 0 | 150 | 4 |
| [Pengembangan akhir](uji/router-akhir.csv) | 150 | 150 | 0 | 0 | 150 | 4 |
| [Pemisahan pertama awal](baseline/holdout.csv) | 30 | 26 | 1 | 3 | 26 | 2 |
| [Pemisahan pertama 6a9a4973](uji/holdout.csv) | 30 | 27 | 0 | 3 | 27 | 2 |
| [Regresi sesudah perbaikan](uji/regresi.csv) | 30 | 30 | 0 | 0 | 29 | 2 |
| [Pemisahan akhir awal](baseline/buta.csv) | 30 | 29 | 0 | 1 | 29 | 3 |
| [Pemisahan akhir 748a3861](uji/buta.csv) | 30 | 30 | 0 | 0 | 30 | 3 |

- [150 kasus](prompts.tsv) dan [30 kasus pertama](holdout.tsv) dibekukan di b35d0d96. Pengukuran terpisah pertama gagal pada simulator kedai kopi, penyimpanan progres dan ejaan multi player. Hasil awal tetap tersimpan. Setelah dipakai sebagai regresi, 30 kasus itu bukan lagi ukuran independen.
- [30 kasus terakhir](buta.tsv) dibekukan di 19d84f6b. Router dibekukan di 748a3861 sebelum pengukuran. Tidak ada perubahan aturan berdasarkan hasil terakhir. Korpus ini disusun manual dan tidak mewakili distribusi penggunaan nyata.
- [ID lengkap](uji/id.csv) diuji satu per satu lewat pencarian. ID folder membedakan host dan salinan identik, nama asli tetap tersedia. Satu fixture hanya bisa dicari melalui ID. SKILL.md utama diakses dari BACA-DULU.md. Tes peta juga memeriksa setiap alias dan versi Phaser di dependensi pengembangan.
- Tes mengukur pilihan panduan. Kualitas artistik, performa GPU dan kualitas keseluruhan produk BELUM-DIVERIFIKASI. Hasil Chromium di [browser-12](akhir/browser-12.txt) memakai pengujian logika dalam browser serta interaksi antarmuka terpisah.
