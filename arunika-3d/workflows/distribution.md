# Distribusi

Build memerlukan Playwright Python dan Chromium. Gunakan CHROMIUM untuk executable khusus. Semua target menguji HTML sementara pada SwiftShader. Jangan mengabaikan kegagalan pemuatan, mengganti rig atau menghapus sumber dari manifest. Lihat [kontrak generator](../SKILL.md#aset-wajib-generator).

```sh
python3 scripts/assets.py audit ../proyek
python3 scripts/arunika.py docs ../proyek
python3 scripts/arunika.py build ../proyek --target web --mode production
python3 scripts/arunika.py build ../proyek --target desktop --mode production
python3 scripts/arunika.py build ../proyek --target android --mode production
```

Build produksi menolak placeholder terdaftar dan kredit kosong. Periksa menu Jeda → Kredit pada HTML hasil build dan cocokkan dengan data/assets.json. Pastikan tiap aset CC BY menyertakan kreator, sumber, lisensi, tautan lisensi dan perubahan. Periksa secara manual bahwa tidak ada primitif sementara yang belum terdaftar.

Pilih target yang diperlukan saja. Folder dist/web berisi index.html mandiri, CREDITS.txt dan manifest.json. Build selanjutnya memakai nama baru agar hasil lama tidak hilang. Berkas development memakai profil di build.json bagian development. Hasil produksi membaca bagian production. Pengaturan pemain dapat menimpa profil bawaan.

Pengemas mendukung pola modul lokal statis .mjs milik template dan GLB internal yang terdaftar. Untuk aset tambahan pakai `window.ASSETS?.id_aset || 'assets/imported/id_aset.glb'`. Dynamic import, shader via fetch, audio eksternal, package specifier dan WASM perlu registrasi atau bundler terpisah. Komponen tersebut tidak otomatis menjadi offline. Tinjau kode proyek sebelum menjalankan build dari pengguna lain.

Target [desktop](../platforms/desktop/README.md) menggunakan browser lokal. Target [Android](../platforms/android/README.md) berisi wrapper Capacitor. Saat membagikan hasil, sertakan atribusi dan izin materi. Tidak ada unggahan otomatis.
