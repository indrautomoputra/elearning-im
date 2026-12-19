# Menghitung PIN dan Prioritas Kebutuhan

Cara menghitung berapa orang yang butuh bantuan (PIN) dan menentukan mana yang ditangani duluan.

---

## Tujuan Belajar

- [ ] Hitung PIN dengan metode direct count dan proporsi
- [ ] Hitung kebutuhan per sektor pakai standar Sphere
- [ ] Buat analisis gap dan matriks prioritas
- [ ] Sajikan rekomendasi prioritas untuk pengambil keputusan

---

## Kapan Dipakai di Posko

Pakai topik ini waktu menyusun analisis kebutuhan untuk rencana operasi, biasanya setelah data terkumpul dan sebelum RenOps dibuat.

---

## Pelajaran 1: Apa Itu PIN

PIN (People in Need) adalah perkiraan jumlah orang yang butuh bantuan. Ingat, ini perkiraan terbaik dari data yang ada, bukan angka pasti.

Bayangkan data populasi seperti piramida, dari yang paling luas di bawah sampai paling sempit di puncak:

<figure class="chart"><img class="chart-light" src="../assets/img/grafik-04-piramida-populasi.svg" alt="Piramida lapisan populasi: total penduduk, terdampak, terdampak parah, rentan, target" loading="lazy"><img class="chart-dark" src="../assets/img/grafik-04-piramida-populasi-dark.svg" alt="" aria-hidden="true" loading="lazy"></figure>

---

## Pelajaran 2: Menghitung PIN

### Hitung PIN - Metode Direct Count (Saat Data Lengkap)

Jika ada data hitungan langsung (registrasi pengungsi, sensus posko, data desa), jumlahkan saja orang yang butuh bantuan. Ini metode paling akurat. Tulis sumber dan tanggal datanya.

```
PIN = jumlah jiwa terdampak yang tercatat di semua lokasi
```

Contoh: posko A 1.200 jiwa + posko B 850 jiwa + pengungsi mandiri tercatat desa 400 jiwa = 2.450 jiwa.

### Hitung PIN - Metode Proporsi (Saat Data Terbatas)

```
PIN = Total Populasi Area x % Populasi Terdampak
```

Contoh: 50.000 jiwa x 33,75% = 16.875 jiwa

---

## Pelajaran 3: Menghitung Kebutuhan per Sektor

```
Total Kebutuhan = Jumlah Populasi Target x Standar Sektoral
```

<figure class="chart"><img class="chart-light" src="../assets/img/grafik-12-standar-kebutuhan.svg" alt="Standar kebutuhan: air 15 liter, makanan 2.100 kkal per orang per hari, MCK 1 per 20 orang, shelter 1 unit per 5 orang" loading="lazy"><img class="chart-dark" src="../assets/img/grafik-12-standar-kebutuhan-dark.svg" alt="" aria-hidden="true" loading="lazy"></figure>

---

## Pelajaran 4: Menghitung Gap

```
Gap = Total Kebutuhan - Total Respons (actual + planned)
```

Prioritaskan sektor dengan gap terbesar dan dampak paling kritis.

---

## Pelajaran 5: Menentukan Prioritas

| Sektor | PIN | Sudah Terbantu | Gap | Prioritas |
|--------|-----|----------------|-----|-----------|
| Air bersih | 16.875 | 5.000 | 11.875 | Tinggi |
| Makanan | 15.000 | 12.000 | 3.000 | Sedang |
| Shelter | 10.000 | 8.000 | 2.000 | Rendah |

Selain besar gap, pertimbangkan **dampak** (seberapa parah kalau tidak ditangani) dan **urgensi** (seberapa cepat harus ditangani):

<figure class="chart"><img class="chart-light" src="../assets/img/grafik-06-matriks-prioritas.svg" alt="Matriks dampak dan urgensi dengan empat kuadran prioritas" loading="lazy"><img class="chart-dark" src="../assets/img/grafik-06-matriks-prioritas-dark.svg" alt="" aria-hidden="true" loading="lazy"></figure>

---

## Contoh Lapangan

Kecamatan X (populasi 50.000). Data menunjukkan: 35% rumah rusak, 45% kehilangan akses air, 30% kehilangan mata pencaharian, 25% mengungsi. Rata-rata: 33,75%.

PIN = 50.000 x 33,75% = 16.875 jiwa.

Dari 16.875 jiwa, baru 5.000 yang dapat air bersih. Gap air bersih: 11.875 jiwa - prioritas tinggi. Rekomendasi: tambah distribusi air ke 2 kecamatan yang belum terjangkau.

<div class="pin-calc">
<h3>Kalkulator PIN &amp; Prioritas</h3>

<div class="pin-section">
<h4>1. Hitung PIN Metode Proporsi</h4>
<p class="pin-desc">PIN = Total Populasi x % Populasi Terdampak. Persentase terdampak diestimasi dari rata-rata indikator di bawah. <strong>PIN = People in Need</strong> = perkiraan jumlah orang butuh bantuan bukan angka pasti. Satuan dalam <strong>jiwa</strong> (1 KK ~ 5 jiwa).</p>
<div class="pin-calc-grid">
<label>Total Populasi Area <input type="number" id="pin-total" oninput="pinCalc()" placeholder="0"></label>
<label>% Rumah Rusak <input type="number" id="pin-rusak" oninput="pinCalc()" placeholder="0" step="0.1" aria-label="Persen Rumah Rusak"></label>
<label>% Kehilangan Akses Air <input type="number" id="pin-air" oninput="pinCalc()" placeholder="0" step="0.1" aria-label="Persen Kehilangan Akses Air"></label>
<label>% Kehilangan Mata Pencaharian <input type="number" id="pin-mp" oninput="pinCalc()" placeholder="0" step="0.1" aria-label="Persen Kehilangan Mata Pencaharian"></label>
<label>% Mengungsi <input type="number" id="pin-ngungsi" oninput="pinCalc()" placeholder="0" step="0.1" aria-label="Persen Mengungsi"></label>
<label>Durasi Operasi (hari) <input type="number" id="pin-durasi" oninput="pinCalc()" placeholder="30" value="30" aria-label="Durasi Operasi dalam Hari"></label>
</div>
</div>

