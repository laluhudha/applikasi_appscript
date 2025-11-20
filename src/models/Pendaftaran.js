/**
 * Pendaftaran Model
 * Model untuk mengelola data pendaftaran kegiatan
 */

class Pendaftaran {
  constructor(data = {}) {
    this.id = data.id || null;
    this.timestamp = data.timestamp || new Date();
    this.userId = data.userId || null;
    this.nim = data.nim || '';
    this.namaMahasiswa = data.namaMahasiswa || '';
    this.email = data.email || '';
    this.programStudi = data.programStudi || '';
    this.jenisKegiatan = data.jenisKegiatan || '';
    this.judul = data.judul || '';
    this.deskripsi = data.deskripsi || '';
    this.pembimbing1 = data.pembimbing1 || '';
    this.pembimbing2 = data.pembimbing2 || '';
    this.penguji1 = data.penguji1 || '';
    this.penguji2 = data.penguji2 || '';
    this.dokumenUrl = data.dokumenUrl || '';
    this.status = data.status || CONFIG.STATUS.DRAFT;
    this.catatanReview = data.catatanReview || '';
    this.reviewedBy = data.reviewedBy || '';
    this.reviewedAt = data.reviewedAt || null;
    this.approvedBy = data.approvedBy || '';
    this.approvedAt = data.approvedAt || null;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  /**
   * Validasi data pendaftaran
   */
  validate() {
    return validatePendaftaranData({
      jenisKegiatan: this.jenisKegiatan,
      judul: this.judul,
      deskripsi: this.deskripsi,
      pembimbing1: this.pembimbing1,
      dokumenUrl: this.dokumenUrl
    });
  }

  /**
   * Convert to spreadsheet row
   */
  toRow() {
    return {
      'ID': this.id,
      'Timestamp': formatDate(this.timestamp),
      'User ID': this.userId,
      'NIM': this.nim,
      'Nama Mahasiswa': this.namaMahasiswa,
      'Email': this.email,
      'Program Studi': this.programStudi,
      'Jenis Kegiatan': this.jenisKegiatan,
      'Judul': this.judul,
      'Deskripsi': this.deskripsi,
      'Pembimbing 1': this.pembimbing1,
      'Pembimbing 2': this.pembimbing2,
      'Penguji 1': this.penguji1,
      'Penguji 2': this.penguji2,
      'Dokumen URL': this.dokumenUrl,
      'Status': this.status,
      'Catatan Review': this.catatanReview,
      'Reviewed By': this.reviewedBy,
      'Reviewed At': this.reviewedAt ? formatDate(this.reviewedAt) : '',
      'Approved By': this.approvedBy,
      'Approved At': this.approvedAt ? formatDate(this.approvedAt) : '',
      'Created At': formatDate(this.createdAt),
      'Updated At': formatDate(this.updatedAt)
    };
  }

  /**
   * Save pendaftaran to spreadsheet
   */
  save() {
    const validation = this.validate();
    if (!validation.valid) {
      throw new Error(`Validasi gagal: ${validation.errors.join(', ')}`);
    }

    // Jika belum ada ID, buat baru
    if (!this.id) {
      this.id = generateIncrementId('PENDAFTARAN');
      this.createdAt = new Date();
      this.timestamp = new Date();
    }

    this.updatedAt = new Date();

    // Cek apakah pendaftaran sudah ada
    const existing = Pendaftaran.findById(this.id);

    if (existing) {
      updateRow(CONFIG.SHEETS.PENDAFTARAN, 'ID', this.id, this.toRow());
    } else {
      appendRow(CONFIG.SHEETS.PENDAFTARAN, this.toRow(), CONFIG.PENDAFTARAN_HEADERS);
    }

    return this;
  }

  /**
   * Update status pendaftaran
   */
  updateStatus(newStatus, catatan = '', userEmail = '') {
    const currentUser = User.getCurrent();
    if (!currentUser) {
      throw new Error('User tidak ditemukan');
    }

    // Validasi transisi status
    if (!validateStatusTransition(this.status, newStatus, currentUser.role)) {
      throw new Error(`Transisi status dari ${this.status} ke ${newStatus} tidak diizinkan untuk role ${currentUser.role}`);
    }

    const oldStatus = this.status;
    this.status = newStatus;
    this.catatanReview = sanitizeString(catatan);
    this.updatedAt = new Date();

    // Update reviewed/approved info
    if (newStatus === CONFIG.STATUS.REVIEW_DOSEN || newStatus === CONFIG.STATUS.REJECTED_DOSEN) {
      this.reviewedBy = userEmail || currentUser.email;
      this.reviewedAt = new Date();
    } else if (newStatus === CONFIG.STATUS.APPROVED_KAPRODI || newStatus === CONFIG.STATUS.REJECTED_KAPRODI) {
      this.approvedBy = userEmail || currentUser.email;
      this.approvedAt = new Date();
    }

    // Save
    this.save();

    // Log activity
    logActivity(this.id, 'UPDATE_STATUS', oldStatus, newStatus, catatan);

    return this;
  }

  /**
   * Submit pendaftaran
   */
  submit() {
    if (this.status !== CONFIG.STATUS.DRAFT) {
      throw new Error('Hanya pendaftaran dengan status Draft yang bisa disubmit');
    }

    return this.updateStatus(CONFIG.STATUS.SUBMITTED, 'Pendaftaran disubmit oleh mahasiswa');
  }

  /**
   * Review oleh dosen
   */
  reviewByDosen(approved = true, catatan = '') {
    if (this.status !== CONFIG.STATUS.SUBMITTED) {
      throw new Error('Hanya pendaftaran dengan status Submitted yang bisa direview');
    }

    const currentUser = User.getCurrent();
    if (!currentUser || !currentUser.isDosen()) {
      throw new Error('Hanya dosen yang bisa melakukan review');
    }

    const newStatus = approved ? CONFIG.STATUS.REVIEW_DOSEN : CONFIG.STATUS.REJECTED_DOSEN;
    return this.updateStatus(newStatus, catatan);
  }

  /**
   * Approve/Reject oleh Kaprodi
   */
  approveByKaprodi(approved = true, catatan = '') {
    if (this.status !== CONFIG.STATUS.REVIEW_DOSEN) {
      throw new Error('Hanya pendaftaran dengan status Review Dosen yang bisa diapprove Kaprodi');
    }

    const currentUser = User.getCurrent();
    if (!currentUser || !currentUser.isKaprodi()) {
      throw new Error('Hanya Kaprodi yang bisa melakukan approve/reject');
    }

    const newStatus = approved ? CONFIG.STATUS.APPROVED_KAPRODI : CONFIG.STATUS.REJECTED_KAPRODI;
    return this.updateStatus(newStatus, catatan);
  }

  /**
   * Complete pendaftaran
   */
  complete(catatan = '') {
    if (this.status !== CONFIG.STATUS.APPROVED_KAPRODI) {
      throw new Error('Hanya pendaftaran yang sudah approved Kaprodi yang bisa dicomplete');
    }

    return this.updateStatus(CONFIG.STATUS.COMPLETED, catatan);
  }

  /**
   * Cek apakah user bisa edit
   */
  canEdit(user) {
    // Mahasiswa hanya bisa edit jika status Draft atau Rejected
    if (user.isMahasiswa()) {
      return [CONFIG.STATUS.DRAFT, CONFIG.STATUS.REJECTED_DOSEN, CONFIG.STATUS.REJECTED_KAPRODI].includes(this.status) &&
             user.email === this.email;
    }

    // Admin bisa edit semua
    if (user.isAdmin()) {
      return true;
    }

    return false;
  }

  /**
   * Cek apakah user bisa view
   */
  canView(user) {
    // Admin dan Kaprodi bisa view semua
    if (user.isAdmin() || user.isKaprodi()) {
      return true;
    }

    // Mahasiswa hanya bisa view miliknya
    if (user.isMahasiswa()) {
      return user.email === this.email;
    }

    // Dosen bisa view yang dia review (pembimbing/penguji)
    if (user.isDosen()) {
      return [this.pembimbing1, this.pembimbing2, this.penguji1, this.penguji2].includes(user.email);
    }

    return false;
  }

  /**
   * Find pendaftaran by ID
   */
  static findById(id) {
    const data = findRow(CONFIG.SHEETS.PENDAFTARAN, 'ID', id);
    if (!data) return null;

    return new Pendaftaran({
      id: data['ID'],
      timestamp: parseDate(data['Timestamp']),
      userId: data['User ID'],
      nim: data['NIM'],
      namaMahasiswa: data['Nama Mahasiswa'],
      email: data['Email'],
      programStudi: data['Program Studi'],
      jenisKegiatan: data['Jenis Kegiatan'],
      judul: data['Judul'],
      deskripsi: data['Deskripsi'],
      pembimbing1: data['Pembimbing 1'],
      pembimbing2: data['Pembimbing 2'],
      penguji1: data['Penguji 1'],
      penguji2: data['Penguji 2'],
      dokumenUrl: data['Dokumen URL'],
      status: data['Status'],
      catatanReview: data['Catatan Review'],
      reviewedBy: data['Reviewed By'],
      reviewedAt: parseDate(data['Reviewed At']),
      approvedBy: data['Approved By'],
      approvedAt: parseDate(data['Approved At']),
      createdAt: parseDate(data['Created At']),
      updatedAt: parseDate(data['Updated At'])
    });
  }

  /**
   * Get all pendaftaran
   */
  static getAll() {
    const data = getSheetData(CONFIG.SHEETS.PENDAFTARAN);
    return data.map(row => new Pendaftaran({
      id: row['ID'],
      timestamp: parseDate(row['Timestamp']),
      userId: row['User ID'],
      nim: row['NIM'],
      namaMahasiswa: row['Nama Mahasiswa'],
      email: row['Email'],
      programStudi: row['Program Studi'],
      jenisKegiatan: row['Jenis Kegiatan'],
      judul: row['Judul'],
      deskripsi: row['Deskripsi'],
      pembimbing1: row['Pembimbing 1'],
      pembimbing2: row['Pembimbing 2'],
      penguji1: row['Penguji 1'],
      penguji2: row['Penguji 2'],
      dokumenUrl: row['Dokumen URL'],
      status: row['Status'],
      catatanReview: row['Catatan Review'],
      reviewedBy: row['Reviewed By'],
      reviewedAt: parseDate(row['Reviewed At']),
      approvedBy: row['Approved By'],
      approvedAt: parseDate(row['Approved At']),
      createdAt: parseDate(row['Created At']),
      updatedAt: parseDate(row['Updated At'])
    }));
  }

  /**
   * Get pendaftaran by user email
   */
  static getByUserEmail(email) {
    const allPendaftaran = Pendaftaran.getAll();
    return allPendaftaran.filter(p => p.email === email);
  }

  /**
   * Get pendaftaran by status
   */
  static getByStatus(status) {
    const allPendaftaran = Pendaftaran.getAll();
    return allPendaftaran.filter(p => p.status === status);
  }

  /**
   * Get pendaftaran by program studi
   */
  static getByProgramStudi(programStudi) {
    const allPendaftaran = Pendaftaran.getAll();
    return allPendaftaran.filter(p => p.programStudi === programStudi);
  }

  /**
   * Get pendaftaran for dosen (sebagai pembimbing/penguji)
   */
  static getForDosen(dosenEmail) {
    const allPendaftaran = Pendaftaran.getAll();
    return allPendaftaran.filter(p =>
      [p.pembimbing1, p.pembimbing2, p.penguji1, p.penguji2].includes(dosenEmail)
    );
  }

  /**
   * Get statistics
   */
  static getStatistics(programStudi = null) {
    let allPendaftaran = Pendaftaran.getAll();

    if (programStudi) {
      allPendaftaran = allPendaftaran.filter(p => p.programStudi === programStudi);
    }

    const stats = {
      total: allPendaftaran.length,
      byStatus: {},
      byJenisKegiatan: {},
      byProgramStudi: {}
    };

    // Group by status
    Object.values(CONFIG.STATUS).forEach(status => {
      stats.byStatus[status] = allPendaftaran.filter(p => p.status === status).length;
    });

    // Group by jenis kegiatan
    Object.values(CONFIG.JENIS_KEGIATAN).forEach(jenis => {
      stats.byJenisKegiatan[jenis] = allPendaftaran.filter(p => p.jenisKegiatan === jenis).length;
    });

    // Group by program studi
    CONFIG.PROGRAM_STUDI.forEach(prodi => {
      stats.byProgramStudi[prodi] = allPendaftaran.filter(p => p.programStudi === prodi).length;
    });

    return stats;
  }
}
