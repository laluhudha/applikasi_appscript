# Sistem Manajemen Kegiatan Akademik

Aplikasi Google Apps Script terintegrasi dengan Google Spreadsheet untuk mengelola pendaftaran dan workflow approval kegiatan akademik (Kerja Praktek, Seminar Proposal, Seminar Hasil, dan Sidang Skripsi).

## 📋 Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Struktur User](#struktur-user)
- [Workflow](#workflow)
- [Instalasi](#instalasi)
- [Konfigurasi](#konfigurasi)
- [Penggunaan](#penggunaan)
- [Struktur Proyek](#struktur-proyek)
- [Teknologi](#teknologi)
- [Troubleshooting](#troubleshooting)

## 🌟 Fitur Utama

### 1. Multi-Role User Management
- **Admin**: Manage semua data, assign role, generate laporan
- **Ketua Program Studi**: Approve/reject pendaftaran, lihat statistik
- **Dosen**: Review proposal/laporan, konfirmasi sebagai pembimbing/penguji
- **Mahasiswa**: Daftar kegiatan, upload dokumen, cetak lembar pengesahan

### 2. Form Pendaftaran 4 Jenis Kegiatan
- Kerja Praktek
- Seminar Proposal TA/Skripsi
- Seminar Hasil TA
- Sidang Skripsi

### 3. Workflow Approval Multi-Level
```
Draft → Submitted → Review Dosen → Approve Kaprodi → Completed
                         ↓                    ↓
                   Rejected Dosen     Rejected Kaprodi
```

### 4. Notifikasi Email Otomatis
- Notifikasi saat pendaftaran disubmit
- Notifikasi perubahan status
- Reminder untuk review yang tertunda
- Daily digest untuk Kaprodi

### 5. Dashboard Role-Based
- Dashboard khusus untuk setiap role
- Statistik real-time
- Tracking progress pendaftaran

### 6. Tracking & Logging
- Log semua perubahan status
- Riwayat aktivitas
- Audit trail

## 👥 Struktur User

### Admin
**Hak Akses:**
- Manage semua data (user, kegiatan, pendaftaran)
- Assign dan ubah role user
- Generate laporan sistem
- Setup dan konfigurasi sistem

### Ketua Program Studi (Kaprodi)
**Hak Akses:**
- Approve/reject pendaftaran di program studinya
- Lihat statistik kegiatan program studi
- Monitor progress mahasiswa
- Receive daily digest email

### Dosen
**Hak Akses:**
- Review proposal/laporan mahasiswa
- Approve/reject pendaftaran sebagai pembimbing
- Konfirmasi keikutsertaan sebagai pembimbing/penguji
- Lihat daftar mahasiswa bimbingan

### Mahasiswa
**Hak Akses:**
- Mengisi form pendaftaran kegiatan
- Melihat status permohonan
- Upload dokumen (proposal, laporan, dll)
- Cetak lembar pengesahan (setelah approved)

## 🔄 Workflow

### Workflow Pendaftaran

1. **Draft (Mahasiswa)**
   - Mahasiswa membuat pendaftaran baru
   - Dapat disimpan sebagai draft
   - Dapat diedit sebelum disubmit

2. **Submitted (Mahasiswa)**
   - Mahasiswa submit pendaftaran
   - Email notifikasi dikirim ke dosen pembimbing
   - Status berubah menjadi "Submitted"

3. **Review Dosen (Dosen)**
   - Dosen mereview proposal/laporan
   - Dosen dapat approve atau reject
   - Jika reject, mahasiswa dapat revisi
   - Jika approve, lanjut ke Kaprodi

4. **Approve/Reject Kaprodi (Kaprodi)**
   - Kaprodi review hasil review dosen
   - Kaprodi approve atau reject
   - Email notifikasi ke mahasiswa

5. **Completed**
   - Pendaftaran selesai diproses
   - Mahasiswa dapat cetak lembar pengesahan

## 📥 Instalasi

### Langkah 1: Buat Google Spreadsheet Baru

1. Buka [Google Sheets](https://sheets.google.com)
2. Buat spreadsheet baru
3. Beri nama: "Sistem Akademik - [Nama Institusi]"

### Langkah 2: Upload Script ke Apps Script

1. Di spreadsheet, klik **Extensions** → **Apps Script**
2. Hapus kode default (`Code.gs`)
3. Upload semua file dari folder `src/`:
   - Buat file baru untuk setiap file `.js`
   - Copy-paste isi file ke Apps Script editor
   - Untuk file `.html`, gunakan **File** → **New** → **HTML file**

### Struktur File di Apps Script Editor:

```
Code.js
config/
  └── Config.js
models/
  ├── User.js
  ├── Kegiatan.js
  ├── Pendaftaran.js
  └── Log.js
services/
  ├── AuthService.js
  ├── SpreadsheetService.js
  ├── EmailService.js
  └── NotificationService.js
controllers/
  ├── AdminController.js
  ├── KaprodiController.js
  ├── DosenController.js
  └── MahasiswaController.js
ui/
  ├── Menu.js
  ├── FormPendaftaran.html
  └── Dashboard.html
utils/
  ├── Utils.js
  └── Validator.js
```

### Langkah 3: Setup Sistem

1. Save project (Ctrl+S atau Cmd+S)
2. Refresh spreadsheet
3. Akan muncul menu baru: **Sistem Akademik**
4. Klik **Sistem Akademik** → **Setup System**
5. Authorize aplikasi (ikuti petunjuk Google)
6. Tunggu hingga setup selesai

### Langkah 4: Verifikasi Instalasi

Setelah setup selesai, cek apakah sheets berikut sudah dibuat:
- ✅ Users
- ✅ Kegiatan
- ✅ Pendaftaran
- ✅ Log

## ⚙️ Konfigurasi

### 1. Konfigurasi Dasar

Edit file `src/config/Config.js` untuk menyesuaikan:

```javascript
// Program Studi
PROGRAM_STUDI: [
  'Teknik Informatika',
  'Sistem Informasi',
  // Tambahkan program studi Anda
],

// Time Zone
timeZone: "Asia/Jakarta",
```

### 2. Tambah User Admin

Setelah setup, user pertama otomatis menjadi admin. Untuk menambah admin lain:

1. Klik **Sistem Akademik** → **Kelola User** → **Tambah User Baru**
2. Isi data user dengan role "Admin"
3. Klik Simpan

### 3. Tambah User Lainnya

Admin dapat menambah user (Kaprodi, Dosen, Mahasiswa) melalui menu **Kelola User**.

**Format NIM/NIP:**
- Mahasiswa: 8-12 digit (contoh: 210110200001)
- Dosen/Kaprodi: 10-18 digit (contoh: 198001012005011001)

### 4. Konfigurasi Email

Email notifikasi otomatis menggunakan email yang terkait dengan Google Account yang menjalankan script.

Untuk disable email notifications (testing):
```javascript
// Di Config.js
NOTIFICATION: {
  SEND_EMAIL: false  // Set ke false untuk disable
}
```

## 📖 Penggunaan

### Untuk Mahasiswa

#### 1. Buat Pendaftaran Baru

1. Buka spreadsheet
2. Klik **Sistem Akademik** → **Pendaftaran Baru**
3. Isi form:
   - Pilih jenis kegiatan
   - Masukkan judul (min 10 karakter)
   - Masukkan deskripsi (min 20 karakter)
   - Pilih pembimbing (minimal 1)
   - Upload dokumen ke Google Drive dan paste linknya (opsional)
4. Klik **Submit Pendaftaran** atau **Simpan Draft**

#### 2. Cek Status Pendaftaran

1. Klik **Sistem Akademik** → **Daftar Pendaftaran Saya**
2. Lihat status masing-masing pendaftaran
3. Baca catatan review jika ada

#### 3. Cetak Lembar Pengesahan

1. Setelah pendaftaran approved oleh Kaprodi
2. Klik **Sistem Akademik** → **Daftar Pendaftaran Saya**
3. Pilih pendaftaran yang sudah approved
4. Klik tombol cetak
5. Print atau save as PDF

### Untuk Dosen

#### 1. Review Pendaftaran

1. Klik **Sistem Akademik** → **Review Pendaftaran**
2. Lihat daftar pendaftaran yang perlu direview
3. Klik **Review** pada pendaftaran
4. Baca detail pendaftaran
5. Beri catatan (opsional)
6. Klik **Approve** atau **Reject**

#### 2. Lihat Daftar Bimbingan

1. Klik **Sistem Akademik** → **Daftar Bimbingan**
2. Lihat semua mahasiswa yang Anda bimbing/uji

### Untuk Kaprodi

#### 1. Approve Pendaftaran

1. Klik **Sistem Akademik** → **Approve Pendaftaran**
2. Lihat pendaftaran yang sudah direview dosen
3. Review detail pendaftaran
4. Klik **Approve** atau **Reject**
5. Beri catatan jika diperlukan

#### 2. Lihat Statistik

1. Klik **Sistem Akademik** → **Statistik Program Studi**
2. Lihat breakdown berdasarkan:
   - Status pendaftaran
   - Jenis kegiatan
   - Trend per bulan

### Untuk Admin

#### 1. Manage User

1. Klik **Sistem Akademik** → **Kelola User**
2. Lihat daftar semua user
3. **Tambah User**: Klik tombol "Tambah User Baru"
4. **Edit User**: Klik "Edit" pada user
5. **Nonaktifkan User**: Edit user dan uncheck "Status Aktif"

#### 2. Generate Laporan

1. Klik **Sistem Akademik** → **Generate Laporan**
2. Lihat statistik keseluruhan
3. Export data jika diperlukan

## 📁 Struktur Proyek

```
applikasi_appscript/
├── src/
│   ├── Code.js                    # Entry point utama
│   ├── config/
│   │   └── Config.js              # Konfigurasi sistem
│   ├── models/
│   │   ├── User.js                # Model User
│   │   ├── Kegiatan.js            # Model Kegiatan
│   │   ├── Pendaftaran.js         # Model Pendaftaran
│   │   └── Log.js                 # Model Log
│   ├── services/
│   │   ├── AuthService.js         # Authentication & Authorization
│   │   ├── SpreadsheetService.js  # Spreadsheet operations
│   │   ├── EmailService.js        # Email templates
│   │   └── NotificationService.js # Notification handler
│   ├── controllers/
│   │   ├── AdminController.js     # Admin functions
│   │   ├── KaprodiController.js   # Kaprodi functions
│   │   ├── DosenController.js     # Dosen functions
│   │   └── MahasiswaController.js # Mahasiswa functions
│   ├── ui/
│   │   ├── Menu.js                # Menu & UI functions
│   │   ├── FormPendaftaran.html   # Form pendaftaran
│   │   └── Dashboard.html         # Dashboard UI
│   └── utils/
│       ├── Utils.js               # Helper functions
│       └── Validator.js           # Validation functions
├── appsscript.json                # Apps Script manifest
└── README.md                      # Dokumentasi
```

## 🛠️ Teknologi

- **Google Apps Script**: Runtime environment
- **Google Spreadsheet**: Database
- **Google Drive**: File storage
- **Gmail**: Email notifications
- **HTML/CSS/JavaScript**: UI

## 🔧 Troubleshooting

### Error: "User tidak terdaftar dalam sistem"

**Solusi:**
1. Pastikan email Anda sudah didaftarkan oleh admin
2. Hubungi admin untuk menambahkan user

### Error: "Tidak memiliki permission"

**Solusi:**
1. Cek role Anda di sheet Users
2. Pastikan Status Aktif = "Ya"
3. Hubungi admin jika masih error

### Email notifikasi tidak terkirim

**Solusi:**
1. Cek quota email (max 100/day untuk free account)
2. Cek spam folder
3. Pastikan `SEND_EMAIL: true` di Config.js

### Form tidak muncul

**Solusi:**
1. Refresh browser (Ctrl+F5)
2. Clear cache browser
3. Coba browser lain
4. Pastikan popup tidak diblock

### Data tidak tersimpan

**Solusi:**
1. Cek koneksi internet
2. Cek authorization (mungkin expired)
3. Re-run setup system
4. Cek error di Apps Script (View → Logs)

### Cara melihat error logs

1. Buka Apps Script editor
2. Klik **View** → **Executions**
3. Lihat execution yang error
4. Klik untuk melihat detail error

## 📝 Catatan Penting

### Security
- Validasi role di setiap aksi
- Sanitize input untuk mencegah injection
- Log semua perubahan status
- Pembatasan akses sheet per user

### Performance
- Batch operations untuk handle data besar
- Cache untuk data yang sering diakses
- Pagination untuk list panjang

### Backup
- Backup spreadsheet secara berkala
- Export data ke CSV/Excel
- Simpan di Google Drive terpisah

### Maintenance
- Monitor quota email (100/day)
- Bersihkan log lama secara berkala
- Update role dan permission sesuai kebutuhan

## 🤝 Kontribusi

Untuk berkontribusi pada proyek ini:

1. Fork repository
2. Buat branch fitur (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik dan dapat digunakan secara bebas dengan mencantumkan sumber.

## 📞 Support

Jika mengalami kesulitan atau memiliki pertanyaan:
- Buka issue di repository
- Hubungi administrator sistem
- Lihat dokumentasi di README.md

---

**Dikembangkan dengan ❤️ menggunakan Google Apps Script**
