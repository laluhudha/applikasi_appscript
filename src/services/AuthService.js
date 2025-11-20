/**
 * Authentication & Authorization Service
 * Service untuk mengelola authentication dan authorization
 */

const AuthService = {
  /**
   * Get current user
   */
  getCurrentUser: function() {
    const email = getCurrentUser();
    const user = User.findByEmail(email);

    if (!user) {
      throw new Error('User tidak terdaftar dalam sistem. Silakan hubungi administrator.');
    }

    if (!user.statusAktif) {
      throw new Error('User tidak aktif. Silakan hubungi administrator.');
    }

    return user;
  },

  /**
   * Check if user has permission
   */
  hasPermission: function(action) {
    try {
      const user = this.getCurrentUser();
      return user.hasPermission(action);
    } catch (e) {
      Logger.log(`Permission check failed: ${e.message}`);
      return false;
    }
  },

  /**
   * Require permission (throw error if not permitted)
   */
  requirePermission: function(action) {
    if (!this.hasPermission(action)) {
      const user = this.getCurrentUser();
      throw new Error(`Anda tidak memiliki permission untuk: ${action}. Role Anda: ${user.role}`);
    }
    return true;
  },

  /**
   * Check if current user is admin
   */
  isAdmin: function() {
    try {
      const user = this.getCurrentUser();
      return user.isAdmin();
    } catch (e) {
      return false;
    }
  },

  /**
   * Check if current user is Kaprodi
   */
  isKaprodi: function() {
    try {
      const user = this.getCurrentUser();
      return user.isKaprodi();
    } catch (e) {
      return false;
    }
  },

  /**
   * Check if current user is Dosen
   */
  isDosen: function() {
    try {
      const user = this.getCurrentUser();
      return user.isDosen();
    } catch (e) {
      return false;
    }
  },

  /**
   * Check if current user is Mahasiswa
   */
  isMahasiswa: function() {
    try {
      const user = this.getCurrentUser();
      return user.isMahasiswa();
    } catch (e) {
      return false;
    }
  },

  /**
   * Get user role
   */
  getUserRole: function() {
    try {
      const user = this.getCurrentUser();
      return user.role;
    } catch (e) {
      return null;
    }
  },

  /**
   * Get user program studi
   */
  getUserProgramStudi: function() {
    try {
      const user = this.getCurrentUser();
      return user.programStudi;
    } catch (e) {
      return null;
    }
  },

  /**
   * Validate user can access pendaftaran
   */
  canAccessPendaftaran: function(pendaftaranId) {
    const user = this.getCurrentUser();
    const pendaftaran = Pendaftaran.findById(pendaftaranId);

    if (!pendaftaran) {
      return false;
    }

    return pendaftaran.canView(user);
  },

  /**
   * Validate user can edit pendaftaran
   */
  canEditPendaftaran: function(pendaftaranId) {
    const user = this.getCurrentUser();
    const pendaftaran = Pendaftaran.findById(pendaftaranId);

    if (!pendaftaran) {
      return false;
    }

    return pendaftaran.canEdit(user);
  },

  /**
   * Filter pendaftaran berdasarkan role user
   */
  filterPendaftaranByRole: function(allPendaftaran) {
    const user = this.getCurrentUser();

    // Admin dan Kaprodi bisa lihat semua (filtered by prodi untuk Kaprodi)
    if (user.isAdmin()) {
      return allPendaftaran;
    }

    if (user.isKaprodi()) {
      return allPendaftaran.filter(p => p.programStudi === user.programStudi);
    }

    // Mahasiswa hanya bisa lihat miliknya
    if (user.isMahasiswa()) {
      return allPendaftaran.filter(p => p.email === user.email);
    }

    // Dosen bisa lihat yang dia handle (pembimbing/penguji)
    if (user.isDosen()) {
      return allPendaftaran.filter(p =>
        [p.pembimbing1, p.pembimbing2, p.penguji1, p.penguji2].includes(user.email)
      );
    }

    return [];
  },

  /**
   * Get menu items berdasarkan role
   */
  getMenuItems: function() {
    const user = this.getCurrentUser();
    const menuItems = [];

    // Menu umum untuk semua role
    menuItems.push({
      name: 'Dashboard',
      action: 'showDashboard'
    });

    // Menu untuk Mahasiswa
    if (user.isMahasiswa()) {
      menuItems.push({
        name: 'Pendaftaran Baru',
        action: 'showFormPendaftaran'
      });
      menuItems.push({
        name: 'Daftar Pendaftaran Saya',
        action: 'showMyPendaftaran'
      });
    }

    // Menu untuk Dosen
    if (user.isDosen()) {
      menuItems.push({
        name: 'Review Pendaftaran',
        action: 'showReviewPendaftaran'
      });
      menuItems.push({
        name: 'Daftar Bimbingan',
        action: 'showBimbingan'
      });
    }

    // Menu untuk Kaprodi
    if (user.isKaprodi()) {
      menuItems.push({
        name: 'Approve Pendaftaran',
        action: 'showApprovePendaftaran'
      });
      menuItems.push({
        name: 'Statistik Program Studi',
        action: 'showStatistics'
      });
    }

    // Menu untuk Admin
    if (user.isAdmin()) {
      menuItems.push({
        name: 'Kelola User',
        action: 'showManageUsers'
      });
      menuItems.push({
        name: 'Kelola Kegiatan',
        action: 'showManageKegiatan'
      });
      menuItems.push({
        name: 'Generate Laporan',
        action: 'showGenerateReport'
      });
      menuItems.push({
        name: 'Setup System',
        action: 'setupSystem'
      });
    }

    return menuItems;
  }
};
