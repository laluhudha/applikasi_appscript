/**
 * Admin Controller
 * Controller untuk fungsi-fungsi admin
 */

const AdminController = {
  /**
   * Show manage users
   */
  showManageUsers: function() {
    try {
      AuthService.requirePermission('manage_users');

      const allUsers = User.getAll();

      // Create HTML
      let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Kelola User</h2>
          <p>Total: ${allUsers.length} users</p>

          <button onclick="addUser()" style="padding: 10px 20px; background-color: #4285F4; color: white; border: none; margin-bottom: 20px; cursor: pointer;">
            Tambah User Baru
          </button>

          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px;">ID</th>
                <th style="border: 1px solid #ddd; padding: 8px;">NIM/NIP</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Email</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Nama</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Role</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Program Studi</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Status</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
      `;

      allUsers.forEach(user => {
        const statusBadge = user.statusAktif ?
          '<span style="color: green;">Aktif</span>' :
          '<span style="color: red;">Nonaktif</span>';

        html += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${user.id}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${user.nimNip}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${user.email}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${user.nama}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${user.role}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${user.programStudi}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${statusBadge}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">
              <button onclick="editUser('${user.id}')">Edit</button>
            </td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>

          <script>
            function addUser() {
              google.script.host.close();
              google.script.run.showAddUserDialog();
            }

            function editUser(userId) {
              google.script.host.close();
              google.script.run.showEditUserDialog(userId);
            }
          </script>
        </div>
      `;

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(1100)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Kelola User');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show add user dialog
   */
  showAddUserDialog: function() {
    try {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .field { margin: 15px 0; }
            .field label { font-weight: bold; display: block; margin-bottom: 5px; }
            .field input, .field select { width: 100%; padding: 8px; box-sizing: border-box; }
            .button { padding: 10px 20px; margin-right: 10px; cursor: pointer; border: none; font-size: 14px; }
            .btn-save { background-color: #4285F4; color: white; }
            .btn-cancel { background-color: #9E9E9E; color: white; }
          </style>
        </head>
        <body>
          <h2>Tambah User Baru</h2>

          <div class="field">
            <label>NIM/NIP:</label>
            <input type="text" id="nimNip" required>
          </div>

          <div class="field">
            <label>Email:</label>
            <input type="email" id="email" required>
          </div>

          <div class="field">
            <label>Nama:</label>
            <input type="text" id="nama" required>
          </div>

          <div class="field">
            <label>Role:</label>
            <select id="role" required>
              ${Object.values(CONFIG.ROLES).map(role => `<option value="${role}">${role}</option>`).join('')}
            </select>
          </div>

          <div class="field">
            <label>Program Studi:</label>
            <select id="programStudi" required>
              ${CONFIG.PROGRAM_STUDI.map(prodi => `<option value="${prodi}">${prodi}</option>`).join('')}
            </select>
          </div>

          <div class="field">
            <label>
              <input type="checkbox" id="statusAktif" checked>
              Status Aktif
            </label>
          </div>

          <div style="margin-top: 20px;">
            <button class="button btn-save" onclick="save()">Simpan</button>
            <button class="button btn-cancel" onclick="google.script.host.close()">Batal</button>
          </div>

          <div id="message" style="margin-top: 20px;"></div>

          <script>
            function save() {
              const userData = {
                nimNip: document.getElementById('nimNip').value,
                email: document.getElementById('email').value,
                nama: document.getElementById('nama').value,
                role: document.getElementById('role').value,
                programStudi: document.getElementById('programStudi').value,
                statusAktif: document.getElementById('statusAktif').checked
              };

              if (!userData.nimNip || !userData.email || !userData.nama) {
                alert('Semua field harus diisi');
                return;
              }

              document.getElementById('message').innerHTML = 'Saving...';

              google.script.run
                .withSuccessHandler(onSuccess)
                .withFailureHandler(onFailure)
                .doSaveUser(userData);
            }

            function onSuccess(result) {
              if (result.success) {
                document.getElementById('message').innerHTML = '<p style="color: green;">' + result.message + '</p>';
                setTimeout(function() { google.script.host.close(); }, 1500);
              } else {
                document.getElementById('message').innerHTML = '<p style="color: red;">' + result.message + '</p>';
              }
            }

            function onFailure(error) {
              document.getElementById('message').innerHTML = '<p style="color: red;">Error: ' + error.message + '</p>';
            }
          </script>
        </body>
        </html>
      `;

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(500)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Tambah User');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show edit user dialog
   */
  showEditUserDialog: function(userId) {
    try {
      const user = User.findById(userId);
      if (!user) {
        throw new Error('User tidak ditemukan');
      }

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .field { margin: 15px 0; }
            .field label { font-weight: bold; display: block; margin-bottom: 5px; }
            .field input, .field select { width: 100%; padding: 8px; box-sizing: border-box; }
            .button { padding: 10px 20px; margin-right: 10px; cursor: pointer; border: none; font-size: 14px; }
            .btn-save { background-color: #4285F4; color: white; }
            .btn-delete { background-color: #F44336; color: white; }
            .btn-cancel { background-color: #9E9E9E; color: white; }
          </style>
        </head>
        <body>
          <h2>Edit User</h2>

          <input type="hidden" id="userId" value="${user.id}">

          <div class="field">
            <label>NIM/NIP:</label>
            <input type="text" id="nimNip" value="${user.nimNip}" required>
          </div>

          <div class="field">
            <label>Email:</label>
            <input type="email" id="email" value="${user.email}" required>
          </div>

          <div class="field">
            <label>Nama:</label>
            <input type="text" id="nama" value="${user.nama}" required>
          </div>

          <div class="field">
            <label>Role:</label>
            <select id="role" required>
              ${Object.values(CONFIG.ROLES).map(role =>
                `<option value="${role}" ${user.role === role ? 'selected' : ''}>${role}</option>`
              ).join('')}
            </select>
          </div>

          <div class="field">
            <label>Program Studi:</label>
            <select id="programStudi" required>
              ${CONFIG.PROGRAM_STUDI.map(prodi =>
                `<option value="${prodi}" ${user.programStudi === prodi ? 'selected' : ''}>${prodi}</option>`
              ).join('')}
            </select>
          </div>

          <div class="field">
            <label>
              <input type="checkbox" id="statusAktif" ${user.statusAktif ? 'checked' : ''}>
              Status Aktif
            </label>
          </div>

          <div style="margin-top: 20px;">
            <button class="button btn-save" onclick="save()">Simpan</button>
            <button class="button btn-delete" onclick="deleteUser()">Nonaktifkan</button>
            <button class="button btn-cancel" onclick="google.script.host.close()">Batal</button>
          </div>

          <div id="message" style="margin-top: 20px;"></div>

          <script>
            function save() {
              const userData = {
                id: document.getElementById('userId').value,
                nimNip: document.getElementById('nimNip').value,
                email: document.getElementById('email').value,
                nama: document.getElementById('nama').value,
                role: document.getElementById('role').value,
                programStudi: document.getElementById('programStudi').value,
                statusAktif: document.getElementById('statusAktif').checked
              };

              document.getElementById('message').innerHTML = 'Saving...';

              google.script.run
                .withSuccessHandler(onSuccess)
                .withFailureHandler(onFailure)
                .doUpdateUser(userData);
            }

            function deleteUser() {
              if (!confirm('Apakah Anda yakin ingin menonaktifkan user ini?')) {
                return;
              }

              const userId = document.getElementById('userId').value;

              google.script.run
                .withSuccessHandler(onSuccess)
                .withFailureHandler(onFailure)
                .doDeleteUser(userId);
            }

            function onSuccess(result) {
              if (result.success) {
                document.getElementById('message').innerHTML = '<p style="color: green;">' + result.message + '</p>';
                setTimeout(function() { google.script.host.close(); }, 1500);
              } else {
                document.getElementById('message').innerHTML = '<p style="color: red;">' + result.message + '</p>';
              }
            }

            function onFailure(error) {
              document.getElementById('message').innerHTML = '<p style="color: red;">Error: ' + error.message + '</p>';
            }
          </script>
        </body>
        </html>
      `;

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(500)
        .setHeight(650);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Edit User');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show manage kegiatan
   */
  showManageKegiatan: function() {
    try {
      AuthService.requirePermission('manage_kegiatan');

      const allKegiatan = Kegiatan.getAll();

      let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Kelola Kegiatan</h2>
          <p>Total: ${allKegiatan.length} kegiatan</p>

          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px;">ID</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Jenis Kegiatan</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Deskripsi</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Persyaratan</th>
              </tr>
            </thead>
            <tbody>
      `;

      allKegiatan.forEach(kegiatan => {
        html += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${kegiatan.id}</td>
            <td style="border: 1px solid #ddd; padding: 8px;"><strong>${kegiatan.jenisKegiatan}</strong></td>
            <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(kegiatan.deskripsi)}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(kegiatan.persyaratan).replace(/\n/g, '<br>')}</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>
        </div>
      `;

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(1000)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Kelola Kegiatan');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show generate report
   */
  showGenerateReport: function() {
    try {
      AuthService.requirePermission('generate_report');

      const stats = Pendaftaran.getStatistics();

      let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Laporan Sistem</h2>

          <h3>Statistik Keseluruhan</h3>
          <p><strong>Total Pendaftaran:</strong> ${stats.total}</p>

          <h3>Berdasarkan Status</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px;">Status</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Jumlah</th>
              </tr>
            </thead>
            <tbody>
      `;

      Object.entries(stats.byStatus).forEach(([status, count]) => {
        html += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${status}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${count}</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>

          <h3>Berdasarkan Jenis Kegiatan</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px;">Jenis Kegiatan</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Jumlah</th>
              </tr>
            </thead>
            <tbody>
      `;

      Object.entries(stats.byJenisKegiatan).forEach(([jenis, count]) => {
        html += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${jenis}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${count}</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>

          <h3>Berdasarkan Program Studi</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px;">Program Studi</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Jumlah</th>
              </tr>
            </thead>
            <tbody>
      `;

      Object.entries(stats.byProgramStudi).forEach(([prodi, count]) => {
        html += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${prodi}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${count}</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>

          <div style="margin-top: 30px;">
            <button onclick="exportReport()" style="padding: 10px 20px; background-color: #4285F4; color: white; border: none; cursor: pointer;">
              Export ke CSV
            </button>
          </div>

          <script>
            function exportReport() {
              google.script.run
                .withSuccessHandler(function(result) {
                  alert(result.message);
                })
                .doExportReport();
            }
          </script>
        </div>
      `;

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(800)
        .setHeight(700);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Generate Laporan');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  }
};

// Server-side functions
function doSaveUser(userData) {
  try {
    const user = new User(userData);
    user.save();

    // Send welcome email
    NotificationService.notifyUserCreated(user);

    return {
      success: true,
      message: 'User berhasil disimpan'
    };
  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
}

function doUpdateUser(userData) {
  try {
    const user = User.findById(userData.id);
    if (!user) {
      throw new Error('User tidak ditemukan');
    }

    // Update properties
    user.nimNip = userData.nimNip;
    user.email = userData.email;
    user.nama = userData.nama;
    user.role = userData.role;
    user.programStudi = userData.programStudi;
    user.statusAktif = userData.statusAktif;

    user.save();

    return {
      success: true,
      message: 'User berhasil diupdate'
    };
  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
}

function doDeleteUser(userId) {
  try {
    const user = User.findById(userId);
    if (!user) {
      throw new Error('User tidak ditemukan');
    }

    user.delete();

    return {
      success: true,
      message: 'User berhasil dinonaktifkan'
    };
  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
}

function doExportReport() {
  try {
    const csv = SpreadsheetService.exportToCSV(CONFIG.SHEETS.PENDAFTARAN);
    // In real implementation, this would save to Drive
    // For now, just log it

    return {
      success: true,
      message: 'Laporan berhasil digenerate. Silakan cek sheet Pendaftaran untuk data lengkap.'
    };
  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
}

// Expose functions to be called from menu
function showManageUsers() {
  AdminController.showManageUsers();
}

function showManageKegiatan() {
  AdminController.showManageKegiatan();
}

function showGenerateReport() {
  AdminController.showGenerateReport();
}

function showAddUserDialog() {
  AdminController.showAddUserDialog();
}

function showEditUserDialog(userId) {
  AdminController.showEditUserDialog(userId);
}
