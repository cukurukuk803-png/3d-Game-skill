# Bila agen tidak dapat menjalankan apa pun

Tujuan agen teks adalah memberi file yang benar-benar bisa disalin dan diuji. Sebutkan keterbatasan akses dalam satu kalimat. Hindari mengandalkan impor yang tidak tersedia. Jangan mengaku mengambil repo atau menghasilkan ZIP apabila tidak memiliki sistem file.

Ikuti [alur klarifikasi](klarifikasi.md) sebelum menulis game. Tulis 3–5 baris keputusan di PROJECT_MEMORY.md secara manual.

## Jika pengguna sudah mengekstrak paket

Tulis file pengganti lengkap dengan path relatif. Jelaskan bagian lain yang tetap dibutuhkan. Misalnya buat game/latihan.html dan game/latihan.mjs berikut. Keduanya memakai modul offline paket. Pengguna dapat menjalankan server dari README lalu membuka /game/latihan.html. Gunakan contoh ini untuk mengecek gravitasi sebelum menambahkan model.

```html
<!doctype html><html lang="id"><meta charset="utf-8">
<title>Uji gravitasi</title>
<style>body{margin:0;background:#111}button{position:fixed;top:16px;left:16px;padding:14px}</style>
<button>Jatuhkan lagi</button>
<script type="module" src="./latihan.mjs"></script></html>
```

```js
import * as T from '../vendor/three.mjs'
import {rigidWorld} from './systems/bodies.mjs'
import {lighting} from './systems/light.mjs'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.1,90)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
scene.background=new T.Color(0x394c52)
camera.position.set(4,3,7)
camera.lookAt(0,1.4,0)
function size(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth,innerHeight)
}
size()
addEventListener('resize',size)
lighting(scene,renderer,'senja')
const plane=new T.Mesh(new T.BoxGeometry(12,.4,12),new T.MeshStandardMaterial({color:0x77827a}))
plane.position.y=-.2
plane.receiveShadow=true
const ball=new T.Mesh(new T.SphereGeometry(.42,32,18),new T.MeshStandardMaterial({color:0xe76c32,roughness:.37}))
ball.castShadow=true
scene.add(plane,ball)
const sim=rigidWorld(9.81)
sim.box([12,.4,12],[0,-.2,0])
const body=sim.sphere(.42,[0,3,0],1,ball)
document.querySelector('button').onclick=()=>{
  body.position.set(0,3,0)
  body.velocity.setZero()
  body.angularVelocity.setZero()
  body.wakeUp()
}
let last=performance.now()
renderer.setAnimationLoop(now=>{
  sim.update((now-last)/1000)
  last=now
  renderer.render(scene,camera)
})
```

Hasil yang diharapkan adalah pusat bola berhenti sekitar 0,42 m dari lantai dan tombol mengulangi jatuh. Tambahkan satu perubahan setiap kali. Ubah gravitasi ke 1,62 untuk mengamati durasi di bulan.

## Jika hanya menerima instruksi teks

Gunakan fitur bawaan platform yang benar-benar tersedia. Untuk web tanpa dependensi tulis HTML + WebGL 2 dengan vertex/fragment shader, buffer geometri, kamera perspektif dan depth test. Pilih satu interaksi yang dapat selesai. Hindari menyebut gambar datar sebagai hasil 3D realistis. Siapkan pesan jika context WebGL 2 gagal. Jika hanya cukup untuk rancangan, nyatakan mana pseudocode, berikan contoh input dan hasil uji yang diharapkan. Untuk memakai model nyata, agen atau pengguna tetap memerlukan akses ke berkas aset.
