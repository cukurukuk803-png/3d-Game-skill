# Rig dan animasi

1. Periksa model lewat `python3 scripts/kit.py inspect assets/rigs/Knight.glb`. Periksa skin, tulang, rest pose, tinggi panggul dan klip. Gunakan salinan terpisah dari rig sumber dan tujuan.
2. Ambil SkinnedMesh pada tiap salinan. Panggil `rigMap(target,source,overrides)`. Hasil names berisi nama target menuju nama sumber. Pemetaan mengenali beberapa variasi umum seperti Mixamo dan KayKit. Lengkapi nama yang ambigu secara manual dan pastikan rantai tangan dan kaki tidak terbalik.
3. Gunakan `transfer(target,source,clip,overrides,30)`. Helper memakai SkeletonUtils, mengambil sampel pose dan mengembalikan clip serta unmapped. Periksa apakah clip menargetkan node yang memang ada di rig sumber. Untuk struktur tulang, rest pose atau panjang tubuh yang sangat berbeda, gunakan alur Blender di references/rig.md.
4. Lengkapi nama klip avatar dalam animator. Contoh marker pada frame 9 dari 30 adalah pasangan `[.3,'foot']`. Event menggunakan fase klip. Panggil update mixer dahulu, lalu CCD IK dan koreksi arah kepala. Untuk kaki, tempatkan bone target pada tinggi medan dan urutkan links dari sendi terdekat ke atas.
5. Pakai delta rootMotion pada motor yang menangani tabrakan, lalu hapus komponen XZ dari track pose yang sedang dimainkan. Hindari dua sumber gerak. Contoh bawaan memakai motor dan animasi di tempat.
6. Untuk ekspresi dan lip sync, pass mesh yang mempunyai morph target ke face bersama waktu dialog, tabel cue dan alias viseme. Wardrobe menukar node yang tersedia pada rig. Model Knight tidak menyediakan semua bentuk wajah atau pakaian.
