# Kamera dan cutscene

Tulis perubahan informasi yang harus diterima pemain. Jika satu aksi interaktif menyampaikan hal yang sama, pertahankan kendali pemain. Contoh adegan pendek di halaman ini mengenalkan pintu, memperlihatkan kunci dan mengembalikan pandangan ke jalur.

## Kamera bermain

Gunakan chase(camera,height,{distance:4,lift:1.65,look:1,lag:9}) dari systems/director.mjs. Panggil fungsi hasilnya dengan posisi karakter, yaw dalam radian dan dt. Gunakan argumen terakhir true ketika teleport. Pada layar sempit periksa badan karakter tidak menutupi ancaman di depan. Untuk interior tambahkan sphere cast dari titik bahu ke posisi ideal, pendekkan jarak dengan cepat ketika terhalang, pulihkan perlahan. Implementasi chase memeriksa lantai, dinding vertikal perlu pengujian tambahan.

Mulai FOV vertikal 50–65° untuk kamera orang ketiga, 30–45° untuk detail. Pergerakan kamera mengikuti niat karakter dengan jeda pendek. Hindari putaran mendadak, head bob kuat dan perubahan FOV terus-menerus. Hormati reduced motion dan opsi mengurangi guncangan.

## Timeline siap pakai

```js
import {sequence} from './systems/director.mjs'
let playing=false,unlocked=false
const shot=sequence(camera,[
 {t:0,pos:[-4,2,6],look:[0,1,0],fov:57},
 {t:1.8,pos:[-3,1.7,4],look:[0,1,0],cue:'petunjuk'},
 {t:2,pos:[.8,1.1,1.5],look:[0,1,0],fov:34,cut:true},
 {t:3.2,pos:[.6,1.2,1.3],look:[0,1,0],cue:'kunci',essential:true},
 {t:4.5,pos:[0,2,5],look:[0,1,0],fov:55}
],{cue:id=>{if(id==='kunci')unlocked=true},done:()=>{playing=true}})
// Panggil shot.advance(dt) selama adegan. Skip dengan shot.skip().
```

Kunci dimulai pada t=0, waktu bertambah ketat. cut:true menahan sudut sebelumnya sampai waktu potong. Callback essential diproses saat skip. Buat perubahan state idempoten. Bekukan input yang dapat menembus adegan. Saat kembali, hentikan VO/subtitle, kosongkan input tahan, pulihkan FOV, lakukan snap kamera jika perlu dan kembalikan kontrol.

## Penyutradaraan

- Shot pembuka menjawab tempat dan arah. Tempatkan tujuan pada garis jalan, sorot dengan kontras yang punya alasan di dunia.
- Shot detail menjawab benda mana yang berubah. Potong pada gerakan tangan atau bunyi mekanis. Jaga arah pandang dan sumbu 180° saat percakapan. Rekam pose tangan, kaki dan tatapan sebelum dan sesudah pergantian.
- Shot akhir menjawab aksi berikut. Arah layar harus cocok dengan arah gerak pertama pemain. Izinkan skip sejak frame awal termasuk sesudah restart.
- Uji skip tepat sebelum event, setelah event dan pada frame akhir. Kunci, inventori, status misi dan kamera harus konsisten. Untuk path panjang pertimbangkan spline dan kecepatan berdasarkan jarak. Pelajari sources/theatre-js/theatre/packages/core/src/sequences/ dan vendor/camera-controls.mjs.
