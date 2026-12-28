# Efek visual permainan

## Cari paket sebelum menulis shader

Tulis tujuan isyarat, durasi, kamera, ukuran dunia, kebutuhan alpha dan izin distribusi. Cari paket jadi di [Kenney](https://kenney.nl/assets), [Mixkit](https://mixkit.co/) lalu [OpenGameArt](https://opengameart.org/). Cari kata seperti fire sprite, smoke puff, explosion sprite atlas, magic burst atau slash. Tinjau halaman aset dan isi lisensi. Mixkit dalam CLI hanya untuk efek suara. Periksa penawaran visualnya secara manual. Jangan gunakan efek video berlatar hitam seperti PNG transparan tanpa memeriksa format dan hak modifikasinya.

~~~sh
python3 scripts/sourcing.py ../proyek start fog_puff vfx "smoke puff alpha sprite"
node scripts/asset-scout.mjs search "particle" --sources kenney --kind image --limit 5
node scripts/asset-scout.mjs local "smoke" --kind vfx
python3 scripts/kit.py assets magic --kind vfx
~~~

Bila paket siap pakai tidak cocok, coba tekstur berizin dari sumber tadi memakai THREE.Sprite untuk satu kilatan atau THREE.Points untuk banyak partikel. Catat tahap three-texture dan hasilnya. Hanya setelah seluruh tahap gagal boleh menulis shader atau efek partikel sepenuhnya dari nol. Catat alasan, sumber dan pencipta dalam [manifest pencarian](aset.md). Untuk gambar konsep gunakan jalur reference. Gambar mood board tidak boleh menjadi sprite.

## Efek yang tersedia di paket

| Aset Kenney CC0 | Pemakaian yang disarankan | Hal yang diamati |
|---|---|---|
| flame_05.png | Nyala singkat, 0,15–0,35 detik | Hindari paparan tinggi terus-menerus |
| smoke_01.png | Asap naik mengikuti arah angin | Transparansi normal dan tepi lunak |
| spark_01.png | Percikan benturan | Arah dari normal permukaan dan sedikit gravitasi |
| magic_01.png | Isyarat sihir atau persiapan serangan | Beri tanda bentuk berbeda untuk pemain buta warna |
| slash_04.png | Jejak ayunan dan aktivasi | Ikuti event sekali, hentikan setelah 0,25 detik |
| muzzle_01.png | Kilatan singkat pada drone | Hanya saat aksi benar-benar dipicu |

Sumber asli, perubahan dan SHA-256 ada di catalog/effects.json. assets/vfx berisi tekstur individual. Lisensi paket menyertakan kredit pembuat filter. Lihat [pemberitahuan](../licenses/Kenney-particle-pack-80-sprites.txt).

## Contoh implementasi dan anggaran

Preset memakai TextureLoader dan SpriteMaterial pada templates/base/src/rendering.mjs. Cari flashMap dan burst. Gunakan URL window.ASSETS.vfx_slash dari build atau jalur config.effects.vfx_slash saat membuka sumber lewat HTTP. Tekstur warna memakai SRGBColorSpace. Gunakan depthTest dan matikan depthWrite pada sprite transparan. Gunakan additive blending hanya untuk cahaya yang memang memancar. Asap menggunakan normal blending.

1. Muat tekstur sekali. Untuk atlas hitung kolom dan baris dari indeks frame. Ubah offset dan repeat pada tekstur milik instance atau gunakan UV per instance. Hindari mutasi UV bersama.
2. Ambil posisi dari transform objek saat event terjadi. Simulasi menentukan hit. Efek hanya menggambarkan hasil. Untuk ledakan gabungkan satu kilatan pendek, percikan menjauh dan asap lebih lambat. Batasi overdraw di depan kamera.
3. Mulai dengan satu sprite dan satu timer. Jika beberapa kejadian harus terlihat bersamaan, gunakan pool terbatas. Gunakan dt dalam detik dan jadikan umur maksimum batas keras. Lepas material dan tekstur hanya sesudah pemilik terakhir selesai.
4. Pada profil low, kurangi jumlah lapisan, ukuran layar dan laju emisi sebelum mengurangi keterbacaan tanda bahaya. Bandingkan frame terburuk ketika banyak efek saling menutupi. Pastikan pergantian scene tidak meninggalkan sprite lama.
5. Untuk bloom dan penyesuaian akhir periksa engine/rendering/post.mjs. Efek pascaproses mengolah hasil render. Ia tidak memasok tekstur partikel. Sediakan mode kilatan rendah dan periksa kontras di latar terang maupun gelap.
