/**
 * Validator Functions
 * Fungsi-fungsi untuk validasi data
 */

/**
 * Validasi email format
 */
function isValidEmail(email) {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validasi NIM format (contoh: 10 digit angka)
 */
function isValidNIM(nim) {
  if (!nim) return false;
  const nimRegex = /^\d{8,12}$/; // 8-12 digit
  return nimRegex.test(nim);
}

/**
 * Validasi NIP format (contoh: 18 digit angka)
 */
function isValidNIP(nip) {
  if (!nip) return false;
  const nipRegex = /^\d{10,18}$/; // 10-18 digit
  return nipRegex.test(nip);
}

/**
 * Validasi role
 */
function isValidRole(role) {
  if (!role) return false;
  return Object.values(CONFIG.ROLES).includes(role);
}

/**
 * Validasi program studi
 */
function isValidProgramStudi(prodi) {
  if (!prodi) return false;
  return CONFIG.PROGRAM_STUDI.includes(prodi);
}

/**
 * Validasi jenis kegiatan
 */
function isValidJenisKegiatan(jenis) {
  if (!jenis) return false;
  return Object.values(CONFIG.JENIS_KEGIATAN).includes(jenis);
}

/**
 * Validasi status
 */
function isValidStatus(status) {
  if (!status) return false;
  return Object.values(CONFIG.STATUS).includes(status);
}

/**
 * Validasi panjang string
 */
function isValidLength(str, minLength, maxLength) {
  if (!str) return false;
  const length = str.toString().trim().length;
  return length >= minLength && length <= maxLength;
}

/**
 * Validasi judul
 */
function isValidJudul(judul) {
  if (!judul) return false;
  return isValidLength(
    judul,
    CONFIG.VALIDATION.MIN_JUDUL_LENGTH,
    CONFIG.VALIDATION.MAX_JUDUL_LENGTH
  );
}

/**
 * Validasi deskripsi
 */
function isValidDeskripsi(deskripsi) {
  if (!deskripsi) return false;
  return isValidLength(
    deskripsi,
    CONFIG.VALIDATION.MIN_DESKRIPSI_LENGTH,
    CONFIG.VALIDATION.MAX_DESKRIPSI_LENGTH
  );
}

/**
 * Validasi URL
 */
function isValidURL(url) {
  if (!url) return false;
  try {
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    return urlPattern.test(url);
  } catch (e) {
    return false;
  }
}

/**
 * Validasi Google Drive URL
 */
function isValidDriveURL(url) {
  if (!url) return false;
  return url.includes('drive.google.com') || url.includes('docs.google.com');
}

/**
 * Validasi data pendaftaran
 */
function validatePendaftaranData(data) {
  const errors = [];

  // Validasi jenis kegiatan
  if (!isValidJenisKegiatan(data.jenisKegiatan)) {
    errors.push('Jenis kegiatan tidak valid');
  }

  // Validasi judul
  if (!isValidJudul(data.judul)) {
    errors.push(`Judul harus berisi ${CONFIG.VALIDATION.MIN_JUDUL_LENGTH}-${CONFIG.VALIDATION.MAX_JUDUL_LENGTH} karakter`);
  }

  // Validasi deskripsi
  if (!isValidDeskripsi(data.deskripsi)) {
    errors.push(`Deskripsi harus berisi ${CONFIG.VALIDATION.MIN_DESKRIPSI_LENGTH}-${CONFIG.VALIDATION.MAX_DESKRIPSI_LENGTH} karakter`);
  }

  // Validasi pembimbing (minimal 1)
  if (isEmpty(data.pembimbing1)) {
    errors.push('Minimal harus ada 1 pembimbing');
  }

  // Validasi dokumen URL jika ada
  if (data.dokumenUrl && !isValidDriveURL(data.dokumenUrl)) {
    errors.push('URL dokumen harus berupa Google Drive URL');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
}

/**
 * Validasi data user
 */
function validateUserData(data) {
  const errors = [];

  // Validasi email
  if (!isValidEmail(data.email)) {
    errors.push('Format email tidak valid');
  }

  // Validasi nama
  if (isEmpty(data.nama)) {
    errors.push('Nama tidak boleh kosong');
  }

  // Validasi role
  if (!isValidRole(data.role)) {
    errors.push('Role tidak valid');
  }

  // Validasi NIM/NIP berdasarkan role
  if (data.role === CONFIG.ROLES.MAHASISWA) {
    if (!isValidNIM(data.nimNip)) {
      errors.push('Format NIM tidak valid (8-12 digit angka)');
    }
  } else if ([CONFIG.ROLES.DOSEN, CONFIG.ROLES.KAPRODI].includes(data.role)) {
    if (!isValidNIP(data.nimNip)) {
      errors.push('Format NIP tidak valid (10-18 digit angka)');
    }
  }

  // Validasi program studi
  if (!isValidProgramStudi(data.programStudi)) {
    errors.push('Program studi tidak valid');
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
}

/**
 * Validasi permission berdasarkan role dan action
 */
function validatePermission(userRole, action) {
  const permissions = {
    'view_dashboard': [CONFIG.ROLES.ADMIN, CONFIG.ROLES.KAPRODI, CONFIG.ROLES.DOSEN, CONFIG.ROLES.MAHASISWA],
    'submit_pendaftaran': [CONFIG.ROLES.MAHASISWA],
    'review_pendaftaran': [CONFIG.ROLES.DOSEN],
    'approve_pendaftaran': [CONFIG.ROLES.KAPRODI],
    'reject_pendaftaran': [CONFIG.ROLES.KAPRODI, CONFIG.ROLES.DOSEN],
    'manage_users': [CONFIG.ROLES.ADMIN],
    'assign_roles': [CONFIG.ROLES.ADMIN],
    'view_all_pendaftaran': [CONFIG.ROLES.ADMIN, CONFIG.ROLES.KAPRODI],
    'view_statistics': [CONFIG.ROLES.ADMIN, CONFIG.ROLES.KAPRODI],
    'generate_report': [CONFIG.ROLES.ADMIN],
    'edit_pendaftaran': [CONFIG.ROLES.MAHASISWA],
    'delete_pendaftaran': [CONFIG.ROLES.ADMIN],
    'manage_kegiatan': [CONFIG.ROLES.ADMIN],
    'printout_pengesahan': [CONFIG.ROLES.MAHASISWA]
  };

  const allowedRoles = permissions[action];
  if (!allowedRoles) {
    return false;
  }

  return allowedRoles.includes(userRole);
}

/**
 * Validasi transisi status
 */
function validateStatusTransition(fromStatus, toStatus, userRole) {
  // Definisi transisi yang diizinkan
  const allowedTransitions = {
    'Draft': {
      'Submitted': [CONFIG.ROLES.MAHASISWA]
    },
    'Submitted': {
      'Review Dosen': [CONFIG.ROLES.DOSEN],
      'Draft': [CONFIG.ROLES.MAHASISWA],
      'Rejected Dosen': [CONFIG.ROLES.DOSEN]
    },
    'Review Dosen': {
      'Approved Kaprodi': [CONFIG.ROLES.DOSEN],
      'Rejected Dosen': [CONFIG.ROLES.DOSEN]
    },
    'Approved Kaprodi': {
      'Completed': [CONFIG.ROLES.KAPRODI],
      'Rejected Kaprodi': [CONFIG.ROLES.KAPRODI]
    },
    'Rejected Dosen': {
      'Draft': [CONFIG.ROLES.MAHASISWA]
    },
    'Rejected Kaprodi': {
      'Review Dosen': [CONFIG.ROLES.DOSEN]
    }
  };

  // Admin bisa melakukan transisi apa saja
  if (userRole === CONFIG.ROLES.ADMIN) {
    return true;
  }

  // Cek apakah transisi diizinkan
  if (!allowedTransitions[fromStatus]) {
    return false;
  }

  if (!allowedTransitions[fromStatus][toStatus]) {
    return false;
  }

  return allowedTransitions[fromStatus][toStatus].includes(userRole);
}

/**
 * Sanitize dan validasi input untuk mencegah injection
 */
function sanitizeAndValidate(data) {
  const sanitized = {};

  Object.keys(data).forEach(key => {
    let value = data[key];

    // Sanitize string
    if (typeof value === 'string') {
      value = sanitizeString(value);
    }

    sanitized[key] = value;
  });

  return sanitized;
}

/**
 * Validasi file upload (untuk future implementation)
 */
function validateFile(fileBlob) {
  const errors = [];

  if (!fileBlob) {
    errors.push('File tidak boleh kosong');
    return { valid: false, errors: errors };
  }

  // Validasi tipe file
  const mimeType = fileBlob.getContentType();
  if (!CONFIG.VALIDATION.ALLOWED_FILE_TYPES.includes(mimeType)) {
    errors.push('Tipe file tidak diizinkan. Hanya PDF dan Word yang diperbolehkan.');
  }

  // Validasi ukuran file
  const fileSize = fileBlob.getBytes().length;
  if (fileSize > CONFIG.VALIDATION.MAX_FILE_SIZE) {
    errors.push(`Ukuran file terlalu besar. Maksimal ${CONFIG.VALIDATION.MAX_FILE_SIZE / (1024 * 1024)} MB`);
  }

  return {
    valid: errors.length === 0,
    errors: errors
  };
}
