/**
 * File konfigurasi sistem
 * Menyimpan semua konstanta dan pengaturan aplikasi
 */

const CONFIG = {
  // Nama Sheet
  SHEETS: {
    USERS: 'Users',
    KEGIATAN: 'Kegiatan',
    PENDAFTARAN: 'Pendaftaran',
    LOG: 'Log'
  },

  // Role Users
  ROLES: {
    ADMIN: 'Admin',
    KAPRODI: 'Ketua Program Studi',
    DOSEN: 'Dosen',
    MAHASISWA: 'Mahasiswa'
  },

  // Jenis Kegiatan
  JENIS_KEGIATAN: {
    KERJA_PRAKTEK: 'Kerja Praktek',
    SEMINAR_PROPOSAL: 'Seminar Proposal TA/Skripsi',
    SEMINAR_HASIL: 'Seminar Hasil TA',
    SIDANG_SKRIPSI: 'Sidang Skripsi'
  },

  // Status Pendaftaran
  STATUS: {
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    REVIEW_DOSEN: 'Review Dosen',
    APPROVED_KAPRODI: 'Approved Kaprodi',
    REJECTED_KAPRODI: 'Rejected Kaprodi',
    REJECTED_DOSEN: 'Rejected Dosen',
    COMPLETED: 'Completed'
  },

  // Status Workflow
  WORKFLOW: {
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    REVIEW_DOSEN: 'Review Dosen',
    APPROVE_REJECT_KAPRODI: 'Approve/Reject Kaprodi',
    COMPLETED: 'Completed'
  },

  // Header Kolom Users
  USERS_HEADERS: ['ID', 'NIM/NIP', 'Email', 'Nama', 'Role', 'Program Studi', 'Status Aktif', 'Created At', 'Updated At'],

  // Header Kolom Kegiatan
  KEGIATAN_HEADERS: ['ID', 'Jenis Kegiatan', 'Deskripsi', 'Persyaratan', 'Template Dokumen URL', 'Created At', 'Updated At'],

  // Header Kolom Pendaftaran
  PENDAFTARAN_HEADERS: [
    'ID',
    'Timestamp',
    'User ID',
    'NIM',
    'Nama Mahasiswa',
    'Email',
    'Program Studi',
    'Jenis Kegiatan',
    'Judul',
    'Deskripsi',
    'Pembimbing 1',
    'Pembimbing 2',
    'Penguji 1',
    'Penguji 2',
    'Dokumen URL',
    'Status',
    'Catatan Review',
    'Reviewed By',
    'Reviewed At',
    'Approved By',
    'Approved At',
    'Created At',
    'Updated At'
  ],

  // Header Kolom Log
  LOG_HEADERS: ['ID', 'Timestamp', 'Pendaftaran ID', 'User Email', 'Action', 'From Status', 'To Status', 'Notes', 'IP Address'],

  // Program Studi
  PROGRAM_STUDI: [
    'Teknik Informatika',
    'Sistem Informasi',
    'Teknik Komputer',
    'Teknik Elektro',
    'Teknik Sipil',
    'Teknik Mesin',
    'Teknik Industri'
  ],

  // Email Templates
  EMAIL_TEMPLATES: {
    SUBJECT_PREFIX: '[Sistem Akademik]',
    FOOTER: `
      <hr>
      <p style="font-size: 12px; color: #666;">
        Email ini dikirim otomatis oleh Sistem Manajemen Kegiatan Akademik.<br>
        Jangan membalas email ini.
      </p>
    `
  },

  // Properties Service Keys
  PROPERTIES: {
    SPREADSHEET_ID: 'SPREADSHEET_ID',
    LAST_PENDAFTARAN_ID: 'LAST_PENDAFTARAN_ID',
    LAST_USER_ID: 'LAST_USER_ID',
    LAST_KEGIATAN_ID: 'LAST_KEGIATAN_ID',
    LAST_LOG_ID: 'LAST_LOG_ID'
  },

  // Validasi
  VALIDATION: {
    MIN_JUDUL_LENGTH: 10,
    MAX_JUDUL_LENGTH: 200,
    MIN_DESKRIPSI_LENGTH: 20,
    MAX_DESKRIPSI_LENGTH: 1000,
    ALLOWED_FILE_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    MAX_FILE_SIZE: 10 * 1024 * 1024 // 10 MB
  },

  // UI Settings
  UI: {
    MENU_TITLE: 'Sistem Akademik',
    MODAL_WIDTH: 800,
    MODAL_HEIGHT: 600,
    SIDEBAR_WIDTH: 300
  },

  // Notification Settings
  NOTIFICATION: {
    SEND_EMAIL: true,
    BATCH_SIZE: 50
  }
};

/**
 * Mendapatkan Spreadsheet aktif
 */
function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Mendapatkan atau membuat sheet berdasarkan nama
 */
function getOrCreateSheet(sheetName) {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  return sheet;
}

/**
 * Mendapatkan Properties Service
 */
function getProperties() {
  return PropertiesService.getScriptProperties();
}

/**
 * Menyimpan property
 */
function setProperty(key, value) {
  getProperties().setProperty(key, value);
}

/**
 * Mendapatkan property
 */
function getProperty(key, defaultValue = null) {
  const value = getProperties().getProperty(key);
  return value !== null ? value : defaultValue;
}
