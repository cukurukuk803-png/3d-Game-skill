# Simulasi, input dan gameplay

## Pilih sumber posisi

| Skenario | Sistem | Batas utama |
|---|---|---|
| Jalan, lari dan lompat di heightfield | game/systems/motion.mjs | Satu tinggi untuk tiap x,z. Tanpa terowongan atau platform bertumpuk. |
| Kotak, bola, engsel, pegas, kendaraan | game/systems/bodies.mjs dan vendor/cannon-es.mjs | Collider sederhana, objek cepat perlu substep atau sapuan. |
| Dunia kompleks dan karakter berkapsul | vendor/rapier3d-compat.mjs | WASM perlu izin eksekusi browser. Init satu kali sebelum membuat dunia. |
| Raycast ke lingkungan padat | vendor/three-mesh-bvh.mjs | Bangun ulang atau refit jika geometri berubah. |

Buat input sebagai niat gerak. Baca di tick tetap. Simpan posisi fisika untuk simulasi berikut, gunakan salinan interpolasi untuk kamera dan tampilan. Hindari mengubah posisi body dinamis dari clip animasi. Pakai satu pengendali untuk tiap entitas.

## Resep motor

Contoh untuk file di game/. Unit meter dan detik. Vektor input lokal (0,-1) berarti maju jika kamera menghadap -Z.

```js
import {motor,gravity,fixedStep} from './systems/motion.mjs'
const ground=(x,z)=>.3*Math.sin(x*.4)
const player=motor(ground,{g:gravity.earth,speed:3.8,jump:1.1,
  blocks:[{x:2,z:-1,radius:.6}],bounds:30,maxSlope:43})
const input={x:0,z:0,sprint:false}
const tick=fixedStep(dt=>player.step(dt,input))
// Pada input lompat satu kali panggil player.leap()
// Pada setiap frame panggil tick(deltaSeconds), baca player.p
```

- Tinggi lompatan h memberi kecepatan awal √(2gh). Pada bumi dan h=1,1 m hasilnya 4,65 m/s. Waktu ke puncak sekitar 0,47 s. Ubah g bila dunia memang berbeda, ubah h bila hanya ingin mengubah jangkauan karakter.
- Coyote time 100 ms memberi kesempatan meloncat sesaat setelah lepas tepi. Buffer 130 ms menyimpan tekan sebelum menyentuh lantai. Uji 30, 60 dan 120 FPS dengan jarak yang sama. Ukur tinggi dan waktu mendarat.
- Ubah g ke gravity.moon atau gravity.mars untuk gravitasi seragam. Untuk planet kecil pakai radialGravity([x,y,z],pusat,9.81) pada benda dinamis. Nonaktifkan gravitasi dunia, beri gaya massa × percepatan menuju pusat. Proyeksikan input ke bidang singgung, rotasikan normal karakter menjauhi pusat. Motor heightfield standar tetap berorientasi Y.
- Pisahkan perintah lompat berbasis event dari gerak berbasis tombol tahan. Bersihkan tombol pada blur, pointercancel dan saat jeda. Matikan input gameplay selama cutscene serta layar modal. Bagi perangkat sentuh sediakan tombol yang tidak menutupi tujuan.
- Rintangan silinder di motor mendorong dari samping dan tidak menyediakan lantai di atasnya. Untuk tangga, pintu bergerak dan jembatan gunakan controller shape cast dengan step height, batas kemiringan dan pengecekan headroom. Pada frame panjang buang backlog berlebih untuk menghindari simulasi tertinggal terus.

## Rigid body

```js
import {rigidWorld} from './systems/bodies.mjs'
const physics=rigidWorld(9.81)
physics.box([32,1,32],[0,-.5,0])
const crate=physics.box([.8,.8,.8],[0,2,0],5,crateMesh)
const ball=physics.sphere(.22,[1,2,0],1,ballMesh)
const detach=physics.spring(crate,ball,1.5,28)
// Panggil physics.update(dt) sekali per frame. detach() sebelum remove().
```

Mesh harus berpusat pada pusat massa dalam ruang dunia. Ukuran box adalah ukuran penuh. Untuk koin cepat sapu segmen dari posisi lama ke baru. Hindari collider segitiga dinamis untuk tubuh bergerak. Gunakan beberapa convex hull. Catat lapisan collision agar peluru tak langsung menabrak pemiliknya.

## Membentuk loop

1. Pilih satu verba utama, beri umpan balik dalam frame berikutnya. Untuk memungut benda, validasi jarak dan garis pandang, lalu panggil inventory(capacity).change(id,1). Sembunyikan prop hanya jika operasi berhasil. Simpan ID, cegah event ganda.
2. Untuk musuh, gunakan brain(patrol) yang menghasilkan patrol, chase, search dan idle. Kirim visible dari uji sudut dan raycast aktual. Ingatan target berakhir setelah dua detik secara default. Hitung rute ketika sel tujuan berubah, bukan setiap render.
3. route(start,goal,isOpen) mengembalikan urutan sel termasuk awal dan tujuan. Batasi isOpen ke ukuran peta dan lebarkan rintangan sesuai radius agen. Untuk map besar pilih navmesh dari Yuka atau three-pathfinding. Bedakan jalur kosong, gagal menemukan jalan dan tiba di target.
4. vitals(max,invuln) menyimpan HP dan jeda benturan. Panggil tick(dt), hit(damage), heal(amount). Tentukan checkpoint sebelum bahaya. Kosongkan velocity saat respawn. Hindari menyerang pemain saat baru keluar dari cutscene.
5. checkpoint('level1',1) memakai localStorage jika tersedia. Simpan JSON kecil berisi posisi aman, ID loot, flag dialog dan versi. Periksa tipe dan batas nilai saat load. Gunakan nilai awal saat storage ditolak. Untuk sesi online simpan otoritas transaksi, skor dan kepemilikan di server.

## Rujukan kode nyata

- sources/pmndrs/cannon-es/src/world/World.ts dan src/objects untuk integrator serta kontak.
- sources/pmndrs/ecctrl/src/gravity/useCustomGravity.ts untuk gravitasi berarah.
- sources/jrouwe/JoltPhysics/Jolt/Physics/Character/CharacterVirtual.cpp untuk bentuk kontrol tingkat lanjut.
- sources/dimforge/rapier/src/control/ dan sources/recastnavigation/recastnavigation/ untuk controller dan navigasi.
- sources/Mugen87/yuka/src/ untuk steering, perception dan goal. Gunakan versi ESM di vendor jika ingin memanggil API-nya.
