# Membuat proyek

1. Tentukan engine dari proyek pengguna. Untuk greenfield, buka [matriks pilihan](engines.md). Periksa batas platform, dukungan WebGL 2, instalasi lokal dan format akhir.
2. Jalankan dari direktori skill. Ganti ../proyek dengan folder baru di luar skill.

```sh
python3 scripts/arunika.py plan "RPG pulau dengan dialog dan patroli NPC" --target web
python3 scripts/arunika.py new ../proyek "RPG pulau dengan dialog dan patroli NPC" --name "Pulau Pijar" --preset rpg
python3 scripts/arunika.py route "dialog npc" --project ../proyek
```

3. Gunakan tujuan pemain dan status kemenangan sebagai batas pekerjaan. Generator memilih preset dengan aturan kata kunci. Terjemahkan detail unik brief ke data/config.mjs, src/gameplay.mjs, model dan antarmuka. Perencana tidak mengirim prompt ke layanan luar.
4. Jalankan `python3 -m http.server 8040 --bind 127.0.0.1 --directory ../proyek` untuk melihat sumber di browser. Buka http://127.0.0.1:8040/ hanya jika dibutuhkan. Tutup server dengan Ctrl+C.
5. Simpan keputusan, ekspor melalui [distribusi](distribution.md), dan lanjutkan sesi berikutnya dari project.json. Jika terminal tidak tersedia, gunakan [mode teks](../references/teks.md) dan isi dokumen sesuai contoh di root.

## Pemilihan preset

Gunakan plan untuk membaca design, warning dan tasks. Contoh brief "game balapan mobil berjudul Lintas Teluk 3 putaran 90 detik" memilih racing dan mengubah laps serta seconds. Istilah pencarian tidak mengubah mesin render. Untuk genre campuran, tentukan mekanik utama lewat --preset lalu tambahkan aturan lainnya melalui [contoh mekanik](new-mechanic.md). Gunakan --name untuk judul eksplisit. Jika tidak ditemukan judul, generator memakai bagian awal brief atau nama contoh saat brief persis sama dengan nama preset.

Perintah route menerima kata seperti pencahayaan, menyimpan, jumping, vehicles atau kamera. Router memakai pencocokan istilah, awalan dan akhiran. Tinjau warning saat hasil kosong. Jalur templates/ pada hasil route merujuk ke toolkit. Setelah new, implementasi permainan yang dapat disunting berada di src/ milik proyek.

## Sebelum membuat aset

Ikuti [urutan wajib](../SKILL.md) per kategori dan [catat pencarian](../references/aset.md) di proyek. Gunakan ID yang sama pada jurnal, impor dan kredit. Jalankan `python3 scripts/sourcing.py ../proyek audit` sebelum distribusi. Aset bawaan yang sudah diverifikasi bisa dipakai ulang secara offline.
