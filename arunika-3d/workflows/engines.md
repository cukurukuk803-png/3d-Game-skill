# Pilihan engine

Utamakan proyek yang sudah berlangsung. Cari berkas penanda tanpa memindai direktori cache. Jaga ID aset dan format serialisasi engine.

| Penanda atau kebutuhan | Keputusan | Titik masuk |
|---|---|---|
| HTML, Three.js, sandbox tanpa instalasi | Runtime lokal Arunika | scripts/arunika.py dan templates/ |
| project.godot | Godot 4 | Scene utama, InputMap, CharacterBody3D, NavigationAgent3D, AnimationTree |
| Assets/, Packages/manifest.json dan ProjectSettings/ | Unity | Scene dan prefab aktif, Input System, Animator, ScriptableObject |
| .uproject | Unreal | GameMode, Pawn, Enhanced Input, Behavior Tree, SaveGame |

**Godot.** Pisahkan aturan permainan dalam resource dan node pemilik. Impor GLB melalui Import, samakan sumbu, gabungkan klip pada AnimationTree. Panggil motor di _physics_process. Simpan status ke user://. Gunakan export preset yang cocok dengan versi editor.

**Unity.** Kunci versi editor dan paket. Peta input ke action map, jadwal fisika ke FixedUpdate, angka desain ke ScriptableObject dan interaksi ke komponen prefab. Pilih rig Humanoid hanya bila Avatar valid. Lindungi berkas .meta dan hubungkan scene pada Build Profiles.

**Unreal.** Pertahankan modul dan target C++ yang ada. Pisahkan aturan, pengendali, data aset dan status sesi. Gunakan navmesh bounds dan Blackboard untuk navigasi. Pindahkan animasi dengan IK Rig dan IK Retargeter. Gunakan cook serta package dengan toolchain target.

Ketiganya panduan porting. Generator Arunika menghasilkan proyek Three.js.
