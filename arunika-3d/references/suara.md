# Efek suara gameplay

## Wajib cari SFX sebelum sintesis

Pisahkan kebutuhan non-dialog dari TTS. Buat daftar event dengan jarak, permukaan, karakter bunyi, volume relatif dan durasi maksimum. Periksa [Freesound](https://freesound.org/search/) dahulu, kemudian Mixkit, [OpenGameArt](https://opengameart.org/) lalu [Kenney Audio](https://kenney.nl/assets/category:Audio). Cari rekaman bersih tanpa musik, dialog atau suara orang yang dapat dikenali. Cek lisensi per klip, bukan hanya halaman hasil. Untuk ZIP berisi materi mentah, tolak pembatasan redistribusi file asli. Hindari NC jika hak komersial dibutuhkan dan ND untuk klip yang perlu diedit. CC BY membutuhkan atribusi lengkap.

~~~sh
python3 scripts/sourcing.py ../proyek start boots sfx "single footstep stone boots"
node scripts/asset-scout.mjs local "footstep" --kind sfx
node scripts/asset-scout.mjs search "footsteps" --sources mixkit --kind sfx --limit 5
node scripts/asset-scout.mjs search "impact" --sources kenney --kind sfx --limit 5
python3 scripts/kit.py assets door --kind sfx
~~~

Ikuti sumber next di [jurnal aset](aset.md) dan catat alasan penolakan secara terpisah. Freesound dan OpenGameArt memerlukan pemeriksaan situs atau arsip berlisensi. Jangan memakai token dalam argumen. Bila belum ada pilihan setelah empat sumber, catat fallback, alasan spesifik dan berkas implementasi sebelum memakai noise sintetis Web Audio. Jika audio tidak dapat diputar, pertahankan teks dan informasi visual.

## Pemetaan event

| Bunyi | Pemicu dan penyaring | Contoh lokal dan penempatan |
|---|---|---|
| Langkah kaki | Saat kaki menyentuh tanah di marker klip jalan atau lari. Jangan memutar saat melayang. | footstep00.ogg dan footstep01.ogg bergantian, dekat kaki |
| Serangan dan benturan | Putar ayunan saat gerak dimulai, benturan hanya setelah hitbox mengenai sasaran. Hindari hit dua kali saat frame terlambat. | knifeSlice.ogg untuk ayunan dan metalClick.ogg untuk kontak logam |
| Item | Setelah transaksi inventaris berhasil. Satu bunyi per ID transaksi. | handleCoins.ogg pada posisi pengambilan |
| Klik dan penolakan UI | Gunakan click atau aktivasi keyboard, jangan menggandakan pointerdown dan click. | click_001.ogg dan error_001.ogg pada bus effects, tanpa atenuasi posisi |
| Pintu | Saat status berganti dari tertutup ke terbuka atau sebaliknya. Sinkronkan engsel dan kunci. | doorOpen_1.ogg dan doorClose_1.ogg di sumber ruang |
| Ambience | Satu loop untuk tiap zona aktif, crossfade saat melewati batas, lepaskan loop lama. | Cari rekaman angin, hujan atau ruang yang menyambung tanpa klik. meadow.mp3 merupakan materi lama Jejak Senja. |

## Integrasi

- Periksa audio terdekompresi, durasi, laju sampel, kanal, clipping dan awal transien. Klip satu tembakan biasanya cukup mono. Potong ruang hening berlebih dan gunakan fade pendek di ujung bila lisensi mengizinkan.
- Daftar lengkap ada di catalog/effects.json. Generator menyalin pilihan untuk preset ke assets/sfx, data/assets.json dan config.effects. Event dipetakan ke sfx_ di templates/base/src/main.mjs. Untuk efek lokal tambahan, salin berkas pilihan, catat metadata dan hash, masukkan jalur ke config.effects, lalu panggil event sesuai nama tanpa awalan sfx_. Sertakan kredit. Build standar menerima OGG Vorbis berlisensi CC0-1.0 atau CC BY 4.0 untuk SFX.
- Jalankan atau lanjutkan AudioContext sesudah interaksi. Decode setiap klip satu kali. Gunakan mixer di engine/audio/index.mjs untuk membatasi suara serentak. AudioBuffer dapat dipakai ulang, AudioBufferSourceNode dipakai sekali. Hentikan loop ketika meninggalkan area dan lepas koneksi sumber pada akhir playback.
- Uji berjalan, berlari, mendarat, gagal mengambil item, klik berulang, dua suara bersamaan, jeda dan muat ulang. Jika browser tidak mendukung format, laporkan kegagalan decode, pertahankan petunjuk visual dan pilih varian berizin yang kompatibel. Jangan beralih diam-diam ke noise.

# Voice, subtitle dan tata suara

## Dari naskah ke hasil

Tentukan bahasa, tujuan, lawan bicara, jarak dan emosi setiap baris. Tulis aksi sebelum kalimat. Contoh arahan untuk penjaga rekaan adalah “Sampaikan dari seberang pintu. Jeda sebentar setelah kata pertama. Akhiri hangat, tanpa berbisik.” Pisahkan arahan dari kata yang dibaca TTS. Gunakan suara generik atau model berizin dan hindari meniru orang nyata tanpa persetujuan.

1. Mulai dari assets/dialogue.json. ID harus unik. Beri nama aset memakai ID stabil agar revisi kalimat tidak memutus referensi. Satu kalimat pendek per aksi biasanya lebih mudah dipotong dan dilokalkan.
2. Buat rencana tanpa memerlukan suara terpasang. Hasil hanya perkiraan waktu. Gunakan durasi WAV setelah proses render.
3. Pilih jalur sesuai kapabilitas. Jika mesin atau suara bahasa Indonesia tidak tersedia, tetap tampilkan teks. Jangan memberi label audio siap bila yang dibuat baru naskah.
4. Uji seluruh kalimat pada volume serupa. Dengarkan nama, angka, singkatan, penekanan, suara napas dan akhir kalimat. Perbaiki pelafalan pada teks TTS terpisah jika perlu. Subtitle tetap bahasa yang wajar dibaca.

```sh
python3 scripts/voice.py assets/dialogue.json --plan
python3 scripts/voice.py assets/dialogue.json --engine espeak --out suara-uji
python3 scripts/voice.py assets/dialogue.json --engine piper --model voices/id_ID.onnx --out suara-piper
```

- Jalur espeak memakai espeak-ng atau espeak di PATH dan suara id. Cocok untuk prototipe sintesis suara. Jalur piper memerlukan executable yang mendukung --model dan --output_file, model ONNX pilihan sendiri dan file .onnx.json yang sesuai. Nama di atas contoh lokasi, tidak ada bobot model di dalam ZIP. Pastikan model cocok bahasa serta lisensinya mengizinkan penggunaan.
- Jalur flite memakai filter FFmpeg flite dan hanya menerima baris berbahasa Inggris. Perintah render membuat direktori baru berisi WAV per ID dan dialogue.json dengan detik aktual. Batasi hak tulis ke folder proyek.
- Jalur browser memakai voice(elemenSubtitle,'id-ID') dan say(teks,{tts:true}). Kode memilih suara lokal dengan bahasa cocok melalui SpeechSynthesis. Aktifkan dari gestur pemain. getVoices dapat kosong saat halaman dimuat. Bila memakai WAV, panggil say(teks,{file:'../suara/intro.wav', duration:detik+.2}). Berkas WAV diutamakan. Tidak ada rekaman VO bawaan.
- Bila agen memiliki alat sintesis suara yang diizinkan pengguna, ikuti prosedur alat tersebut. Buat dialog kering per penutur. Pisahkan efek ruang dan ambience agar teks dapat direvisi. Untuk backend native, pelajari sources/k2-fsa/sherpa-onnx/sherpa-onnx/csrc/. Bagian sumber ini tidak berisi runtime ONNX lengkap atau model terlatih.

## Mixing

Sediakan bus volume utama, dialog, efek dan ambience. Pertahankan dialog utama dekat tengah. Gunakan stereo spasial hanya bila posisi pembicara penting. Turunkan ambience sekitar 6–10 dB saat baris penting dan lepaskan bertahap. Pastikan master tidak clipping. Cek headphone, speaker kecil, mono dan suara dimatikan. Gunakan caption arahan untuk bunyi gameplay penting, misalnya [gerendel terbuka di kanan].

Ambience meadow.mp3 merupakan rekaman sintetis angin dan burung sepanjang sekitar 15 detik. Mulai playback dari tindakan pengguna, set loop, uji sambungan. audio.mjs menyediakan ambience(url).enable(true) serta duck(true). Untuk posisi 3D tempatkan AudioListener di kamera dan PositionalAudio di node sumber. Periksa jarak referensi dalam skala meter, redam frekuensi tinggi untuk dinding, hentikan suara ketika instance dilepas.

## Lip sync

Gunakan model wajah yang benar-benar memiliki morph target atau rig rahang. Lihat nama morphTargetDictionary. Klip humanoid di koleksi tidak menjamin viseme. Buat cue mulut dari rekaman sah misalnya dengan alat Rhubarb yang terpasang sendiri. Beri lipSync(mesh,cues,audio.currentTime,aliases) array entri {start,end,value} dan pemetaan kode viseme ke nama target. Gunakan clock audio agar gerakan tetap sinkron saat FPS turun. Helper memakai bobot biner. Untuk close-up tambahkan transisi 40–80 ms di batas mulut, kedipan dan perubahan tatapan. Akhiri pada mulut netral serta kosongkan subtitle saat skip.