<div class="pin-section">
<h4>2. Metode Direct Count</h4>
<p class="pin-desc">Jika data aktual tersedia (sensus, registrasi), masukkan jumlah PIN langsung dalam <strong>jiwa</strong>. Kosongkan jika pakai metode proporsi.</p>
<label style="font-size:var(--text-sm);display:flex;align-items:center;gap:var(--space-2)"><strong>PIN (Direct Count):</strong> <input type="number" id="pin-direct" oninput="pinCalc()" placeholder="biarkan kosong" aria-label="PIN Direct Count" style="padding:var(--space-2) var(--space-3);border:1px solid var(--color-gray-300);border-radius:var(--radius-sm);font-size:var(--text-lg);width:180px"></label>
</div>

<div class="pin-result" id="pin-result">Masukkan Total Populasi dan minimal 1 indikator dampak, atau isi PIN langsung via Direct Count.</div>
<div class="pin-table" id="pin-table"></div>
</div>

---

## Kesalahan Umum

| Kesalahan | Dampak | Pencegahan |
|-----------|--------|------------|
| PIN disajikan sebagai angka pasti | Keputusan berdasarkan asumsi yang terlalu presisi | Selalu cantumkan rentang dan metode perhitungan |
| Tidak pakai standar sektoral | Kebutuhan terlalu rendah/tinggi | Gunakan Sphere Standards |
| Lupa hitung gap | Tidak tahu sektor mana yang kurang | Gap = kebutuhan - respons |
| Analisis tanpa rekomendasi | Pengambil keputusan bingung | Setiap temuan harus ada rekomendasi |

---

## Kapan Harus Eskalasi

Eskalasi ke pendamping jika:
- Data dasar (populasi, demografi) tidak tersedia atau bertentangan
- PIN dari dua sumber berbeda menghasilkan selisih >50%
- Standar sektoral yang dipakai tidak sesuai konteks lokal
- Manajer Operasi/Kepala Operasi minta prioritas tapi data gap belum selesai

---

## Tugas OJT

1. Hitung PIN dari data latihan yang diberikan pendamping (pakai metode proporsi)
2. Hitung kebutuhan air bersih untuk PIN tersebut selama 30 hari
3. Buat matriks prioritas untuk 4 sektor (air, makanan, shelter, kesehatan)
4. Tulis rekomendasi prioritas - sektor mana yang harus ditangani dulu

**Yang diserahkan ke pendamping:**

- 1 lembar kerja perhitungan PIN
- 1 matriks prioritas (4 sektor)
- 1 rekomendasi prioritas (1 paragraf)

---

## Ringkasan

- PIN = perkiraan populasi butuh bantuan - bukan angka pasti
- 5 lapisan data: total > terdampak > parah > rentan > target
- Kebutuhan sektoral = populasi target x standar
- Gap = kebutuhan - respons - fokus ke gap terbesar
- Output utama: PIN + matriks prioritas + rekomendasi

**Cek sebelum lanjut ke topik berikutnya:**

- [ ] PIN sudah dihitung - cantumkan rentang dan metode
- [ ] Kebutuhan sektoral sudah pakai standar yang benar
- [ ] Gap analysis sudah selesai untuk semua sektor utama
- [ ] Prioritas sudah ditentukan berdasarkan severity dan urgency
- [ ] Rekomendasi sudah ditulis jelas untuk pengambil keputusan

---

## Untuk Pendamping

PIN adalah konsep yang paling sering salah dipahami relawan baru. Tekankan: PIN adalah perkiraan, bukan angka pasti. Selalu gunakan rentang.

Latih relawan dengan satu skenario: beri data latihan dan minta mereka hitung PIN, kebutuhan, dan gap dalam 30 menit. Ini simulasi tekanan waktu di posko.

---

## Rujukan

Bacaan lanjutan dari IFRC dan lembaga kemanusiaan lain, sebagian besar berbahasa Inggris. Materi di atas adalah ringkasan praktisnya; buka rujukan ini kalau mau mendalami.

- **[The Sphere Handbook](https://spherestandards.org/handbook/)** (Sphere, 2018): standar minimum bantuan kemanusiaan, misalnya air minimal 15 liter per orang per hari.
- **[Guidelines for Assessment in Emergencies](https://www.icrc.org/eng/assets/files/publications/icrc-002-118009.pdf)** (ICRC & IFRC, 2008, PDF): panduan kajian kebutuhan saat darurat, ditulis untuk relawan non-spesialis.
- **[JIAF 2.0 Technical Manual](https://interagencystandingcommittee.org/node/44026)** (IASC, 2023): metode antarlembaga untuk menghitung PIN dan tingkat keparahan; untuk pendalaman tim IM.
