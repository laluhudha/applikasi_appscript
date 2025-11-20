/**
 * Kegiatan Model
 * Model untuk mengelola master data kegiatan
 */

class Kegiatan {
  constructor(data = {}) {
    this.id = data.id || null;
    this.jenisKegiatan = data.jenisKegiatan || '';
    this.deskripsi = data.deskripsi || '';
    this.persyaratan = data.persyaratan || '';
    this.templateDokumenUrl = data.templateDokumenUrl || '';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  /**
   * Convert to spreadsheet row
   */
  toRow() {
    return {
      'ID': this.id,
      'Jenis Kegiatan': this.jenisKegiatan,
      'Deskripsi': this.deskripsi,
      'Persyaratan': this.persyaratan,
      'Template Dokumen URL': this.templateDokumenUrl,
      'Created At': formatDate(this.createdAt),
      'Updated At': formatDate(this.updatedAt)
    };
  }

  /**
   * Save kegiatan to spreadsheet
   */
  save() {
    // Jika belum ada ID, buat baru
    if (!this.id) {
      this.id = generateIncrementId('KEGIATAN');
      this.createdAt = new Date();
    }

    this.updatedAt = new Date();

    // Cek apakah kegiatan sudah ada
    const existing = Kegiatan.findById(this.id);

    if (existing) {
      updateRow(CONFIG.SHEETS.KEGIATAN, 'ID', this.id, this.toRow());
    } else {
      appendRow(CONFIG.SHEETS.KEGIATAN, this.toRow(), CONFIG.KEGIATAN_HEADERS);
    }

    return this;
  }

  /**
   * Find kegiatan by ID
   */
  static findById(id) {
    const data = findRow(CONFIG.SHEETS.KEGIATAN, 'ID', id);
    if (!data) return null;

    return new Kegiatan({
      id: data['ID'],
      jenisKegiatan: data['Jenis Kegiatan'],
      deskripsi: data['Deskripsi'],
      persyaratan: data['Persyaratan'],
      templateDokumenUrl: data['Template Dokumen URL'],
      createdAt: parseDate(data['Created At']),
      updatedAt: parseDate(data['Updated At'])
    });
  }

  /**
   * Find kegiatan by jenis
   */
  static findByJenis(jenisKegiatan) {
    const data = findRow(CONFIG.SHEETS.KEGIATAN, 'Jenis Kegiatan', jenisKegiatan);
    if (!data) return null;

    return new Kegiatan({
      id: data['ID'],
      jenisKegiatan: data['Jenis Kegiatan'],
      deskripsi: data['Deskripsi'],
      persyaratan: data['Persyaratan'],
      templateDokumenUrl: data['Template Dokumen URL'],
      createdAt: parseDate(data['Created At']),
      updatedAt: parseDate(data['Updated At'])
    });
  }

  /**
   * Get all kegiatan
   */
  static getAll() {
    const data = getSheetData(CONFIG.SHEETS.KEGIATAN);
    return data.map(row => new Kegiatan({
      id: row['ID'],
      jenisKegiatan: row['Jenis Kegiatan'],
      deskripsi: row['Deskripsi'],
      persyaratan: row['Persyaratan'],
      templateDokumenUrl: row['Template Dokumen URL'],
      createdAt: parseDate(row['Created At']),
      updatedAt: parseDate(row['Updated At'])
    }));
  }

  /**
   * Inisialisasi data kegiatan default
   */
  static initializeDefault() {
    const defaultKegiatan = [
      {
        jenisKegiatan: CONFIG.JENIS_KEGIATAN.KERJA_PRAKTEK,
        deskripsi: 'Kegiatan magang mahasiswa di industri/instansi',
        persyaratan: '1. Telah menempuh minimal 100 SKS\n2. IPK minimal 2.50\n3. Surat pengantar dari fakultas\n4. Proposal kerja praktek',
        templateDokumenUrl: ''
      },
      {
        jenisKegiatan: CONFIG.JENIS_KEGIATAN.SEMINAR_PROPOSAL,
        deskripsi: 'Seminar proposal Tugas Akhir/Skripsi',
        persyaratan: '1. Telah menempuh minimal 120 SKS\n2. IPK minimal 2.75\n3. Proposal TA/Skripsi\n4. Persetujuan pembimbing',
        templateDokumenUrl: ''
      },
      {
        jenisKegiatan: CONFIG.JENIS_KEGIATAN.SEMINAR_HASIL,
        deskripsi: 'Seminar hasil penelitian Tugas Akhir',
        persyaratan: '1. Telah lulus seminar proposal\n2. Progress penelitian minimal 70%\n3. Draft laporan TA\n4. Persetujuan pembimbing',
        templateDokumenUrl: ''
      },
      {
        jenisKegiatan: CONFIG.JENIS_KEGIATAN.SIDANG_SKRIPSI,
        deskripsi: 'Sidang akhir skripsi/Tugas Akhir',
        persyaratan: '1. Telah lulus seminar hasil\n2. Laporan TA final\n3. Artikel ilmiah\n4. Sertifikat TOEFL/setara\n5. Bebas administrasi',
        templateDokumenUrl: ''
      }
    ];

    defaultKegiatan.forEach(data => {
      // Cek apakah sudah ada
      const existing = Kegiatan.findByJenis(data.jenisKegiatan);
      if (!existing) {
        const kegiatan = new Kegiatan(data);
        kegiatan.save();
      }
    });

    Logger.log('Default kegiatan initialized');
  }
}
