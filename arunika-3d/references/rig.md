# Rigging dan animasi yang bisa diuji

Untuk proyek hasil new, gunakan [mannequin wajib](../SKILL.md#aset-wajib-generator) di assets/ual. Periksa `Idle_Loop`, `Walk_Loop`, `Sprint_Loop`, `Jump_Loop`, `Death01`, `Melee_Hook` dan `Hit_Knockback` di data/config.mjs. Pustaka Knight berikut berlaku untuk eksperimen di galeri. Ekspor generator memerlukan rig UAL yang sudah diuji.

## Koleksi

| Rangka | Sendi per GLB | Isi |
|---|---:|---|
| Barbarian, Knight, Mage, Rogue, Rogue_Hooded | 41 | 76 klip per model. Idle, Walking_A, Running_A, Jump_Start, Jump_Idle, Jump_Land, Interact, Block dan lainnya. |
| Skeleton_Mage, Skeleton_Minion, Skeleton_Rogue, Skeleton_Warrior | 41 | 95 klip per model. Periksa nama melalui inspect. |
| Fox | 24 | Survey, Walk dan Run. Rubah memerlukan skala yang berbeda dari karakter KayKit. |
| RiggedFigure, RiggedSimple | 19 atau 2 | Satu klip masing-masing untuk memeriksa pipeline. |
| ArunaBot | 19 | Joint_Check. Manekin latihan mekanis yang bisa dibuat ulang dengan Blender. |

Buka galeri dan coba klip per karakter. Jalankan `python3 scripts/kit.py inspect assets/rigs/Knight.glb`. Periksa perbedaan tulang deformasi, kontrol dan socket. Jumlah 766 adalah penjumlahan klip pada file, banyak gerakan digunakan berulang. Jangan menganggap aksi yang sama unik.

## Pasang model di Three.js

```js
import {loader,actor,locomotion} from './systems/actor.mjs'
const gltf=await loader.loadAsync('../assets/rigs/Knight.glb')
const hero=actor(gltf)
scene.add(hero.root)
hero.play('Idle')
const staff=(await loader.loadAsync('../assets/props/staff.gltf')).scene
hero.attach('handslot.r',staff)
// Saat bergerak panggil locomotion(hero,player.p) lalu hero.update(dt)
```

Buat instance kedua dengan actor(gltf) agar tulang dan mixer berdiri sendiri. Ukur arah depan dan tinggi bounding box setelah impor. Jika senjata salah arah, putar pivot senjata pada koordinat socket dan periksa animasi tebasan. Cek apakah senjata bawaan juga perlu disembunyikan. Untuk serangan satu kali gunakan hero.play('Hit_A',.1,1,true), tahan locomotion sampai event finished, dan lepaskan listener setelah selesai. Atur window benturan berdasarkan waktu klip, termasuk pada kecepatan berbeda.

## Dari nol di Blender

1. Duplikasi file kerja. Tetapkan meter, karakter menghadap -Y dengan +Z atas di Blender. Periksa simetri, normal, topologi serta skala. Terapkan rotation/scale pada mesh sebelum bind. Sisakan tiga atau lebih loop di siku dan lutut untuk deformasi lunak.
2. Letakkan origin stabil di pusat kaki. Buat root di tanah untuk root motion bila diperlukan, hips di panggul, spine, chest, neck, head. Sambung bahu ke dada, lengan lalu tangan. Mulai paha dari panggul, sambung betis, kaki dan jari. Gunakan .L/.R dari sudut karakter. Posisikan sendi pada pusat rotasi. Tekuk lutut dan siku sedikit agar arah pole terbaca.
3. Periksa bone roll, arah lokal, dan rest pose. Matikan Deform pada kontrol, target IK dan pole. Untuk IK kaki dua ruas, pasang target pergelangan, chain length dua pada betis, pole di depan lutut. Putar pole angle sampai lutut stabil. Pasang kontrol telapak dan tumit terpisah.
4. Pilih mesh lalu armature. Gunakan Armature Deform with Automatic Weights untuk kulit lunak. Untuk pelat robot berikan bobot 1 ke satu tulang. Bersihkan bobot bocor antar kaki. Terapkan Normalize All, Clean dan Limit Total empat pengaruh bila runtime memerlukannya. Periksa vertex kosong dan scale negatif.
5. Uji tangan di atas kepala, squat, twist badan, lutut 100°, siku 110° dan langkah ekstrem. Jika bahu kolaps, redistribusi bobot klavikula dan upper_arm. Untuk puntiran seperti bungkus permen gunakan twist bone atau corrective shape. Perbaiki di sumber.
6. Pisahkan aksi idle, jalan, lari, lompat dan interaksi. Untuk in-place keluarkan translasi horizontal root yang sudah dipegang motor. Untuk root motion terapkan delta root ke collider, buang transform ganda. Kecepatan klip ≈ kecepatan motor dibagi panjang langkah per detik. Jaga telapak tetap di titik kontak.
7. Bake constraint pada tulang deformasi, cek keyframe pertama dan terakhir untuk loop. Ekspor glTF 2.0 GLB dengan Skinning serta Animations, beri nama aksi eksplisit dan impor kembali di scene kosong. Periksa tekstur dan semua klip dari viewer. Jangan hapus socket yang diperlukan hanya karena tidak punya bobot.

## Skrip latihan dan auto-weight

```sh
blender --background --factory-startup --python-exit-code 1 --python scripts/rig_blender.py -- --out bot-baru.glb
blender --background --factory-startup --python-exit-code 1 --python scripts/rig_blender.py -- --input manusia-tpose.glb --out hasil.glb
python3 scripts/kit.py inspect hasil.glb
```

Skrip membuat scene Blender baru di proses background, menolak objek yang sudah memiliki armature dan menolak menimpa output. Mode input hanya untuk humanoid T-pose berpusat di sumbu tengah, tangan melebar dan kaki di bawah. Lepaskan alas, senjata serta dekorasi sebelum pengukuran. Proporsi estimasi tidak mengenali anatomi secara otomatis. Gunakan --joints koreksi.json untuk mengganti posisi head dan tail tulang dalam satuan bagian dari tinggi total relatif pusat lantai, sesudah impor ke Blender.

```json
{"thigh.L":[[0.065,0,0.50],[0.065,-0.018,0.28]],"shin.L":[[0.065,-0.018,0.28],[0.065,0,0.05]]}
```

Auto-weight dapat gagal untuk komponen tumpang tindih, pakaian berlapis atau mesh terbuka. Perbaiki manual bila perlu. Mode latihan ArunaBot menghasilkan bagian kaku. Hasilnya bukan rig wajah atau tubuh produksi.

## Retarget

Samakan T-pose atau A-pose. Buat peta nama tulang berdasarkan fungsi anatomis. Cocokkan sumbu dan handedness, ukur rasio tinggi panggul. Pindahkan delta rotasi relatif ke rest pose dalam ruang basis yang cocok, skala translasi root. Coba satu langkah dan satu pose tangan sebelum batch. Kunci kaki di fase kontak lalu atur blend IK. Jangan memetakan humanoid langsung ke rubah. vendor/SkeletonUtils.mjs menyediakan clone, retarget, retargetClip. Lihat sources/guillaumeblanc/ozz-animation/src/animation/runtime/ik_two_bone_job.cc dan sources/pixiv/three-vrm/packages/.
