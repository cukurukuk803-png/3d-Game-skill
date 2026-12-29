# Evaluasi berpasangan untuk pemilihan preset

Enam brief yang sama dijalankan dua kali per kondisi dengan Qwen2.5-0.5B-Instruct GGUF Q4_K_M. Satu putaran mengizinkan jawaban bebas dan satu putaran memakai grammar tujuh nama preset. Setiap percobaan memakai sesi kosong, CPU, suhu nol, seed 42 dan maksimal 14 token. Prompt sistem sama untuk kedua kondisi. Kondisi dengan Arunika menambahkan keluaran preset dari plan dan nama modul dari route. Tidak ada contoh jawaban lain atau akses jaringan selama inferensi.

| Kriteria | Tanpa Arunika | Dengan plan dan route |
|---|---:|---:|
| Jawaban bebas, nama preset persis | 2/6 | 0/6 |
| Pilihan dibatasi ke tujuh preset | 3/6 | 5/6 |

Skor mengabaikan kapitalisasi dan spasi luar. Berkas [free.json](free.json) dan [enum.json](enum.json) menyimpan semua jawaban, target, topik, rute dan hash model. Pada jawaban bebas model sering menyalin nama modul setelah preset. Pada mode pilihan terbatas, kasus akuntansi tetap salah karena model memilih RPG walaupun CLI mengembalikan blank. Untuk integrasi otomatis baca field preset dari JSON CLI secara langsung. Jangan meminta model menyalin ulang hasil jika aplikasi dapat membacanya sendiri.

Ini mengukur pemilihan genre pada satu model kecil dan enam contoh. Pengaruh skill pada kualitas visual, kode dan durasi produksi game belum diukur. Keluaran CLI memasok rekomendasi secara eksplisit. Evaluasi ini tidak mengisolasi pengaruh membaca SKILL.md. Hasil kecil ini tidak cukup untuk klaim peningkatan umum.

## Reproduksi opsional

Versi node-llama-cpp 3.14.4, Node 24, CPU Linux x64. Gunakan model [Qwen GGUF](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) bernama qwen2.5-0.5b-instruct-q4_k_m.gguf. Cocokkan SHA-256 dengan modelHash. Bobot dan dependensi evaluasi tidak ikut di dalam ZIP. Jalankan dari folder skill, simpan dependensi di luar folder itu.

```sh
mkdir -p ../eval-env
cp eval/paired.mjs ../eval-env/
npm install --prefix ../eval-env --ignore-scripts node-llama-cpp@3.14.4 @node-llama-cpp/linux-x64@3.14.4
node ../eval-env/paired.mjs ../eval-env/model.gguf > ../free.json
node ../eval-env/paired.mjs ../eval-env/model.gguf --enum > ../enum.json
```

Peringatan genre tak dikenal untuk prompt akuntansi dicetak ke stderr. Hasil JSON tetap berada di stdout. Tes otomatis generator memeriksa perilaku fallback ini tanpa memerlukan bobot.

## Perluasan 3.1

[35 brief](extended.json) mencakup lima per preset. [Run parsial Qwen2.5 7B Q4_K_S](extended-7b.json) memakai llama.cpp b13747 CPU dengan grammar tujuh label. Hanya enam pasangan pertama selesai sebelum batas sesi, lima racing dan satu RPG. Skor tanpa dan dengan rekomendasi masing-masing 6/6 dan 6/6. Sampel ini berat sebelah dan tidak mengukur kemampuan model produksi atau mutu game.

Reproduksi dengan server llama.cpp lokal pada 127.0.0.1 port 19572 dan bobot bartowski/Qwen2.5-7B-Instruct-GGUF sesuai hash. Jalankan `python3 eval/local.py --model Qwen2.5-7B-Instruct-Q4_K_S` untuk seluruh set. Untuk model kecil tambahkan `--extended --enum` ke perintah paired.mjs di atas.

## Uji router dan generator tanpa model

Dari checkout, lihat audit/ROUTER.md untuk ekspektasi, hasil pertama dan regresi. Ada 150 prompt pengembangan, 30 pengukuran awal yang kemudian masuk regresi dan 30 kasus terakhir yang disisihkan. Uji ID mencakup semua jalur katalog, termasuk fixture. Uji browser memeriksa 12 preset lewat SwiftShader. Tidak ada pengukuran mutu artistik, editor eksternal, inferensi model atau performa GPU.
