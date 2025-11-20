/**
 * Menu UI Functions
 * Fungsi-fungsi untuk menampilkan menu dan UI
 */

/**
 * Show dashboard
 */
function showDashboard() {
  try {
    const html = HtmlService.createHtmlOutputFromFile('ui/Dashboard')
      .setWidth(1200)
      .setHeight(700);

    SpreadsheetApp.getUi().showModalDialog(html, 'Dashboard');

  } catch (error) {
    SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
  }
}

/**
 * Show sidebar (for quick navigation)
 */
function showSidebar() {
  try {
    const currentUser = AuthService.getCurrentUser();
    const menuItems = AuthService.getMenuItems();

    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <base target="_top">
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 15px;
            margin: 0;
          }

          h3 {
            color: #4285F4;
            margin-top: 0;
            padding-bottom: 10px;
            border-bottom: 2px solid #4285F4;
          }

          .user-info {
            background-color: #E3F2FD;
            padding: 10px;
            border-radius: 4px;
            margin-bottom: 20px;
            font-size: 12px;
          }

          .menu-list {
            list-style: none;
            padding: 0;
            margin: 0;
          }

          .menu-list li {
            margin-bottom: 8px;
          }

          .menu-list a {
            display: block;
            padding: 10px;
            background-color: #f5f5f5;
            color: #333;
            text-decoration: none;
            border-radius: 4px;
            transition: background-color 0.2s;
          }

          .menu-list a:hover {
            background-color: #4285F4;
            color: white;
          }

          .separator {
            height: 1px;
            background-color: #ddd;
            margin: 15px 0;
          }
        </style>
      </head>
      <body>
        <h3>Quick Menu</h3>

        <div class="user-info">
          <strong>${currentUser.nama}</strong><br>
          ${currentUser.role}<br>
          ${currentUser.programStudi}
        </div>

        <ul class="menu-list">
    `;

    menuItems.forEach(item => {
      if (item.name === '---') {
        html += '<div class="separator"></div>';
      } else {
        html += `
          <li>
            <a href="#" onclick="google.script.run.${item.action}(); return false;">
              ${item.name}
            </a>
          </li>
        `;
      }
    });

    html += `
        </ul>
      </body>
      </html>
    `;

    const htmlOutput = HtmlService.createHtmlOutput(html)
      .setTitle('Menu')
      .setWidth(250);

    SpreadsheetApp.getUi().showSidebar(htmlOutput);

  } catch (error) {
    SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
  }
}

/**
 * Show help/documentation
 */
function showHelp() {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          line-height: 1.6;
        }

        h2 {
          color: #4285F4;
        }

        h3 {
          color: #333;
          margin-top: 20px;
        }

        .role-section {
          background-color: #f5f5f5;
          padding: 15px;
          margin: 10px 0;
          border-left: 4px solid #4285F4;
        }

        ul {
          margin: 10px 0;
        }

        code {
          background-color: #f5f5f5;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: monospace;
        }
      </style>
    </head>
    <body>
      <h2>Panduan Penggunaan Sistem</h2>

      <h3>Workflow Pendaftaran</h3>
      <ol>
        <li><strong>Draft</strong> → Mahasiswa membuat pendaftaran</li>
        <li><strong>Submitted</strong> → Mahasiswa submit pendaftaran</li>
        <li><strong>Review Dosen</strong> → Dosen mereview dan approve</li>
        <li><strong>Approve/Reject Kaprodi</strong> → Kaprodi memberikan approval final</li>
        <li><strong>Completed</strong> → Proses selesai</li>
      </ol>

      <h3>Panduan Per Role</h3>

      <div class="role-section">
        <h4>Mahasiswa</h4>
        <ul>
          <li>Mengisi form pendaftaran kegiatan</li>
          <li>Melihat status permohonan</li>
          <li>Upload dokumen melalui Google Drive</li>
          <li>Cetak lembar pengesahan (setelah approved)</li>
        </ul>
      </div>

      <div class="role-section">
        <h4>Dosen</h4>
        <ul>
          <li>Review proposal/laporan mahasiswa</li>
          <li>Approve atau reject pendaftaran</li>
          <li>Melihat daftar mahasiswa bimbingan</li>
          <li>Memberikan catatan review</li>
        </ul>
      </div>

      <div class="role-section">
        <h4>Ketua Program Studi</h4>
        <ul>
          <li>Approve/reject pendaftaran yang sudah direview dosen</li>
          <li>Melihat statistik program studi</li>
          <li>Monitor progress kegiatan mahasiswa</li>
        </ul>
      </div>

      <div class="role-section">
        <h4>Admin</h4>
        <ul>
          <li>Manage semua data user</li>
          <li>Assign role user</li>
          <li>Manage master data kegiatan</li>
          <li>Generate laporan</li>
          <li>Setup dan konfigurasi sistem</li>
        </ul>
      </div>

      <h3>Tips</h3>
      <ul>
        <li>Pastikan email yang terdaftar aktif untuk menerima notifikasi</li>
        <li>Upload dokumen di Google Drive dan share linknya</li>
        <li>Simpan sebagai draft jika belum siap submit</li>
        <li>Hubungi admin jika ada masalah akses</li>
      </ul>

      <h3>Kontak Support</h3>
      <p>Jika mengalami kendala, hubungi administrator sistem.</p>
    </body>
    </html>
  `;

  const htmlOutput = HtmlService.createHtmlOutput(html)
    .setWidth(700)
    .setHeight(600);

  SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Panduan Sistem');
}
