/**
 * Main Entry Point
 * File utama untuk Google Apps Script
 */

/**
 * Setup system - Inisialisasi spreadsheet dan data awal
 */
function setupSystem() {
  try {
    Logger.log('=== Starting System Setup ===');

    // Initialize sheets
    SpreadsheetService.initializeSheets();

    // Initialize default kegiatan
    Kegiatan.initializeDefault();

    // Apply formatting
    SpreadsheetService.applyStatusFormatting(CONFIG.SHEETS.PENDAFTARAN, 16); // Status column

    // Add dropdown validation
    SpreadsheetService.addDropdownValidation(
      CONFIG.SHEETS.USERS,
      5, // Role column
      Object.values(CONFIG.ROLES)
    );

    SpreadsheetService.addDropdownValidation(
      CONFIG.SHEETS.USERS,
      6, // Program Studi column
      CONFIG.PROGRAM_STUDI
    );

    // Create sample admin user if no users exist
    const users = User.getAll();
    if (users.length === 0) {
      const adminEmail = Session.getActiveUser().getEmail();
      const admin = new User({
        nimNip: '0000000000',
        email: adminEmail,
        nama: 'Administrator',
        role: CONFIG.ROLES.ADMIN,
        programStudi: CONFIG.PROGRAM_STUDI[0],
        statusAktif: true
      });
      admin.save();
      Logger.log(`Admin user created: ${adminEmail}`);
    }

    // Save spreadsheet ID
    const ss = getSpreadsheet();
    setProperty(CONFIG.PROPERTIES.SPREADSHEET_ID, ss.getId());

    Logger.log('=== System Setup Completed Successfully ===');

    SpreadsheetApp.getUi().alert(
      'Setup Berhasil',
      'Sistem berhasil diinisialisasi!\n\n' +
      'Sheets yang dibuat:\n' +
      '- Users\n' +
      '- Kegiatan\n' +
      '- Pendaftaran\n' +
      '- Log\n\n' +
      'Admin user telah dibuat dengan email Anda.\n\n' +
      'Silakan refresh halaman dan mulai menggunakan sistem.',
      SpreadsheetApp.getUi().ButtonSet.OK
    );

  } catch (error) {
    Logger.log(`Error in setupSystem: ${error.message}`);
    Logger.log(error.stack);

    SpreadsheetApp.getUi().alert(
      'Error',
      `Terjadi kesalahan saat setup sistem:\n${error.message}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  }
}

/**
 * Submit pendaftaran baru
 */
function submitPendaftaran(data) {
  try {
    // Validasi role mahasiswa
    const currentUser = AuthService.getCurrentUser();

    if (!currentUser.isMahasiswa()) {
      throw new Error('Hanya mahasiswa yang dapat mengisi form pendaftaran');
    }

    // Sanitize input
    const sanitizedData = sanitizeAndValidate(data);

    // Create pendaftaran object
    const pendaftaran = new Pendaftaran({
      userId: currentUser.id,
      nim: currentUser.nimNip,
      namaMahasiswa: currentUser.nama,
      email: currentUser.email,
      programStudi: currentUser.programStudi,
      jenisKegiatan: sanitizedData.jenisKegiatan,
      judul: sanitizedData.judul,
      deskripsi: sanitizedData.deskripsi,
      pembimbing1: sanitizedData.pembimbing1,
      pembimbing2: sanitizedData.pembimbing2 || '',
      penguji1: sanitizedData.penguji1 || '',
      penguji2: sanitizedData.penguji2 || '',
      dokumenUrl: sanitizedData.dokumenUrl || '',
      status: sanitizedData.isDraft ? CONFIG.STATUS.DRAFT : CONFIG.STATUS.SUBMITTED
    });

    // Validate
    const validation = pendaftaran.validate();
    if (!validation.valid) {
      return {
        success: false,
        message: validation.errors.join('\n'),
        errors: validation.errors
      };
    }

    // Save
    pendaftaran.save();

    // Log activity
    logActivity(
      pendaftaran.id,
      'CREATE_PENDAFTARAN',
      '',
      pendaftaran.status,
      'Pendaftaran dibuat'
    );

    // Send notifications if submitted (not draft)
    if (!sanitizedData.isDraft) {
      NotificationService.notifyPendaftaranSubmitted(pendaftaran);
    }

    Logger.log(`Pendaftaran created: ${pendaftaran.id}`);

    return {
      success: true,
      message: sanitizedData.isDraft ?
        'Pendaftaran berhasil disimpan sebagai draft' :
        'Pendaftaran berhasil disubmit! Anda akan menerima notifikasi email.',
      data: {
        id: pendaftaran.id,
        status: pendaftaran.status
      }
    };

  } catch (error) {
    Logger.log(`Error in submitPendaftaran: ${error.message}`);
    return {
      success: false,
      message: `Error: ${error.message}`
    };
  }
}

/**
 * Update status pendaftaran
 */
function updateStatus(idPendaftaran, newStatus, catatan) {
  try {
    // Get current user
    const currentUser = AuthService.getCurrentUser();

    // Find pendaftaran
    const pendaftaran = Pendaftaran.findById(idPendaftaran);
    if (!pendaftaran) {
      throw new Error('Pendaftaran tidak ditemukan');
    }

    // Check permission
    if (!pendaftaran.canView(currentUser)) {
      throw new Error('Anda tidak memiliki akses ke pendaftaran ini');
    }

    // Validate transition
    if (!validateStatusTransition(pendaftaran.status, newStatus, currentUser.role)) {
      throw new Error(`Transisi dari ${pendaftaran.status} ke ${newStatus} tidak diizinkan untuk role ${currentUser.role}`);
    }

    // Store old status for notification
    const oldStatus = pendaftaran.status;

    // Update status
    pendaftaran.updateStatus(newStatus, catatan || '', currentUser.email);

    // Send notifications
    NotificationService.notifyStatusChanged(pendaftaran, oldStatus, newStatus, catatan);

    Logger.log(`Status updated for pendaftaran ${idPendaftaran}: ${oldStatus} -> ${newStatus}`);

    return {
      success: true,
      message: 'Status berhasil diupdate',
      data: {
        id: pendaftaran.id,
        oldStatus: oldStatus,
        newStatus: newStatus
      }
    };

  } catch (error) {
    Logger.log(`Error in updateStatus: ${error.message}`);
    return {
      success: false,
      message: `Error: ${error.message}`
    };
  }
}

/**
 * Get dashboard data berdasarkan role
 */
function getDashboardData(role, userEmail) {
  try {
    // Get current user
    const currentUser = role && userEmail ?
      User.findByEmail(userEmail) :
      AuthService.getCurrentUser();

    if (!currentUser) {
      throw new Error('User tidak ditemukan');
    }

    // Get pendaftaran based on role
    let pendaftaranList = [];
    let statistics = {};

    if (currentUser.isAdmin()) {
      // Admin sees all
      pendaftaranList = Pendaftaran.getAll();
      statistics = Pendaftaran.getStatistics();

    } else if (currentUser.isKaprodi()) {
      // Kaprodi sees their program studi
      pendaftaranList = Pendaftaran.getByProgramStudi(currentUser.programStudi);
      statistics = Pendaftaran.getStatistics(currentUser.programStudi);

    } else if (currentUser.isDosen()) {
      // Dosen sees their bimbingan/penguji
      pendaftaranList = Pendaftaran.getForDosen(currentUser.email);
      statistics = {
        total: pendaftaranList.length,
        byStatus: {}
      };

      // Calculate stats
      Object.values(CONFIG.STATUS).forEach(status => {
        statistics.byStatus[status] = pendaftaranList.filter(p => p.status === status).length;
      });

    } else if (currentUser.isMahasiswa()) {
      // Mahasiswa sees their own
      pendaftaranList = Pendaftaran.getByUserEmail(currentUser.email);
      statistics = {
        total: pendaftaranList.length,
        byStatus: {}
      };

      // Calculate stats
      Object.values(CONFIG.STATUS).forEach(status => {
        statistics.byStatus[status] = pendaftaranList.filter(p => p.status === status).length;
      });
    }

    // Sort by timestamp (newest first)
    pendaftaranList = sortByProperty(pendaftaranList, 'timestamp', false);

    // Return JSON for UI
    return {
      success: true,
      data: {
        user: {
          email: currentUser.email,
          nama: currentUser.nama,
          role: currentUser.role,
          programStudi: currentUser.programStudi
        },
        pendaftaran: pendaftaranList.map(p => ({
          id: p.id,
          timestamp: formatDate(p.timestamp),
          nim: p.nim,
          namaMahasiswa: p.namaMahasiswa,
          programStudi: p.programStudi,
          jenisKegiatan: p.jenisKegiatan,
          judul: p.judul,
          status: p.status,
          statusColor: getStatusColor(p.status),
          catatanReview: p.catatanReview,
          pembimbing1: p.pembimbing1,
          pembimbing2: p.pembimbing2,
          canEdit: p.canEdit(currentUser),
          canView: p.canView(currentUser)
        })),
        statistics: statistics,
        menuItems: AuthService.getMenuItems()
      }
    };

  } catch (error) {
    Logger.log(`Error in getDashboardData: ${error.message}`);
    return {
      success: false,
      message: `Error: ${error.message}`
    };
  }
}

/**
 * On open trigger - Create custom menu
 */
function onOpen() {
  try {
    const ui = SpreadsheetApp.getUi();

    // Try to get current user
    let menuItems = [];

    try {
      menuItems = AuthService.getMenuItems();
    } catch (e) {
      // User not registered yet, show basic menu
      menuItems = [
        { name: 'Setup System', action: 'setupSystem' }
      ];
    }

    // Create menu
    const menu = ui.createMenu(CONFIG.UI.MENU_TITLE);

    menuItems.forEach(item => {
      if (item.name === '---') {
        menu.addSeparator();
      } else {
        menu.addItem(item.name, item.action);
      }
    });

    menu.addSeparator();
    menu.addItem('Tentang Sistem', 'showAbout');
    menu.addToUi();

  } catch (error) {
    Logger.log(`Error in onOpen: ${error.message}`);
  }
}

/**
 * Show about dialog
 */
function showAbout() {
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Sistem Manajemen Kegiatan Akademik</h2>
      <p><strong>Versi:</strong> 1.0.0</p>
      <p><strong>Deskripsi:</strong> Sistem terintegrasi untuk mengelola pendaftaran kegiatan akademik
      (Kerja Praktek, Seminar Proposal, Seminar Hasil, Sidang Skripsi)</p>

      <h3>Fitur Utama:</h3>
      <ul>
        <li>Multi-role user management (Admin, Kaprodi, Dosen, Mahasiswa)</li>
        <li>Form pendaftaran 4 jenis kegiatan</li>
        <li>Workflow approval multi-level</li>
        <li>Notifikasi email otomatis</li>
        <li>Dashboard role-based</li>
        <li>Tracking dan log aktivitas</li>
      </ul>

      <p><strong>Dikembangkan dengan:</strong> Google Apps Script & Google Spreadsheet</p>
    </div>
  `;

  const htmlOutput = HtmlService.createHtmlOutput(html)
    .setWidth(500)
    .setHeight(400);

  SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Tentang Sistem');
}
