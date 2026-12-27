# Indeks kode yang ikut dalam ZIP

 64 pohon sumber terpilih dengan 6398 file kode atau shader. Buka folder untuk membaca file dan lisensi hulu. Setiap UPSTREAM.json mencatat revisi dan direktori pilihan. Sampel ini untuk dipelajari, bagian build dan dependensi upstream dapat terpisah. Berkas siap impor tersedia di vendor/.

| Bidang | Proyek | File kode | Isi | Contoh lokal |
|---|---|---:|---|---|
| AI | [BehaviorTree/BehaviorTree.CPP](sources/BehaviorTree/BehaviorTree.CPP/) | 128 | Pohon perilaku dan blackboard untuk NPC | [buka](sources/BehaviorTree/BehaviorTree.CPP/include/behaviortree_cpp/flatbuffers/bt_flatbuffer_helper.h) |
| AI | [Mugen87/yuka](sources/Mugen87/yuka/) | 98 | Persepsi, steering, navigasi, fuzzy logic dan tujuan NPC | [buka](sources/Mugen87/yuka/src/yuka.js) |
| AI | [donmccurdy/three-pathfinding](sources/donmccurdy/three-pathfinding/) | 9 | Jalur navmesh dan funnel di Three.js | [buka](sources/donmccurdy/three-pathfinding/src/Builder.js) |
| AI | [isaac-mason/recast-navigation-js](sources/isaac-mason/recast-navigation-js/) | 27 | Binding navigasi Recast dan adaptor Three.js | [buka](sources/isaac-mason/recast-navigation-js/packages/recast-navigation-core/src/arrays.ts) |
| AI | [libgdx/gdx-ai](sources/libgdx/gdx-ai/) | 167 | Steering, perilaku dan pencarian jalur Java | [buka](sources/libgdx/gdx-ai/gdx-ai/src/com/badlogic/gdx/ai/steer/proximities/FieldOfViewProximity.java) |
| AI | [limbonaut/limboai](sources/limbonaut/limboai/) | 146 | Behavior tree dan hierarki state Godot | [buka](sources/limbonaut/limboai/bt/bt_instance.cpp) |
| AI | [recastnavigation/recastnavigation](sources/recastnavigation/recastnavigation/) | 46 | Baking navmesh, pencarian jalur dan simulasi kerumunan | [buka](sources/recastnavigation/recastnavigation/DetourTileCache/Include/DetourTileCacheBuilder.h) |
| Audio | [ValveSoftware/steam-audio](sources/ValveSoftware/steam-audio/) | 291 | Akustik ruang, pantulan dan oklusi suara | [buka](sources/ValveSoftware/steam-audio/core/src/core/custom_scene.h) |
| Audio | [goldfire/howler.js](sources/goldfire/howler.js/) | 2 | Pemutaran suara, pooling dan posisi spasial | [buka](sources/goldfire/howler.js/src/plugins/howler.spatial.js) |
| Audio | [mackron/miniaudio](sources/mackron/miniaudio/) | 2 | Mixer dan playback audio dalam C | [buka](sources/mackron/miniaudio/miniaudio.c) |
| Cutscene | [theatre-js/theatre](sources/theatre-js/theatre/) | 42 | Timeline, keyframe dan interpolasi untuk cutscene | [buka](sources/theatre-js/theatre/packages/core/src/sheets/TheatreSheet.ts) |
| Cutscene | [tweenjs/tween.js](sources/tweenjs/tween.js/) | 14 | Easing dan transisi properti | [buka](sources/tweenjs/tween.js/src/Easing.ts) |
| Dunia | [Auburn/FastNoise2](sources/Auburn/FastNoise2/) | 36 | Graf noise SIMD untuk medan prosedural | [buka](sources/Auburn/FastNoise2/include/FastNoise/Generators/Perlin.inl) |
| Dunia | [Auburn/FastNoiseLite](sources/Auburn/FastNoiseLite/) | 7 | Noise lintas bahasa untuk medan dan awan | [buka](sources/Auburn/FastNoiseLite/JavaScript/test/FastNoiseLite.test.ts) |
| Dunia | [IceCreamYou/THREE.Terrain](sources/IceCreamYou/THREE.Terrain/) | 17 | Pembangkitan dan pelunakan terrain Three.js | [buka](sources/IceCreamYou/THREE.Terrain/src/brownian.js) |
| Dunia | [TokisanGames/Terrain3D](sources/TokisanGames/Terrain3D/) | 50 | LOD, tekstur dan pengelolaan terrain Godot | [buka](sources/TokisanGames/Terrain3D/src/godot_compat.h) |
| Dunia | [Zylann/godot_voxel](sources/Zylann/godot_voxel/) | 183 | Generator voxel dan pembuatan mesh per chunk | [buka](sources/Zylann/godot_voxel/generators/graph/program_graph.h) |
| Dunia | [gkjohnson/three-bvh-csg](sources/gkjohnson/three-bvh-csg/) | 38 | Operasi boolean pada geometri | [buka](sources/gkjohnson/three-bvh-csg/src/core/operations/operationsUtils.js) |
| Dunia | [jwagner/simplex-noise.js](sources/jwagner/simplex-noise.js/) | 1 | Simplex noise 2D, 3D dan 4D | [buka](sources/jwagner/simplex-noise.js/simplex-noise.ts) |
| Dunia | [mapbox/delatin](sources/mapbox/delatin/) | 1 | Triangulasi adaptif heightmap | [buka](sources/mapbox/delatin/index.js) |
| Dunia | [mapbox/earcut](sources/mapbox/earcut/) | 1 | Triangulasi poligon dengan lubang | [buka](sources/mapbox/earcut/src/earcut.js) |
| ECS | [SanderMertens/flecs](sources/SanderMertens/flecs/) | 424 | Komponen, kueri dan scheduler sistem C/C++ | [buka](sources/SanderMertens/flecs/src/addons/json/serialize_query_info.c) |
| ECS | [skypjack/entt](sources/skypjack/entt/) | 96 | Registry komponen dan dispatch event C++ | [buka](sources/skypjack/entt/src/entt/locator/locator.hpp) |
| Fisika | [DanielChappuis/reactphysics3d](sources/DanielChappuis/reactphysics3d/) | 198 | Rigid body, collider dan joint C++ | [buka](sources/DanielChappuis/reactphysics3d/src/memory/SingleFrameAllocator.cpp) |
| Fisika | [avianphysics/avian](sources/avianphysics/avian/) | 131 | Simulasi fisika berbasis ECS untuk Bevy | [buka](sources/avianphysics/avian/src/utils.rs) |
| Fisika | [dimforge/rapier](sources/dimforge/rapier/) | 425 | Solver rigid body Rust, collision, gravity dan kontrol karakter | [buka](sources/dimforge/rapier/crates/rapier2d/tests/speed_cap.rs) |
| Fisika | [erincatto/box3d](sources/erincatto/box3d/) | 110 | Pemecahan kendala dan kontak 3D | [buka](sources/erincatto/box3d/src/platform.h) |
| Fisika | [gkjohnson/three-mesh-bvh](sources/gkjohnson/three-mesh-bvh/) | 78 | Raycast, shapecast dan uji tumbukan mesh | [buka](sources/gkjohnson/three-mesh-bvh/src/webgl/MeshBVHUniformStruct.js) |
| Fisika | [godot-jolt/godot-jolt](sources/godot-jolt/godot-jolt/) | 124 | Integrasi Jolt dalam Godot | [buka](sources/godot-jolt/godot-jolt/src/joints/jolt_joint_impl_3d.cpp) |
| Fisika | [jrouwe/JoltPhysics](sources/jrouwe/JoltPhysics/) | 546 | Gravity, rigid body, kendaraan, constraint dan ragdoll | [buka](sources/jrouwe/JoltPhysics/Jolt/Physics/StateRecorder.h) |
| Fisika | [jrouwe/JoltPhysics.js](sources/jrouwe/JoltPhysics.js/) | 11 | Binding JS dan contoh interaksi fisika | [buka](sources/jrouwe/JoltPhysics.js/Examples/js/object_stream.js) |
| Fisika | [pmndrs/cannon-es](sources/pmndrs/cannon-es/) | 62 | Gravitasi, joint, bentuk collider dan kendaraan JS | [buka](sources/pmndrs/cannon-es/src/utils/Octree.ts) |
| Jaringan | [colyseus/colyseus](sources/colyseus/colyseus/) | 43 | Server multiplayer berbasis room | [buka](sources/colyseus/colyseus/packages/core/src/matchmaker/driver.ts) |
| Kamera | [raysan5/raylib](sources/raysan5/raylib/) | 2 | Kamera dan model 3D di C | [buka](sources/raysan5/raylib/src/rcamera.h) |
| Kamera | [yomotsu/camera-controls](sources/yomotsu/camera-controls/) | 8 | Orbit, dolly, pembatas kamera dan transisi | [buka](sources/yomotsu/camera-controls/src/utils/math-utils.ts) |
| Karakter | [pmndrs/ecctrl](sources/pmndrs/ecctrl/) | 34 | Kamera, penggerak karakter dan gravitasi kustom | [buka](sources/pmndrs/ecctrl/src/input/Joystick.tsx) |
| Lighting | [KhronosGroup/glTF-Sample-Renderer](sources/KhronosGroup/glTF-Sample-Renderer/) | 35 | Shader PBR dan pencahayaan lingkungan glTF | [buka](sources/KhronosGroup/glTF-Sample-Renderer/source/Renderer/shaders/animation.glsl) |
| Lighting | [bevyengine/bevy](sources/bevyengine/bevy/) | 116 | PBR, pencahayaan, animasi, kamera dan efek pascaproses | [buka](sources/bevyengine/bevy/crates/bevy_light/src/volumetric.rs) |
| Lighting | [godotengine/godot](sources/godotengine/godot/) | 152 | Shader renderer Godot dan fisika objek 3D | [buka](sources/godotengine/godot/servers/rendering/renderer_rd/shaders/effects/fsr_upscale.glsl) |
| Matematika | [AcademySoftwareFoundation/Imath](sources/AcademySoftwareFoundation/Imath/) | 41 | Vektor, matriks, transformasi dan angka half | [buka](sources/AcademySoftwareFoundation/Imath/src/Imath/ImathFrame.h) |
| Narasi | [YarnSpinnerTool/YarnSpinner](sources/YarnSpinnerTool/YarnSpinner/) | 35 | Runtime percakapan, variabel dan pilihan bercabang | [buka](sources/YarnSpinnerTool/YarnSpinner/YarnSpinner/YarnSpinner.Markup/IAttributeMarkerProcessor.cs) |
| Narasi | [dialogic-godot/dialogic](sources/dialogic-godot/dialogic/) | 168 | Modul cerita, karakter dan dialog Godot | [buka](sources/dialogic-godot/dialogic/addons/dialogic/Modules/Choice/node_choice_button.gd) |
| Narasi | [inkle/ink](sources/inkle/ink/) | 34 | Runtime cerita interaktif C# | [buka](sources/inkle/ink/ink-engine-runtime/ControlCommand.cs) |
| Narasi | [y-lohse/inkjs](sources/y-lohse/inkjs/) | 149 | Penerjemah Ink untuk web | [buka](sources/y-lohse/inkjs/src/compiler/Parser/ParsedHierarchy/Variable/VariableReference.ts) |
| Pipeline | [101arrowz/fflate](sources/101arrowz/fflate/) | 3 | Kompresi ZIP dan DEFLATE untuk penyimpanan level | [buka](sources/101arrowz/fflate/src/node-worker.ts) |
| Pipeline | [donmccurdy/glTF-Transform](sources/donmccurdy/glTF-Transform/) | 95 | Struktur dan optimasi aset glTF | [buka](sources/donmccurdy/glTF-Transform/packages/core/src/utils/image-utils.ts) |
| Pipeline | [zeux/meshoptimizer](sources/zeux/meshoptimizer/) | 22 | Penyederhanaan mesh serta optimasi vertex dan indeks | [buka](sources/zeux/meshoptimizer/src/allocator.cpp) |
| QA | [BabylonJS/Spector.js](sources/BabylonJS/Spector.js/) | 163 | Pemeriksaan draw call dan state WebGL | [buka](sources/BabylonJS/Spector.js/src/backend/utils/originFunctionHelper.ts) |
| QA | [KhronosGroup/glTF-Validator](sources/KhronosGroup/glTF-Validator/) | 54 | Validasi buffer, accessor dan struktur glTF | [buka](sources/KhronosGroup/glTF-Validator/lib/src/gl.dart) |
| QA | [dataarts/dat.gui](sources/dataarts/dat.gui/) | 22 | Kontrol untuk mengatur parameter saat runtime | [buka](sources/dataarts/dat.gui/src/dat/color/interpret.js) |
| QA | [georgealways/lil-gui](sources/georgealways/lil-gui/) | 12 | Panel tuning untuk lighting dan kamera | [buka](sources/georgealways/lil-gui/src/ColorController.js) |
| QA | [mrdoob/stats.js](sources/mrdoob/stats.js/) | 1 | Pengukuran frame time dan FPS | [buka](sources/mrdoob/stats.js/src/Stats.js) |
| Render | [GPUOpen-Effects/FidelityFX-FSR](sources/GPUOpen-Effects/FidelityFX-FSR/) | 2 | Upscaling spasial dan penajaman gambar | [buka](sources/GPUOpen-Effects/FidelityFX-FSR/ffx-fsr/ffx_fsr1.h) |
| Render | [mrdoob/three.js](sources/mrdoob/three.js/) | 710 | Renderer, kamera, material, math dan skeletal animation | [buka](sources/mrdoob/three.js/src/renderers/common/ClippingContext.js) |
| Rigging | [KhronosGroup/glTF-Blender-IO](sources/KhronosGroup/glTF-Blender-IO/) | 132 | Impor dan ekspor glTF Blender, tulang serta animasi | [buka](sources/KhronosGroup/glTF-Blender-IO/addons/io_scene_gltf2/blender/exp/animation/sampled/shapekeys/sampler.py) |
| Rigging | [guillaumeblanc/ozz-animation](sources/guillaumeblanc/ozz-animation/) | 147 | Animasi skeletal, blending, sampling dan IK | [buka](sources/guillaumeblanc/ozz-animation/include/ozz/base/maths/internal/simd_math_config.h) |
| Rigging | [jsantell/THREE.IK](sources/jsantell/THREE.IK/) | 7 | Rantai inverse kinematics Three.js | [buka](sources/jsantell/THREE.IK/src/IKHelper.js) |
| Rigging | [lo-th/fullik](sources/lo-th/fullik/) | 32 | Solver IK FABRIK dan batas putaran tulang | [buka](sources/lo-th/fullik/src/helper/BoneHelper.js) |
| Rigging | [pixiv/three-vrm](sources/pixiv/three-vrm/) | 136 | Avatar humanoid, ekspresi wajah dan spring bones | [buka](sources/pixiv/three-vrm/packages/three-vrm-core/src/humanoid/VRMRig.ts) |
| Sistem | [developit/mitt](sources/developit/mitt/) | 1 | Event bus kecil untuk input dan misi | [buka](sources/developit/mitt/src/index.ts) |
| Sistem | [pmndrs/zustand](sources/pmndrs/zustand/) | 16 | Penyimpanan state aplikasi dan UI | [buka](sources/pmndrs/zustand/src/vanilla.ts) |
| Suara | [k2-fsa/sherpa-onnx](sources/k2-fsa/sherpa-onnx/) | 57 | Implementasi TTS lokal termasuk VITS dan Kokoro | [buka](sources/k2-fsa/sherpa-onnx/sherpa-onnx/csrc/offline-tts-zipvoice-model-config.cc) |
| Warna | [AcademySoftwareFoundation/OpenColorIO](sources/AcademySoftwareFoundation/OpenColorIO/) | 214 | Transformasi warna, exposure dan LUT | [buka](sources/AcademySoftwareFoundation/OpenColorIO/src/OpenColorIO/ops/fixedfunction/FixedFunctionOpData.h) |
| Warna | [pmndrs/postprocessing](sources/pmndrs/postprocessing/) | 244 | Bloom, depth of field, LUT, vignette dan tone mapping | [buka](sources/pmndrs/postprocessing/src/passes/BoxBlurPass.js) |
