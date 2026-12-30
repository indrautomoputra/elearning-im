# Setup dan Orientasi Sistem

Siapkan akun dan alat kerja dulu, biar begitu sampai di posko kamu bisa langsung kerja.

---

## Tujuan Belajar

- [ ] Akses dan navigasi MS Teams dan SharePoint
- [ ] Cari file di struktur folder IM Cell PMI
- [ ] Tulis tugas dengan format 8-field
- [ ] Buat dan pindahkan kartu di GitHub Kanban
- [ ] Gunakan format penamaan file standar

---

## Kapan Dipakai di Posko

Pakai topik ini di hari pertama kamu di posko. Sebelum pegang data, cek dulu semua akses sudah jalan: email, Microsoft 365, GitHub, folder bersama, dan grup komunikasi.

---

## Pelajaran 1: Sistem yang Dipakai IM Cell

IM Cell PMI pakai beberapa aplikasi sekaligus: MS Teams buat ngobrol sehari-hari, SharePoint buat simpan dokumen, dan GitHub Kanban buat mencatat siapa mengerjakan apa.

Kuncinya: seragam. Kalau nama file, folder, dan cara update tugas sama semua, siapa pun bisa lanjutkan kerjaan orang lain tanpa bingung.

---

## Pelajaran 2: Onboarding Sistem

1. Minta akses ke pendamping IM untuk semua sistem berikut:
   - Email PMI
   - Microsoft 365 (Teams, SharePoint, Excel Online)
   - GitHub organisasi
   - KoboToolbox (jika bertugas kelola survei)
2. Gabung ke channel MS Teams IM Cell PMI dan grup WhatsApp
3. Buka folder SharePoint dan pelajari struktur foldernya
4. Cek GitHub board - lihat tugas yang ada di kolom To Do

---

## Pelajaran 3: Penamaan File

Gunakan format: `YYYY-MM-DD_Tipe_Deskripsi_v{N}.ext`

Contoh: `2024-01-15_SitRep_Harian_v1.xlsx`

---

## Pelajaran 4: Struktur Folder dan Alur Data

<figure class="chart"><img class="chart-light" src="../assets/img/grafik-09-struktur-folder-im-cell.svg" alt="Struktur folder IM-Cell: 01_Data (Incoming, Cleaned, Archive) dan 02_Analysis (SitRep)" loading="lazy"><img class="chart-dark" src="../assets/img/grafik-09-struktur-folder-im-cell-dark.svg" alt="" aria-hidden="true" loading="lazy"></figure>

<figure class="chart"><img class="chart-light" src="../assets/img/grafik-10-alur-upload.svg" alt="Alur data Incoming, Cleaned, Archive" loading="lazy"><img class="chart-dark" src="../assets/img/grafik-10-alur-upload-dark.svg" alt="" aria-hidden="true" loading="lazy"></figure>

