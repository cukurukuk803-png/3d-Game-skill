# Programmer gameplay

Mulai dari satu ID tugas. Telusuri aksi di engine/input, aturan di src/gameplay.mjs dan tampilan di src/ui.mjs. Cari konsumen lain sebelum mengubah fungsi. Utamakan parameter data/config.mjs untuk nilai desain.

Simpan data yang dapat diserialisasi di state permainan. Jangan masukkan scene, referensi DOM atau mixer ke save. Untuk field baru tentukan nilai awal, jalur migrasi, validasi rentang, pemilik mutasi dan kapan event dipancarkan. Untuk aksi sekali tekan pertahankan input sampai langkah simulasi berikutnya.

Kirim fungsi yang berubah, efek terhadap simpanan, konflik dengan tugas lain dan cara memicu hasil kepada integrator.
