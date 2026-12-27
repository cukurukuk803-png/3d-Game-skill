# Realisme, pencahayaan dan warna

## Mulai dari objek uji

Buka game/studio.html lewat server. Coba Vintage Oil Lamp untuk membandingkan logam, kaca dan keramik. Ganti ke Boulder 01 untuk menilai detail permukaan kasar. Gunakan sudut kamera tetap, ubah satu pengaturan, simpan preset. Studio menormalkan ukuran objek untuk ditinjau. Dalam game ambil dimensi yang benar dari sumber.

Urutan kerja yang efektif ialah skala, komposisi, arah cahaya, keseimbangan nilai terang, material, atmosfer dan terakhir grading. Untuk realisme, cek ketebalan benda, tepi yang menangkap highlight, variasi skala permukaan dan kontak tanah. Tambahkan bekas aus di area yang benar-benar disentuh. Goresan merata membuat material sulit terbaca.

## Resep adegan

Untuk file modul di game/. scene dan renderer dibuat satu kali. Pilih ukuran shadow map sesuai perangkat.

```js
import * as T from '../vendor/three.mjs'
import {lighting,pbr} from './systems/light.mjs'
const rig=lighting(scene,renderer,'senja',1024)
await rig.sky('../assets/sky/qwantani_sunset.hdr',2.65,.85)
const stone=await pbr(key=>'../assets/'+key,'rock_face_03',2)
const plinth=new T.Mesh(new T.BoxGeometry(2,.65,2),stone)
plinth.position.y=.325
plinth.castShadow=plinth.receiveShadow=true
scene.add(plinth)
```

| Palet | Adegan | Periksa saat meninjau |
|---|---|---|
| senja | perjalanan, perpisahan, lanskap | Ada pemisahan antara warna subjek dan langit. Jaga matahari di sisi yang sama dengan rim. |
| kabut | misteri dan jalur hutan | Objek interaktif tetap punya siluet jelas di jarak aksi. |
| bulan | kerja diam-diam dan area basah | Material hitam tidak kehilangan seluruh detail. Beri satu sumber hangat untuk orientasi. |
| netral | audit bahan dan warna dasar | Benda putih tidak berubah menjadi abu pekat, logam memiliki lingkungan untuk dipantulkan. |

Parameter preset di Studio Cahaya dapat dibaca sebagai JSON. Terapkan look lewat rig.grade, exposure ke renderer.toneMappingExposure, environmentIntensity ke scene.environmentIntensity. Ubah azimuth ke radian lalu putar sun dan environment bersama. Peta hdri merujuk assets/sky/<nama>.hdr. Simpan setelan Kamera dan posisi objek sendiri jika membutuhkan komposisi identik.

## Material yang dapat dipercaya

- Gunakan MeshStandardMaterial untuk kebanyakan objek. MeshPhysicalMaterial untuk clearcoat, transmission atau iridescence pada objek dekat. Uji ketebalan dan latar sebelum memakai transmisi.
- baseColor dan emissive menggunakan sRGB. normal, roughness, AO, metalness dan height adalah data linear. HDR tetap linear. Jangan tambahkan operasi gamma kedua setelah output pass. Kanal ARM biasanya R untuk occlusion, G untuk roughness dan B untuk metallic. Cek metadata.
- Gunakan normal OpenGL. Untuk normal DirectX balik sumbu hijau sekali. Lihat batu di bawah cahaya samping, tonjolan harus terlihat menonjol. Jangan membuat semua objek metalness 1. Cat biasanya dielektrik di atas logam.
- Delapan set 1K berisi diff, nor_gl dan rough. Sesuaikan pengulangan terhadap ukuran dunia. Gunakan variasi makro atau perpaduan dua skala untuk mencegah pola ubin terlihat dari jauh. Matikan anisotropy tinggi pada perangkat lemah.
- Bayangan terlalu berjerawat memerlukan pengecilan frustum dan pengaturan bias. Jika kaki tampak melayang, periksa offset root dan normalBias sebelum menambah gelap. Pastikan lampu dan target masuk scene.

## Komposisi dan suasana

Tentukan fokus utama dengan kontras lokal terbesar. Sekunder mengarahkan mata tanpa menyaingi fokus. Buat bidang depan, jalur utama dan horizon berbeda nilai kabut. Uji grayscale serta thumbnail 200 piksel. Pindahkan tepi atap, pohon atau sinar terang jika memotong kepala karakter. Pada game aksi, beri ruang kosong di arah gerak. Karakter, musuh dan pintu harus dibedakan oleh bentuk atau animasi selain warna.

Gunakan terrain reproducible. Di valley.mjs, seed menghasilkan elevasi, pohon dan batu. Fungsi height yang sama menjadi pendekatan elevasi collider. Periksa error interpolasi mesh di lereng, terutama setelah mengurangi subdivisi. Untuk presisi tinggi, ambil kontak dari segitiga yang sama atau dari heightfield fisika. Untuk rumput, gerakkan ujung berdasarkan posisi dunia. Untuk hujan, kaitkan intensitas partikel dengan suara, partikel benturan, roughness permukaan dan area teduh.

## Pascaproses dan biaya

bloom(renderer,scene,camera,.3) di bloom.mjs mengembalikan composer. Ganti renderer.render dengan composer.render(dt), panggil composer.setSize saat resize. Hindari menggambar scene dua kali. Masukkan DOF hanya saat fokus kamera terencana. Jaga UI tajam. Gunakan bloom pada energi tinggi. Saat bandwidth kecil, kurangi resolusi efek dan jumlah lampu berbayang dulu. Periksa dengan dan tanpa efek.

Lihat kode shader di sources/mrdoob/three.js/src/renderers/shaders/ShaderChunk/, sources/KhronosGroup/glTF-Sample-Renderer/source/Renderer/shaders/ dan sources/godotengine/godot/servers/rendering/renderer_rd/shaders/. Untuk operasi warna bandingkan sources/AcademySoftwareFoundation/OpenColorIO/src/OpenColorIO/ops/ dan sources/pmndrs/postprocessing/src/.
