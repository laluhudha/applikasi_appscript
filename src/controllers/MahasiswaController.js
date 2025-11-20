/**
 * Mahasiswa Controller
 * Controller untuk fungsi-fungsi mahasiswa
 */

const MahasiswaController = {
  /**
   * Show form pendaftaran
   */
  showFormPendaftaran: function() {
    try {
      AuthService.requirePermission('submit_pendaftaran');

      const template = HtmlService.createTemplateFromFile('ui/FormPendaftaran');

      // Get current user
      const currentUser = AuthService.getCurrentUser();
      template.user = {
        nama: currentUser.nama,
        nim: currentUser.nimNip,
        email: currentUser.email,
        programStudi: currentUser.programStudi
      };

      // Get list of dosen for dropdown
      const dosenList = User.getByRole(CONFIG.ROLES.DOSEN);
      template.dosenList = dosenList.map(d => ({
        email: d.email,
        nama: d.nama
      }));

      // Get jenis kegiatan
      template.jenisKegiatanList = Object.values(CONFIG.JENIS_KEGIATAN);

      const html = template.evaluate()
        .setWidth(CONFIG.UI.MODAL_WIDTH)
        .setHeight(CONFIG.UI.MODAL_HEIGHT);

      SpreadsheetApp.getUi().showModalDialog(html, 'Form Pendaftaran Kegiatan');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show my pendaftaran list
   */
  showMyPendaftaran: function() {
    try {
      AuthService.requirePermission('view_dashboard');

      const currentUser = AuthService.getCurrentUser();
      const myPendaftaran = Pendaftaran.getByUserEmail(currentUser.email);

      // Sort by timestamp (newest first)
      const sortedPendaftaran = sortByProperty(myPendaftaran, 'timestamp', false);

      // Create HTML table
      let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Daftar Pendaftaran Saya</h2>
          <p>Total: ${myPendaftaran.length} pendaftaran</p>
      `;

      if (sortedPendaftaran.length === 0) {
        html += '<p>Belum ada pendaftaran. Silakan buat pendaftaran baru.</p>';
      } else {
        html += `
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px;">ID</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Tanggal</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Jenis Kegiatan</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Judul</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Status</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Catatan</th>
              </tr>
            </thead>
            <tbody>
        `;

        sortedPendaftaran.forEach(p => {
          const statusColor = getStatusColor(p.status);
          html += `
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.id}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${formatDate(p.timestamp, 'dd/MM/yyyy')}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.jenisKegiatan}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(truncateString(p.judul, 50))}</td>
              <td style="border: 1px solid #ddd; padding: 8px; background-color: ${statusColor}; color: white; font-weight: bold;">
                ${p.status}
              </td>
              <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(truncateString(p.catatanReview, 50))}</td>
            </tr>
          `;
        });

        html += `
            </tbody>
          </table>
        `;
      }

      html += '</div>';

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(900)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Daftar Pendaftaran Saya');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Edit pendaftaran
   */
  editPendaftaran: function(idPendaftaran) {
    try {
      const currentUser = AuthService.getCurrentUser();
      const pendaftaran = Pendaftaran.findById(idPendaftaran);

      if (!pendaftaran) {
        throw new Error('Pendaftaran tidak ditemukan');
      }

      if (!pendaftaran.canEdit(currentUser)) {
        throw new Error('Anda tidak dapat mengedit pendaftaran ini');
      }

      // Show edit form (similar to form pendaftaran but with existing data)
      // Implementation would be similar to showFormPendaftaran but pre-filled

      SpreadsheetApp.getUi().alert(
        'Edit Pendaftaran',
        `Fitur edit untuk ID ${idPendaftaran} akan segera tersedia`,
        SpreadsheetApp.getUi().ButtonSet.OK
      );

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Generate lembar pengesahan
   */
  generateLembarPengesahan: function(idPendaftaran) {
    try {
      AuthService.requirePermission('printout_pengesahan');

      const currentUser = AuthService.getCurrentUser();
      const pendaftaran = Pendaftaran.findById(idPendaftaran);

      if (!pendaftaran) {
        throw new Error('Pendaftaran tidak ditemukan');
      }

      if (pendaftaran.email !== currentUser.email) {
        throw new Error('Anda hanya dapat mencetak lembar pengesahan untuk pendaftaran Anda sendiri');
      }

      // Check if approved
      if (pendaftaran.status !== CONFIG.STATUS.APPROVED_KAPRODI &&
          pendaftaran.status !== CONFIG.STATUS.COMPLETED) {
        throw new Error('Lembar pengesahan hanya dapat dicetak setelah pendaftaran disetujui Kaprodi');
      }

      // Generate HTML for lembar pengesahan
      const html = this.generateLembarPengesahanHTML(pendaftaran);

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(800)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Lembar Pengesahan');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Generate HTML for lembar pengesahan
   */
  generateLembarPengesahanHTML: function(pendaftaran) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          @media print {
            .no-print { display: none; }
          }
          body {
            font-family: 'Times New Roman', serif;
            margin: 40px;
            line-height: 1.6;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .title {
            font-size: 18px;
            font-weight: bold;
            text-decoration: underline;
          }
          .content {
            margin: 20px 0;
          }
          .field {
            margin: 10px 0;
          }
          .signature-section {
            margin-top: 50px;
          }
          .signature-box {
            display: inline-block;
            width: 200px;
            text-align: center;
            margin: 20px 50px;
          }
          .print-button {
            margin: 20px 0;
            padding: 10px 20px;
            background-color: #4285F4;
            color: white;
            border: none;
            cursor: pointer;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <button class="print-button no-print" onclick="window.print()">Cetak Lembar Pengesahan</button>

        <div class="header">
          <h3>UNIVERSITAS [NAMA UNIVERSITAS]</h3>
          <h4>FAKULTAS [NAMA FAKULTAS]</h4>
          <h4>PROGRAM STUDI ${pendaftaran.programStudi.toUpperCase()}</h4>
        </div>

        <div class="header">
          <p class="title">LEMBAR PENGESAHAN</p>
          <p class="title">${pendaftaran.jenisKegiatan.toUpperCase()}</p>
        </div>

        <div class="content">
          <div class="field">
            <strong>Nama Mahasiswa:</strong> ${escapeHtml(pendaftaran.namaMahasiswa)}
          </div>
          <div class="field">
            <strong>NIM:</strong> ${pendaftaran.nim}
          </div>
          <div class="field">
            <strong>Program Studi:</strong> ${pendaftaran.programStudi}
          </div>
          <div class="field">
            <strong>Judul:</strong><br>
            ${escapeHtml(pendaftaran.judul)}
          </div>
        </div>

        <div class="signature-section">
          <p>Telah disetujui dan disahkan pada tanggal ${formatDate(pendaftaran.approvedAt || new Date(), 'dd MMMM yyyy')}</p>

          <div style="margin-top: 50px;">
            <div class="signature-box">
              <p>Pembimbing I</p>
              <br><br><br>
              <p>_______________________</p>
              <p>${pendaftaran.pembimbing1}</p>
            </div>

            ${pendaftaran.pembimbing2 ? `
            <div class="signature-box">
              <p>Pembimbing II</p>
              <br><br><br>
              <p>_______________________</p>
              <p>${pendaftaran.pembimbing2}</p>
            </div>
            ` : ''}
          </div>

          <div style="margin-top: 50px;">
            <div class="signature-box" style="float: right;">
              <p>Mengetahui,</p>
              <p>Ketua Program Studi</p>
              <br><br><br>
              <p>_______________________</p>
              <p>NIP. </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }
};

// Expose functions to be called from menu
function showFormPendaftaran() {
  MahasiswaController.showFormPendaftaran();
}

function showMyPendaftaran() {
  MahasiswaController.showMyPendaftaran();
}
