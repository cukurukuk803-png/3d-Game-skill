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
