# Android melalui Capacitor

Dari root skill gunakan `python3 scripts/arunika.py build /jalur/proyek --target android`. Folder dist/android memuat www/index.html, konfigurasi dan dependensi Capacitor versi 7.4.3. Generator membuat appId dari projectId. Untuk ID milik studio gunakan opsi --app-id id.studio.laut pada perintah new. Untuk proyek lama, ganti id.arunika.pijar di build.json sebelum build Android. Jangan mengganti ID untuk pembaruan aplikasi yang sama.

Diperlukan Node 20+, JDK 21, Android Studio dengan SDK Android 35 dan koneksi saat mengunduh paket. Tinjau package.json. Jalankan dari direktori ekspor setelah menyiapkan perangkat pengembangan sendiri.

```sh
npm install --ignore-scripts
npx --no-install cap add android
npx --no-install cap sync android
npx --no-install cap open android
```

Buat APK debug dari Android Studio atau jalankan `./gradlew assembleDebug` di subfolder android. Hasil biasanya android/app/build/outputs/apk/debug/app-debug.apk. Pada ekspor berikutnya, salin isi www ke proyek native yang dipertahankan dan jalankan sync kembali. Gunakan WebView terbaru dengan WebGL 2 dan import map. Jaga kunci penandatanganan di luar proyek. Distribusi AAB dan penandatanganan memerlukan akun dan keputusan pemilik. Tidak ada SDK atau APK di dalam paket.
