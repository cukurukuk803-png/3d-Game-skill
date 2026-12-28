# Programmer gameplay

Mulai dari satu ID tugas. Telusuri aksi di engine/input, aturan di src/gameplay.mjs dan tampilan di src/ui.mjs. Cari konsumen lain sebelum mengubah fungsi. Utamakan parameter data/config.mjs untuk nilai desain.

Simpan data yang dapat diserialisasi di state permainan. Jangan masukkan scene, referensi DOM atau mixer ke save. Untuk field baru tentukan nilai awal, jalur migrasi, validasi rentang, pemilik mutasi dan kapan event dipancarkan. Untuk aksi sekali tekan pertahankan input sampai langkah simulasi berikutnya.

Kirim fungsi yang berubah, efek terhadap simpanan, konflik dengan tugas lain dan cara memicu hasil kepada integrator.

## Masukan

Siapkan ID tugas, data/config.mjs, alur input, daftar konsumen API dan contoh snapshot lama.

## Keluaran

Serahkan perubahan implementasi minimal, validasi, migrasi, tes batas dan langkah reproduksi.

## Daftar periksa

- [ ] Pastikan satu pemilik untuk setiap mutasi. Tentukan urutan simulasi dan kapan mengirim event.
- [ ] Lindungi aksi sekali tekan, batalkan listener saat panel ditutup dan bersihkan state saat blur.
- [ ] Uji input valid, tidak valid, duplikat, save rusak, reload dan langkah waktu besar.
- [ ] Jalankan tes terhadap proyek hasil generator. Periksa modul ekspor serta impor relatif di HTML.

## Format serah terima

Gunakan [format tim](../workflows/team.md) dan tambahkan rincian khusus peran seperti contoh berikut.

> T03 | session.step | use memicu dash | extra.cooldown 0–2 | kompatibilitas skema 3 | bukti tests/dash.mjs | lanjut integrator
