# Cakupan 47 sumber Studio

Data awal di 9d092a28 dibandingkan dengan setiap pohon Git di pin manifest. [FILE-HULU.csv](FILE-HULU.csv) memuat setiap jalur, blob Git atau gitlink, hasil perbandingan awal, tindakan, alasan, lokasi tujuan dan perbandingan akhir. [CAKUPAN.csv](CAKUPAN.csv) memisahkan tiga status awal dan jumlah suntingan. Pemeriksaan ulang di [inventaris](akhir/inventaris.txt).

97.979 entri hulu termasuk 11 gitlink. Distribusi membawa 80.171 berkas (81,82% setelah pembulatan), 15.007 hanya lokal dan 2.801 dilewati. Dari 8.590 kecocokan awal dan 89.389 yang semula tidak ada, tidak ditemukan isi berbeda di jalur awal. Sekarang 453 berkas yang diambil berbeda dari blob karena redaksi, metadata, escape NUL atau tautan. Indeks dan manifest buatan Arunika terpisah dari hitungan hulu.

| Sumber di pin | Hulu | Distribusi | Lokal¹ | Dilewati | Cakupan | SKILL publik/hulu | Lisensi utama dan bukti² |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [Donchitos/Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios/tree/abc0de79d6ceb0b5d7aa693945849b3937afbe6a) | 794 | 794 | 0 | 0 | 100.0% | 78/78 | MIT · LICENSE:1 |
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/07bce98d05ba2a91b191a1e5fc543d9ea53dc6d1) | 366 | 353 | 13 | 0 | 96.45% | 83/83 | Apache-2.0 · LICENSE:1 |
| [rehan-remade/universal-modder](https://github.com/rehan-remade/universal-modder/tree/a34eae75732d7fd5e7810abde188063e72829525) | 962 | 908 | 54 | 0 | 94.39% | 39/39 | MIT · LICENSE:1 |
| [htdt/godogen](https://github.com/htdt/godogen/tree/07eaa1d11e82dc15bfdee1fcda994ec09cb6d965) | 25 | 24 | 0 | 1 | 96.0% | 2/2 | MIT · LICENSE.md:1 |
| [nexu-io/opengame](https://github.com/nexu-io/opengame/tree/8b497f8fa76efedcfa763bd20bb793b12366e5a9) | 24681 | 19430 | 3379 | 1872 | 78.72% | 378/378 | Apache-2.0 · LICENSE:1 |
| [CoplayDev/unity-mcp](https://github.com/CoplayDev/unity-mcp/tree/e40654f80611bf838de431cfe450e172096bdb3b) | 2404 | 2350 | 52 | 2 | 97.75% | 4/4 | MIT · LICENSE:1 |
| [hi-godot/godot-ai](https://github.com/hi-godot/godot-ai/tree/a4ea572a052938d789604631da68430210cb817d) | 1101 | 1084 | 16 | 1 | 98.46% | 1/1 | MIT · LICENSE:1 |
| [EpicGames/unreal-engine-skills-for-claude-code-plugin](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin/tree/0e27bde2b55c5d3f6948532f4296aaa3654d8f4b) | 12 | 12 | 0 | 0 | 100.0% | 3/3 | MIT · LICENSE:1 |
| [ZSeven-W/dsh-game-studio](https://github.com/ZSeven-W/dsh-game-studio/tree/b1da6dce35a862783bf301c6c01eb146bcd53f31) | 120 | 110 | 10 | 0 | 91.67% | 2/2 | MIT · LICENSE:1 |
| [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender/tree/b4b723bbe1f26c3c24ac14802c31eabddc50b0d9) | 104 | 97 | 6 | 1 | 93.27% | 0/0 | GPL-3.0-or-later · LICENSE:1 |
| [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills/tree/d26a1324ab74b5e1b952b1f7d5e776231d3aae8e) | 296 | 238 | 42 | 16 | 80.41% | 28/28 | MIT · LICENSE:1 |
| [scenario-labs/skills](https://github.com/scenario-labs/skills/tree/92e3d14afafc7f3644d90ae68b22a31b87e6d879) | 2835 | 2722 | 100 | 13 | 96.01% | 269/269 | MIT · LICENSE:1 |
| [ACE-Music/ACE-Step-1.5](https://github.com/ACE-Music/ACE-Step-1.5/tree/2e59c9d00d62c86ddb3d3b779203a20663f001f7) | 1222 | 1200 | 22 | 0 | 98.2% | 6/6 | MIT kode · LICENSE:1 |
| [microsoft/playwright](https://github.com/microsoft/playwright/tree/004e4aa85abe752ad6450dc812cb338f0f9372ae) | 3132 | 2698 | 413 | 21 | 86.14% | 12/12 | Apache-2.0 · LICENSE:1 |
| [op7418/guizang-game-skill](https://github.com/op7418/guizang-game-skill/tree/6001e56e1eaa60be49e5aa4ef81d08b746a1b4e2) | 21 | 15 | 6 | 0 | 71.43% | 1/1 | AGPL-3.0 · LICENSE:1 |
| [princeton-vl/infinigen](https://github.com/princeton-vl/infinigen/tree/3a33ea7191a9cece395eb572ee6136643b3c2a80) | 2077 | 1821 | 247 | 9 | 87.67% | 0/0 | BSD-3-Clause · LICENSE:1 |
| [microsoft/TRELLIS.2](https://github.com/microsoft/TRELLIS.2/tree/75fbf0183001ed9876c8dbb35de6b68552ee08bd) | 272 | 175 | 96 | 1 | 64.34% | 0/0 | MIT · LICENSE:1 |
| [VAST-AI-Research/UniRig](https://github.com/VAST-AI-Research/UniRig/tree/6793c6640ff01c8fb389f3993434124bb43d2933) | 141 | 127 | 10 | 4 | 90.07% | 0/0 | MIT dan GPL-3.0 · LICENSE:1 |
| [Tencent-Hunyuan/HY-Motion-1.0](https://github.com/Tencent-Hunyuan/HY-Motion-1.0/tree/c71ea6c694d8f221c742ff435d9447fa88f91707) | 67 | 0 | 66 | 1 | 0.0% | 0/0 | Tencent, wilayah terbatas · License.txt:3 |
| [undreamai/LLMUnity](https://github.com/undreamai/LLMUnity/tree/2c30b44020c7899153bbca02ec0faae73916c6ec) | 250 | 227 | 18 | 5 | 90.8% | 0/0 | Apache-2.0 · LICENSE.md:1 |
| [hexgrad/kokoro](https://github.com/hexgrad/kokoro/tree/dfb907a02bba8152ca444717ca5d78747ccb4bec) | 108 | 54 | 54 | 0 | 50.0% | 0/0 | Apache-2.0 · LICENSE:1 |
| [Tencent-Hunyuan/HunyuanVideo-Foley](https://github.com/Tencent-Hunyuan/HunyuanVideo-Foley/tree/df7b005b5023df2a9b73e1d66dd51d452799884e) | 73 | 0 | 73 | 0 | 0.0% | 0/0 | Tencent, wilayah terbatas · LICENSE:3 |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/3988c11e48ba743bba870e5d46c39b879d1c1568) | 12297 | 11375 | 597 | 325 | 92.5% | 30/30 | Apache-2.0 · LICENSE:1 |
| [anthropics/claude-code](https://github.com/anthropics/claude-code/tree/08bd28b3ed83384be527538d2451e99cdc5db250) | 3491 | 0 | 3491 | 0 | 0.0% | 0/0 | Hak cipta Anthropic · LICENSE.md:1 |
| [anthropics/skills](https://github.com/anthropics/skills/tree/719bc4d770751e89b8937629f83a2f87bcdef070) | 484 | 426 | 58 | 0 | 88.02% | 18/20 | Apache-2.0 per skill · skills/*/LICENSE.txt:1 |
| [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers/tree/aeb33c4a7f9761f1428760579209344cbb7cb997) | 533 | 533 | 0 | 0 | 100.0% | 11/11 | MIT/Apache-2.0 dan CC BY 4.0 · LICENSE:1 |
| [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber/tree/d23a8b4b6415ba8df3516a37d379c076c5343e28) | 234 | 189 | 45 | 0 | 80.77% | 0/0 | MIT · LICENSE:1 |
| [pmndrs/drei](https://github.com/pmndrs/drei/tree/cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823) | 598 | 461 | 132 | 5 | 77.09% | 0/0 | MIT · LICENSE:1 |
| [playcanvas/engine](https://github.com/playcanvas/engine/tree/c76b6ff5c608484d46be0047803697ef97634b68) | 3860 | 2854 | 993 | 13 | 73.94% | 0/0 | MIT · LICENSE:1 |
| [BabylonJS/Babylon.js](https://github.com/BabylonJS/Babylon.js/tree/6f8055d8a6f3238d86696ef4e0a60deeac2ca472) | 10384 | 8935 | 1413 | 36 | 86.05% | 4/4 | Apache-2.0 · license.md:1 |
| [Coding-Solo/godot-mcp](https://github.com/Coding-Solo/godot-mcp/tree/1209744fad78f3998f98c7394fd0f6ef50da5281) | 11 | 11 | 0 | 0 | 100.0% | 0/0 | MIT · LICENSE:1 |
| [Tencent-Hunyuan/Hunyuan3D-2](https://github.com/Tencent-Hunyuan/Hunyuan3D-2/tree/f8db63096c8282cb27354314d896feba5ba6ff8a) | 226 | 0 | 226 | 0 | 0.0% | 0/0 | Tencent, wilayah terbatas · LICENSE:3 |
| [Alchemist0823/three.quarks](https://github.com/Alchemist0823/three.quarks/tree/9d0445c5949c7da570f412ad7007efecd0357886) | 302 | 280 | 22 | 0 | 92.72% | 0/0 | MIT · LICENSE:1 |
| [Tonejs/Tone.js](https://github.com/Tonejs/Tone.js/tree/e9aa2416076de5415d69b27aca7879c631b28c8f) | 555 | 487 | 1 | 67 | 87.75% | 0/0 | MIT · LICENSE.md:1 |
| [OpenDCAI/GameFactory-3A](https://github.com/OpenDCAI/GameFactory-3A/tree/b185ac5bc627fb5ebd0d4588a3d39b9c056bd8c5) | 1297 | 1295 | 2 | 0 | 99.85% | 13/13 | Apache-2.0 · LICENSE:1 |
| [johunsang/game-agent-skills](https://github.com/johunsang/game-agent-skills/tree/88fa88b3601d4fe45c74e7fbaa27ac1153d9735a) | 32 | 32 | 0 | 0 | 100.0% | 24/24 | MIT · LICENSE:1 |
| [goahmedben/3d-game-studio](https://github.com/goahmedben/3d-game-studio/tree/f276ca281a472484aa4df6f38265dc688b07cf51) | 97 | 77 | 16 | 4 | 79.38% | 1/1 | MIT · LICENSE:1 |
| [zenstory-ai/oh-story](https://github.com/zenstory-ai/oh-story/tree/31cd89101807a036b8be303f51dc300ccdab4cbc) | 762 | 759 | 2 | 1 | 99.61% | 14/14 | MIT · LICENSE:1 |
| [zenstory-ai/drama-skills](https://github.com/zenstory-ai/drama-skills/tree/590755059d9d0d32c05a06effdabe6a25adc5869) | 446 | 443 | 3 | 0 | 99.33% | 12/12 | MIT · LICENSE:1 |
| [zenstory-ai/novel-to-game](https://github.com/zenstory-ai/novel-to-game/tree/e8dc1cd2f81fb6d1cd8ef3d3220b196635841934) | 1021 | 312 | 570 | 139 | 30.56% | 5/5 | MIT · LICENSE:1 |
| [zenstory-ai/video-recap-skills](https://github.com/zenstory-ai/video-recap-skills/tree/d52e6f6d6498503f13ae60861ce51587e015f872) | 250 | 249 | 1 | 0 | 99.6% | 2/2 | MIT · LICENSE:1 |
| [ChiR24/Unreal_mcp](https://github.com/ChiR24/Unreal_mcp/tree/88e9bb060e90771f3f970cba316b850e2108df79) | 5882 | 5826 | 56 | 0 | 99.05% | 0/0 | MIT · LICENSE:1 |
| [phaserjs/phaser](https://github.com/phaserjs/phaser/tree/f23171b8caf432b53c2600fe4bfdb40a608ea08e) | 3798 | 3752 | 46 | 0 | 98.79% | 33/33 | MIT · LICENSE.md:1 |
| [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge/tree/76e432ef1901038731ef4404508fe63ab9468342) | 1058 | 899 | 155 | 4 | 84.97% | 5/5 | MIT · LICENSE:1 |
| [csdjk/GameDev-AI](https://github.com/csdjk/GameDev-AI/tree/c454a9ae22d8059c6aa92316208452a3cbdd1a89) | 4116 | 1560 | 2326 | 230 | 37.9% | 35/35 | MIT · LICENSE:1 |
| [microsoft/TRELLIS](https://github.com/microsoft/TRELLIS/tree/193e0502b5cb3eb5997ec457d5340e95d09b158e) | 208 | 141 | 66 | 1 | 67.79% | 0/0 | MIT · LICENSE:1 |
| [genex-games/genex-desktop](https://github.com/genex-games/genex-desktop/tree/e4f49d873ba44b44acb932e627af706f3cca1083) | 4974 | 4836 | 109 | 29 | 97.23% | 54/54 | MIT · LICENSE:1 |

¹ Lokal menggabungkan pembatasan lisensi dan hak yang belum dapat dipastikan. Kolom dilewati mencakup media eksternal dengan hak terpisah, pointer LFS tanpa objek, hasil kompilasi, material kredensial, symlink dan gitlink. Angka persentase adalah distribusi dibagi total entri, tanpa menghapus baris dari penyebut. Git mengabaikan studio-lokal/. Pin penuh ada di [manifest](../arunika-3d/catalog/studio-sources.json).

² Nama berkas lisensi relatif ke direktori pada tabel berikut. Periksa pula [daftar lisensi dan pemberitahuan](LISENSI.csv) serta [KREDIT](../arunika-3d/KREDIT.md). Kode asli Arunika MIT. GPL berlaku untuk versi baru MCP for Blender dan subpohon UniRig src/model/michelangelo. Guizang AGPL mencakup persyaratan terkait interaksi melalui jaringan. Pertahankan pemberitahuan, sediakan sumber sesuai lisensi dan tinjau ulang sebelum menautkan atau menyebarkan turunan. Lisensi kode tidak menjamin hak bobot, suara, data, merek atau aset.

Untuk Claude Code, lihat LICENSE.md baris 1. Untuk ketiga repositori Tencent, lihat baris 3, yang mengecualikan Uni Eropa, Inggris dan Korea Selatan. Keempatnya lokal saja. Pada anthropics/skills, 18 direktori memiliki LICENSE.txt. skills/doc-coauthoring/SKILL.md dan template/SKILL.md tanpa lisensi tersendiri tetap lokal.

## Penggunaan alat

³ Jalur relatif ke arunika-3d. Tabel memberi titik masuk penyiapan, bukan izin menjalankan perintah pihak ketiga. Harga saat ini, akses akun, kuota API, biaya komputasi dan kompatibilitas editor eksternal BELUM-DIVERIFIKASI. BUTUH-LAYANAN mencakup koneksi host atau editor lokal dan fitur daring. BUTUH-GPU diterapkan konservatif untuk jalur inferensi atau render yang tidak diuji. PANDUAN-SAJA berarti tidak ada uji runtime pin. Tidak ada klaim SIAP-JALAN bagi alat hulu. Uji Chromium memakai instalasi sistem.

| Sumber | Status | Penyiapan dan kebutuhan | Petunjuk dalam folder³ |
| --- | --- | --- | --- |
| studios | PANDUAN-SAJA | Buka playbook tim di editor dan pilih peran sesuai milestone. | `studio/01-produksi/studios/README.md:104` |
| gamedev | PANDUAN-SAJA | Pilih panduan disiplin dan versi engine. Salin hanya plugin yang ditinjau. | `studio/02-gameplay/gamedev/README.md:108` |
| modder | PANDUAN-SAJA | Pakai panduan mod offline dengan izin pemilik dan toolchain game target. | `studio/02-gameplay/modder/README.md:29` |
| godogen | PANDUAN-SAJA | Cocokkan panduan proyek dengan Godot dan editor target. | `studio/03-engine/godogen/README.md:12` |
| opengame | BUTUH-LAYANAN | Pasang dependensi workspace web sesuai lockfile di proyek terpisah. Layanan model atau publikasi perlu akun dan kredensial. | `studio/04-web/opengame/README.md:47` |
| unity-mcp | BUTUH-LAYANAN | Pasang paket Unity pada editor serta bridge Python menggunakan uv dan klien MCP. | `studio/03-engine/unity-mcp/README.md:50` |
| godot-ai | BUTUH-LAYANAN | Tambahkan plugin Godot dan server Python sesuai pyproject.toml. Konfigurasikan klien MCP. | `studio/03-engine/godot-ai/docs/README.md:25` |
| unreal-skills | BUTUH-LAYANAN | Pasang plugin pada host Claude Code yang diizinkan. Periksa versi editor Unreal. | `studio/03-engine/unreal-skills/README.md:30` |
| dsh | BUTUH-LAYANAN | Hubungkan host agen dan penyedia gambar. Periksa API key dan anggaran kredit. | `studio/04-web/dsh/README.md:118` |
| blender-mcp | BUTUH-LAYANAN | Pasang addon di Blender dan mcp-for-blender dengan uv. Layanan eksternal opsional memakai kunci. | `studio/05-blender/blender-mcp/README.md:36` |
| blender-skills | PANDUAN-SAJA | Buka panduan Blender yang sesuai dan periksa modul Python editor. | `studio/05-blender/blender-skills/README.md:29` |
| scenario | BUTUH-LAYANAN | Pilih skill Scenario dan hubungkan akun serta API key saat memakai layanan. | `studio/06-aset/scenario/README.md:160` |
| ace-step | BUTUH-GPU | Siapkan lingkungan Python, akselerator dan bobot ACE-Step sesuai panduan. Jangan jalankan dalam audit. | `studio/07-audio/ace-step/README.md:100` |
| playwright | PANDUAN-SAJA | Pasang paket Playwright dan browser yang cocok di proyek JS atau Python. Uji Arunika memakai paket sistem terpisah. | `studio/08-qa/playwright/README.md:27` |
| guizang | PANDUAN-SAJA | Baca panduan desain dan periksa kewajiban AGPL serta integrasi model yang dipilih. | `studio/04-web/guizang/README.md:79` |
| infinigen | BUTUH-GPU | Siapkan Blender dan lingkungan Python yang cocok. Render dan akselerasi tidak diuji. | `studio/09-dunia/infinigen/README.md:19` |
| trellis2 | BUTUH-GPU | Sediakan Python, CUDA, dependensi native dan bobot TRELLIS.2. Periksa hak model. | `studio/09-dunia/trellis2/README.md:56` |
| unirig | BUTUH-GPU | Siapkan Python, CUDA, bobot UniRig dan alat konversi rig. Periksa submodul GPL. | `studio/10-karakter/unirig/README.md:70` |
| hy-motion | BUTUH-GPU | Salinan lokal terbatas. Periksa wilayah, bobot HY-Motion, Python dan CUDA. | `studio-lokal/hy-motion/README.md:96` |
| llmunity | BUTUH-LAYANAN | Pasang paket LLMUnity di editor Unity dan sediakan model kompatibel berlisensi. Akselerasi tergantung konfigurasi. | `studio/10-karakter/llmunity/README.md:89` |
| kokoro | PANDUAN-SAJA | Siapkan Kokoro Python, suara dan model berlisensi serta fonemisasi yang diperlukan. Inferensi CPU belum diuji. | `studio/07-audio/kokoro/README.md:7` |
| foley | BUTUH-GPU | Salinan lokal terbatas. Verifikasi wilayah dan izin bobot Foley, Python dan CUDA. | `studio-lokal/foley/README.md:272` |
| hyperframes | BUTUH-LAYANAN | Siapkan proyek Node dan dependensi browser. Akun HeyGen diperlukan untuk layanan daring. | `studio/11-narasi/hyperframes/README.md:87` |
| claude-code | BUTUH-LAYANAN | Salinan lokal terbatas. Gunakan host berlisensi dan akun Anthropic sesuai ketentuan. | `studio-lokal/claude-code/README.md:60` |
| anthropic | PANDUAN-SAJA | Baca lisensi tiap skill sebelum mengaktifkan pada host. Fitur Claude API perlu akun dan kunci. | `studio/12-alat/anthropic/README.md:1` |
| mcp | BUTUH-LAYANAN | Pilih server yang sesuai. Konfigurasikan transport klien MCP, izin direktori dan variabel kredensial per layanan. | `studio/12-alat/mcp/README.md:55` |
| r3f | PANDUAN-SAJA | Pasang React, Three dan @react-three/fiber dengan versi peer yang sesuai. | `studio/04-web/r3f/readme.md:145` |
| drei | PANDUAN-SAJA | Pasang @react-three/drei bersama React Three Fiber dan Three. | `studio/04-web/drei/README.md:21` |
| playcanvas | PANDUAN-SAJA | Pasang playcanvas di proyek JS dan siapkan browser WebGL. | `studio/03-engine/playcanvas/README.md:15` |
| babylon | PANDUAN-SAJA | Gunakan paket @babylonjs/core atau distribusi Babylon yang sesuai dengan proyek. | `studio/03-engine/babylon/readme.md:65` |
| godot-mcp | BUTUH-LAYANAN | Siapkan Node, Godot dan jalur editor untuk server klien MCP. | `studio/03-engine/godot-mcp/README.md:81` |
| hunyuan3d | BUTUH-GPU | Salinan lokal terbatas. Periksa wilayah, bobot Hunyuan3D, Python dan CUDA. | `studio-lokal/hunyuan3d/README.md:173` |
| quarks | PANDUAN-SAJA | Pasang three.quarks bersama three dan pilih modul emisi partikel. | `studio/06-aset/quarks/README.md:19` |
| tone | PANDUAN-SAJA | Pasang tone dan aktifkan Web Audio setelah interaksi pengguna. | `studio/07-audio/tone/README.md:10` |
| gamefactory | BUTUH-LAYANAN | Siapkan host agen dan adapter engine. Periksa biaya serta API key penyedia aset sebelum penggunaan. | `studio/08-qa/gamefactory/README.md:125` |
| game-agent | PANDUAN-SAJA | Pilih panduan desain dan tahap pengembangan di host yang tersedia. | `studio/02-gameplay/game-agent/README.md:33` |
| 3d-studio | PANDUAN-SAJA | Periksa host 3D Game Studio dan dependensi web dari README. | `studio/04-web/3d-studio/README.md:20` |
| story | BUTUH-LAYANAN | Konfigurasikan host agen dan model untuk alur cerita. Periksa biaya per penyedia. | `studio/11-narasi/story/README.md:47` |
| drama | BUTUH-LAYANAN | Konfigurasikan host serta layanan model dan gambar untuk storyboard. | `studio/11-narasi/drama/README.md:63` |
| novel | BUTUH-LAYANAN | Siapkan host adaptasi dan naskah yang diizinkan. Periksa penyedia model dan hak teks. | `studio/11-narasi/novel/README.md:84` |
| recap | BUTUH-LAYANAN | Gunakan input video berizin dan layanan transkripsi atau model sesuai panduan. | `studio/11-narasi/recap/README.md:79` |
| enginewire | BUTUH-LAYANAN | Pasang plugin EngineWire di Unreal dan hubungkan klien sesuai pengaturan editor. | `studio/03-engine/enginewire/README.md:58` |
| phaser | PANDUAN-SAJA | Pasang phaser dengan major yang sesuai proyek. Panduan spesialis di sini khusus Phaser 4. | `studio/03-engine/phaser/README.md:21` |
| sprite-forge | BUTUH-LAYANAN | Siapkan Python dan penyedia gambar bila perlu. Periksa biaya API serta lisensi sprite. | `studio/06-aset/sprite-forge/README.md:83` |
| gamedev-ai | BUTUH-LAYANAN | Pilih workflow aset dan editor. Periksa kunci layanan gambar dan kredit Unity pihak ketiga. | `studio/06-aset/gamedev-ai/README.md:1` |
| trellis | BUTUH-GPU | Siapkan lingkungan Python, CUDA, pustaka native dan bobot TRELLIS beserta izin model. | `studio/09-dunia/trellis/README.md:37` |
| genex | BUTUH-LAYANAN | Siapkan klien Genex dan lingkungan desktop berdasar manifest. Akun diperlukan untuk layanan atau penerbitan. | `studio/01-produksi/genex/README.md:1` |

## Perubahan hulu

[HEAD.csv](HEAD.csv) menyimpan snapshot perbandingan pin dan HEAD. 46 pohon tetap, Babylon.js memiliki 16 perubahan dan satu berkas uji baru untuk unggah instans dan pengikatan material. Perubahan menyentuh picking, buffer, material, mesh dan pengujian. Tidak ada SKILL.md baru. Tidak ada kenaikan pin karena perubahan tersebut belum diuji di toolchain Babylon.
