/**
 * User Model
 * Model untuk mengelola data users
 */

class User {
  constructor(data = {}) {
    this.id = data.id || null;
    this.nimNip = data.nimNip || '';
    this.email = data.email || '';
    this.nama = data.nama || '';
    this.role = data.role || CONFIG.ROLES.MAHASISWA;
    this.programStudi = data.programStudi || '';
    this.statusAktif = data.statusAktif !== undefined ? data.statusAktif : true;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  /**
   * Validasi data user
   */
  validate() {
    return validateUserData({
      email: this.email,
      nama: this.nama,
      role: this.role,
      nimNip: this.nimNip,
      programStudi: this.programStudi
    });
  }

  /**
   * Convert to spreadsheet row
   */
  toRow() {
    return {
      'ID': this.id,
      'NIM/NIP': this.nimNip,
      'Email': this.email,
      'Nama': this.nama,
      'Role': this.role,
      'Program Studi': this.programStudi,
      'Status Aktif': this.statusAktif ? 'Ya' : 'Tidak',
      'Created At': formatDate(this.createdAt),
      'Updated At': formatDate(this.updatedAt)
    };
  }

  /**
   * Save user to spreadsheet
   */
  save() {
    const validation = this.validate();
    if (!validation.valid) {
      throw new Error(`Validasi gagal: ${validation.errors.join(', ')}`);
    }

    // Jika belum ada ID, buat baru
    if (!this.id) {
      this.id = generateIncrementId('USER');
      this.createdAt = new Date();
    }

    this.updatedAt = new Date();

    // Cek apakah user sudah ada
    const existingUser = User.findByEmail(this.email);

    if (existingUser && existingUser.id !== this.id) {
      throw new Error('Email sudah terdaftar');
    }

    // Simpan atau update
    if (existingUser && existingUser.id === this.id) {
      updateRow(CONFIG.SHEETS.USERS, 'ID', this.id, this.toRow());
    } else {
      appendRow(CONFIG.SHEETS.USERS, this.toRow(), CONFIG.USERS_HEADERS);
    }

    return this;
  }

  /**
   * Delete user
   */
  delete() {
    if (!this.id) {
      throw new Error('User belum tersimpan');
    }

    // Nonaktifkan user instead of delete
    this.statusAktif = false;
    this.save();

    return true;
  }

  /**
   * Check permission
   */
  hasPermission(action) {
    return validatePermission(this.role, action);
  }

  /**
   * Is Admin
   */
  isAdmin() {
    return this.role === CONFIG.ROLES.ADMIN;
  }

  /**
   * Is Kaprodi
   */
  isKaprodi() {
    return this.role === CONFIG.ROLES.KAPRODI;
  }

  /**
   * Is Dosen
   */
  isDosen() {
    return this.role === CONFIG.ROLES.DOSEN;
  }

  /**
   * Is Mahasiswa
   */
  isMahasiswa() {
    return this.role === CONFIG.ROLES.MAHASISWA;
  }

  /**
   * Find user by email
   */
  static findByEmail(email) {
    const data = findRow(CONFIG.SHEETS.USERS, 'Email', email);
    if (!data) return null;

    return new User({
      id: data['ID'],
      nimNip: data['NIM/NIP'],
      email: data['Email'],
      nama: data['Nama'],
      role: data['Role'],
      programStudi: data['Program Studi'],
      statusAktif: data['Status Aktif'] === 'Ya',
      createdAt: parseDate(data['Created At']),
      updatedAt: parseDate(data['Updated At'])
    });
  }

  /**
   * Find user by ID
   */
  static findById(id) {
    const data = findRow(CONFIG.SHEETS.USERS, 'ID', id);
    if (!data) return null;

    return new User({
      id: data['ID'],
      nimNip: data['NIM/NIP'],
      email: data['Email'],
      nama: data['Nama'],
      role: data['Role'],
      programStudi: data['Program Studi'],
      statusAktif: data['Status Aktif'] === 'Ya',
      createdAt: parseDate(data['Created At']),
      updatedAt: parseDate(data['Updated At'])
    });
  }

  /**
   * Find user by NIM/NIP
   */
  static findByNimNip(nimNip) {
    const data = findRow(CONFIG.SHEETS.USERS, 'NIM/NIP', nimNip);
    if (!data) return null;

    return new User({
      id: data['ID'],
      nimNip: data['NIM/NIP'],
      email: data['Email'],
      nama: data['Nama'],
      role: data['Role'],
      programStudi: data['Program Studi'],
      statusAktif: data['Status Aktif'] === 'Ya',
      createdAt: parseDate(data['Created At']),
      updatedAt: parseDate(data['Updated At'])
    });
  }

  /**
   * Get all users
   */
  static getAll() {
    const data = getSheetData(CONFIG.SHEETS.USERS);
    return data.map(row => new User({
      id: row['ID'],
      nimNip: row['NIM/NIP'],
      email: row['Email'],
      nama: row['Nama'],
      role: row['Role'],
      programStudi: row['Program Studi'],
      statusAktif: row['Status Aktif'] === 'Ya',
      createdAt: parseDate(row['Created At']),
      updatedAt: parseDate(row['Updated At'])
    }));
  }

  /**
   * Get users by role
   */
  static getByRole(role) {
    const allUsers = User.getAll();
    return allUsers.filter(user => user.role === role && user.statusAktif);
  }

  /**
   * Get users by program studi
   */
  static getByProgramStudi(programStudi) {
    const allUsers = User.getAll();
    return allUsers.filter(user => user.programStudi === programStudi && user.statusAktif);
  }

  /**
   * Get active users
   */
  static getActive() {
    const allUsers = User.getAll();
    return allUsers.filter(user => user.statusAktif);
  }

  /**
   * Get current logged in user
   */
  static getCurrent() {
    const email = getCurrentUser();
    return User.findByEmail(email);
  }
}
