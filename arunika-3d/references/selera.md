# Menilai sebagai pemain, menulis sebagai karakter

Gunakan rubrik ini untuk menilai keputusan desain secara eksplisit. AI dapat mengamati, membandingkan dan mengemukakan dugaan. Catat pendapat pemain sungguhan hanya bila ada playtest sungguhan. Jangan menciptakan kutipan, hasil survei atau klaim emosi yang belum diukur.

## Tiga putaran evaluasi

1. **Pemain baru.** Tonton lima detik tanpa suara. Tulis apa yang terlihat dulu, tindakan yang masuk akal, dan arah yang diharapkan. Jika pemain harus membaca paragraf untuk menebak arah, perbaiki garis jalan atau landmark sebelum menambah teks.
2. **Pemain yang sudah paham.** Lakukan tujuan dua kali. Cari waktu menunggu tanpa keputusan, jarak ulang setelah gagal, respons input dan kejelasan penyebab gagal. Sebutkan detik atau lokasi spesifik. Singkirkan satu penghalang yang tidak memberi pilihan.
3. **Pemain yang menguji batas.** Berbalik, melompat ke sudut, mematikan suara, menekan skip, menjeda saat jatuh, memakai layar sempit. Periksa informasi tetap utuh. Coba warna monokrom dan kontrol satu tangan jika relevan.

Bandingkan A dan B dari kamera dan kondisi awal yang sama. Ubah satu hal. Tulis kelebihan serta kerugian, pilih berdasarkan tujuan pemain. Skor 0 berarti gagal, 1 berarti bisa dengan bantuan, 2 berarti jelas mandiri. Nilai orientasi, rasa kontrol, respons aksi, konsekuensi, komposisi, koherensi material, ritme, aksesibilitas dan pemulihan dari kesalahan. Jangan tutupi soft-lock, crash atau hilangnya kontrol dengan rata-rata tinggi.

Contoh evaluasi konkret: pada persimpangan pertama cahaya paling terang ada di jendela buntu. Redupkan jendela dan pindahkan obor ke pangkal jembatan. Ulangi dari posisi spawn tanpa HUD dan catat pilihan arah pertama. Jika keputusan tetap salah, cek bentuk jalannya. Hindari kritik kabur seperti “kurang premium”.

## Menghindari kebosanan

Pilih pola ajarkan, beri variasi, lalu uji penguasaan. Contoh dengan satu mekanik senter untuk tiga area. Di area pertama pemain menyinari simbol di dinding. Kedua, simbol terlihat sebagian melalui pantulan. Ketiga, pemain memilih antara menahan cahaya untuk membuka pintu atau memeriksa jalur pulang. Beri ruang tenang setelah tantangan. Jangan menambah sistem baru bila masalahnya adalah waktu tempuh.

Untuk setiap 20–40 detik cuplikan, tandai perubahan tujuan, risiko atau pengetahuan. Angka ini hanya lensa audit. Jalan panjang bisa tepat untuk rasa sepi bila suara, pemandangan atau antisipasi tetap berkembang.

## Humor yang punya konteks

Tetapkan suara karakter. Penjaga tua bicara hemat dan ingin dianggap kompeten. Mekanik optimistis menamai setiap kerusakan sebagai fitur. Pemandu gugup terus memberi arah lalu mengoreksi diri. Pilih satu sudut pandang dalam satu momen. Sumber kelucuan yang berguna ialah beda ekspektasi dengan hasil, objek yang bereaksi terlalu serius, pengulangan dengan perubahan dan callback setelah konsekuensi terlihat.

| Kejadian | Respons | Kapan dihilangkan |
|---|---|---|
| Pemain kembali ke batu yang sama | “Kata peta, lurus. Kata batu, coba lagi.” | Ada musuh, tutorial atau dialog penting |
| Pintu raksasa baru terbuka sedikit | “Bagus. Sekarang kita tinggal jadi amplop.” | Celah tidak terlihat atau langsung dilewati |
| Mekanik memperbaiki bel yang sebelumnya diam | Bunyi kecil. Mekanik membungkuk berlebihan. | Sudut kamera tak memperlihatkan gestur |
| Bel tadi membangunkan seluruh menara | “Ternyata volumenya di menara sebelah.” | Pemain belum mengalami momen pertama |

Atur jeda setelah aksi, umumnya 0,3–0,8 detik untuk reaksi singkat. Potong penjelasan lelucon. Jangan jadikan kekurangan pemain, identitas atau kegagalan berulang sebagai bahan ejekan. Setelah gagal, pertama kembalikan kontrol. Sediakan mute dan subtitle. Jika petunjuk penting bersamaan, petunjuk menang.

```js
import {barks} from './systems/play.mjs'
const choose=barks([{id:'gate',event:'gap',text:'Sekarang kita tinggal jadi amplop.'}],45)
const line=choose('gap',elapsedSeconds,combatActive||dialogueActive)
if(line) captions.say(line)
```

barks mencegah ID berulang selama instance hidup dan menerapkan jeda global. Bila state disimpan, simpan juga kejadian yang sudah terlihat. Untuk cerita sensitif, pertimbangkan hening atau humor visual halus. Uji lelucon dengan dan tanpa teks. Pertahankan jika memperjelas karakter tanpa memperlambat aksi.

## Format keluaran kritik

Tulis observasi yang dapat dicek, akibat yang diduga, perubahan terkecil dan hasil tes ulang. Pisahkan dugaan dari hasil pengamatan. Jika hanya menerima kode, prioritaskan masalah yang bisa dibuktikan dari kode dan nyatakan bagian visual atau audio yang belum dapat dinilai.
