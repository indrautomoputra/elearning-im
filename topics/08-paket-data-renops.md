# Paket Data Pendukung RenOps

Cara menyiapkan kumpulan data yang jadi bahan utama Rencana Operasi (RenOps).

---

## Tujuan Belajar

- [ ] Susun paket data RenOps lengkap (5 komponen)
- [ ] Cek kualitas paket data dengan checklist standar
- [ ] Buat visualisasi data yang tepat sesuai tujuan dan audiens

---

## Kapan Dipakai di Posko

Pakai topik ini waktu operasi mulai direncanakan, biasanya setelah PIN dan analisis gap selesai. Tugasmu: kumpulkan profil wilayah, data dampak, analisis, dan rekomendasi jadi satu paket untuk RenOps.

---

## Pelajaran 1: Isi Paket Data RenOps

RenOps adalah dokumen rencana operasi: mau berbuat apa, pakai sumber daya apa, dan di mana. IM Cell PMI yang menyiapkan data dan analisisnya.

Paket data RenOps terdiri dari 5 komponen:

<figure class="chart"><img class="chart-light" src="../assets/img/grafik-08-paket-data-renops.svg" alt="Lima komponen paket data RenOps" loading="lazy"><img class="chart-dark" src="../assets/img/grafik-08-paket-data-renops-dark.svg" alt="" aria-hidden="true" loading="lazy"></figure>

---

## Pelajaran 2: Menyusun Paket Data

1. **Kumpulkan profil wilayah**: peta administrasi, demografi, data baseline
2. **Kumpulkan data dampak**: korban, pengungsi, kerusakan, aksesibilitas
3. **Kumpulkan data kapasitas**: sumber daya PMI, 4W, inventaris
4. **Buat analisis**: hitung PIN, gap analysis, prioritas intervensi
5. **Tulis rekomendasi**: target geografis, target sektoral, timeline

---

## Pelajaran 3: Menata Folder

Simpan paket ini di dalam struktur folder IM Cell (topik 02), misalnya `IM-Cell/02_Analysis/Paket_RenOps/`. Data mentahnya tetap di `01_Data/`; paket berisi salinan yang sudah bersih.

```
Paket Data RenOps/
+-- 01_Profil_Wilayah/
|   +-- Peta_Administrasi.pdf
|   +-- Data_Demografi.xlsx
+-- 02_Data_Dampak/
|   +-- Data_Pengungsi.xlsx
|   +-- Kerusakan.xlsx
+-- 03_Kapasitas/
|   +-- 4W_Matrix.xlsx
|   +-- Inventory.xlsx
+-- 04_Analisis/
|   +-- PIN_Calculation.xlsx
|   +-- Gap_Analysis.xlsx
+-- 05_Rekomendasi/
|   +-- Rekomendasi_RenOps.docx
+-- README.txt
```

---

## Pelajaran 4: Cek Kualitas Paket

Sebelum serah, cek:
- Semua file pakai format nama konsisten
- Ada README di folder utama
- Data sudah dibersihkan - tidak ada missing values kritis
- Sumber dan tanggal tercantum
- PIN dan gap analysis sudah direview

---

## Pelajaran 5: Visualisasi

Tentukan tujuan visual: perbandingan? - bar chart. Tren? - line chart. Geografis? - peta.

Kenali audiens: pengambil keputusan butuh ringkasan, tim teknis butuh detail. Satu visual maksimal 5 warna.

---

## Contoh Lapangan

Manajer Operasi/Kepala Operasi minta paket data untuk RenOps minggu depan. Kamu susun folder: profil wilayah (data BPS), data dampak (assessment), kapasitas (4W dari 5 aktor), analisis (PIN 16.875, gap air 11.875), dan rekomendasi (fokus ke 2 kecamatan dengan gap terbesar).

Kamu tambah README yang menjelaskan isi setiap folder. Minta review pendamping, lalu kirim ke Manajer Operasi/Kepala Operasi.