Nama folder di posko bisa sedikit beda, misalnya `D_Data/3_Analisis` untuk Cleaned. Cocokkan lewat [tabel padanan folder](https://github.com/indrautomoputra/kanban-template/blob/main/docs/STRUKTUR_FOLDER.md).

### Navigasi MS Teams

- `Ctrl + E` - lompat ke kotak pencarian
- `Ctrl + G` - buka chat atau channel tertentu
- `Ctrl + .` - lihat semua shortcut

---

## Pelajaran 5: Menulis Tugas di GitHub

Satu tugas = satu issue = satu kartu di papan Kanban. Tulis dengan format **8-field**, biar siapa pun bisa langsung mengerjakan tanpa tanya-tanya lagi.

| Field | Isi | Contoh |
|-------|-----|--------|
| Apa | Tugas yang dikerjakan | Update 4W Matrix |
| Tujuan | Kenapa tugas ini perlu | Bahan rapat koordinasi sore |
| Hasil | Output yang diharapkan | 4W terbaru dan daftar gap per kecamatan |
| Format | Bentuk output | Excel |
| Prioritas | Tinggi, Sedang, atau Rendah | Tinggi |
| Deadline | Tanggal dan jam | 2026-06-17 16:00 WITA |
| Sumber Data / Referensi | Dataset, dokumen, atau tautan | Tautan folder Cleaned di SharePoint |
| Requester | Siapa yang meminta | Koordinator Operasi |

Cara membuatnya di repo tim yang memakai [template Kanban IM](https://github.com/indrautomoputra/kanban-template):

1. Buka **Issues → New issue → Tasking 8-Field**
2. Isi semua kolom, lalu simpan
3. Cek kartunya sudah muncul di kolom To Do. Kalau belum, tambahkan issue itu ke papan
4. Pindahkan kartu setiap kali statusnya berubah

Jangan tulis nama, NIK, nomor HP, atau alamat pengungsi di issue. Simpan datanya di SharePoint, lalu tempel tautannya saja.

---

## Contoh Lapangan

Hari pertama kamu di posko. Pendamping IM memberi akses ke SharePoint. Kamu lihat folder `IM-Cell/01_Data/Incoming/` - isinya sudah ada 5 file dari sektor kesehatan, shelter, dan WASH. Kamu buka file, lihat nama file-nya konsisten, langsung paham kapan data masuk dan dari mana.

Di GitHub, kamu ambil kartu "Update 4W Matrix" dari kolom To Do, pindahkan ke In Progress, dan mulai kerja.

---

## Kesalahan Umum

| Kesalahan | Dampak | Pencegahan |
|-----------|--------|------------|
| Upload file ke folder sembarangan | Dokumen sulit ditemukan | Cek struktur folder dulu sebelum upload |
| Nama file tidak konsisten | Orang lain bingung, file duplikat | Gunakan format standar |
| Tugas ditulis tanpa deadline atau hasil yang jelas | Kerjaan salah arah atau telat | Isi semua kolom 8-field |
| Data pribadi ditulis di issue | Data pengungsi bisa bocor | Tempel tautan SharePoint, bukan datanya |
| Tidak ada backup offline | File hilang jika server down | Simpan salinan lokal setiap hari |

---

## Kapan Harus Eskalasi

Eskalasi ke pendamping jika:
- Akses sistem tidak diberikan setelah 1x24 jam
- File di folder Incoming tiba-tiba berubah tanpa jejak
- Ada konflik nama file karena dua orang edit file sama
- Aplikasi tidak bisa diinstal karena kebijakan IT

---

## Tugas OJT

1. Minta pendamping membuatkan akun/akses ke semua sistem yang diperlukan
2. Login ke MS Teams dan eksplorasi setiap channel IM Cell PMI
3. Buka folder SharePoint dan catat struktur foldernya
4. Buat 3 file contoh dengan nama standar di folder latihan
5. Buat 1 issue dengan format 8-field di repo latihan dari pendamping, lalu pindahkan kartunya dari To Do sampai Done

**Yang diserahkan ke pendamping:**

- Semua akses sistem sudah aktif dan bisa dipakai
- 1 file contoh dengan format nama standar
- 1 issue 8-field yang terisi lengkap, kartunya sudah dipindahkan sampai Done

---

## Ringkasan

- Pastikan akses semua sistem siap di hari pertama
- Gunakan format nama file standar
- Struktur folder: Incoming (mentah) → Cleaned (siap olah) → Archive (lama)
- GitHub: To Do → In Progress → Review → Done
- Satu tugas = satu issue, isi semua kolom 8-field
- Jangan edit file di folder Incoming - salin dulu ke Cleaned

**Cek sebelum lanjut ke topik berikutnya:**

- [ ] Email dan M365 sudah aktif
- [ ] MS Teams channel sudah diikuti
- [ ] Folder SharePoint bisa diakses
- [ ] GitHub board bisa dibuka
- [ ] Format penamaan file sudah dipahami
- [ ] Sudah bisa menulis tugas dengan format 8-field

---

## Untuk Pendamping

Relawan baru gampang kewalahan dengan banyaknya aplikasi. Mulai dari email dan Teams dulu, SharePoint dan GitHub menyusul.

Buat panduan cetak 1 halaman - langkah-langkah login dan navigasi dasar. Tempel di meja posko.

Siapkan repo latihan sebelum Tugas OJT: buka [template Kanban IM](https://github.com/indrautomoputra/kanban-template), klik **Use this template**, buat papan Kanban-nya, lalu undang relawan. Langkah menyetel papan dan progress otomatis ada di [panduan ini](https://github.com/indrautomoputra/kanban-template/blob/main/docs/CARA_PAKAI_PROGRESS.md).

---

## Rujukan

Bacaan lanjutan dari IFRC dan lembaga kemanusiaan lain, sebagian besar berbahasa Inggris. Materi di atas adalah ringkasan praktisnya; buka rujukan ini kalau mau mendalami.

- **[IFRC Data Playbook](https://preparecenter.org/toolkit/data-playbook-toolkit/)** (IFRC, 2022): modul belajar data untuk Palang Merah: dasar data, pengelolaan, analisis, dan visualisasi.
- **[IFRC Policy on the Protection of Personal Data](https://www.ifrc.org/sites/default/files/249_e_v100_IFRC-Data-Protection-Policy.pdf)** (IFRC, PDF): aturan IFRC soal data pribadi; berlaku juga untuk relawan.
- **[Operational Guidance on Data Responsibility in Humanitarian Action](https://interagencystandingcommittee.org/node/43830)** (IASC, 2023): prinsip mengelola data secara aman dan bertanggung jawab.