---

## Kesalahan Umum

| Kesalahan | Dampak | Pencegahan |
|-----------|--------|------------|
| Paket data tidak ada README | Orang lain bingung isinya | Selalu sertakan README |
| Data tanpa tanggal | Tidak tahu relevansi data | Cantumkan tanggal di setiap file |
| Visual terlalu ramai | Pembaca tidak paham | Maksimal 5 warna, info penting di kiri atas |
| Tidak ada peer review | Kesalahan lolos ke Manajer Operasi | Minta review pendamping sebelum kirim |

---

## Kapan Harus Eskalasi

Eskalasi ke pendamping jika:
- Data dasar (profil wilayah, demografi) tidak tersedia
- Ada konflik data antar sumber yang tidak bisa diselesaikan
- Paket data diminta lebih cepat dari waktu yang realistis
- Kamu diminta merekomendasikan prioritas tanpa data gap yang cukup

---

## Tugas OJT

1. Buat struktur folder paket data RenOps lengkap (5 komponen)
2. Isi setiap folder dengan file contoh (data fiktif dari pendamping)
3. Tulis README - jelaskan isi setiap folder
4. Cek kualitas paket data pakai checklist standar
5. Buat 1 visualisasi (dashboard/peta) untuk salah satu komponen

**Yang diserahkan ke pendamping:**

- 1 folder paket data RenOps dengan struktur lengkap
- README yang menjelaskan isi setiap folder
- 1 visualisasi (peta atau dashboard)

---

## Ringkasan

- Paket data RenOps = profil + dampak + kapasitas + analisis + rekomendasi
- Folder harus punya README - jangan buat orang lain menebak
- Data tanpa tanggal = tidak berguna - cantumkan selalu
- Peer review sebelum serah - mata segar lihat kesalahan yang terlewat
- Visual yang baik = 5 detik paham tanpa penjelasan

**Cek sebelum lanjut ke topik berikutnya:**

- [ ] 5 komponen paket data: profil, dampak, kapasitas, analisis, rekomendasi
- [ ] Semua file pakai format nama konsisten
- [ ] Ada README di folder utama
- [ ] Sumber dan tanggal tercantum di setiap data
- [ ] Data sudah diverifikasi minimal 2 sumber

---

## Untuk Pendamping

Paket data RenOps itu hasil kerja penting IM Cell PMI. Kalau datanya jelek, rencananya ikut jelek. Ajarkan relawan untuk selalu cek: "Apakah paket data ini bisa dipakai orang lain tanpa penjelasan lisan?"

Latih relawan melakukan peer review - saling cek paket data sebelum diserahkan.

---

## Rujukan

Bacaan lanjutan dari IFRC dan lembaga kemanusiaan lain, sebagian besar berbahasa Inggris. Materi di atas adalah ringkasan praktisnya; buka rujukan ini kalau mau mendalami.

- **[IFRC Emergency Response Framework](https://www.ifrc.org/sites/default/files/2026-04/IFRC%20Emergency%20Response%20Framework.pdf)** (IFRC, PDF): cara IFRC merespons bencana, dari penilaian awal sampai rencana operasi.
- **[Project/Programme Monitoring and Evaluation (M&E) Guide](https://www.ifrc.org/sites/default/files/2021-09/IFRC-ME-Guide-8-2011.pdf)** (IFRC, 2011, PDF): cara menyusun indikator, memantau capaian, dan melapor.
- **[IFRC Data Playbook](https://preparecenter.org/toolkit/data-playbook-toolkit/)** (IFRC, 2022): modul belajar data untuk Palang Merah: dasar data, pengelolaan, analisis, dan visualisasi.
- **[Humanitarian Data Exchange (HDX)](https://data.humdata.org/)** (OCHA): kumpulan data terbuka: batas wilayah, populasi, dan data krisis.
