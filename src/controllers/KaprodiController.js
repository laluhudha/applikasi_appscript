/**
 * Kaprodi Controller
 * Controller untuk fungsi-fungsi Ketua Program Studi
 */

const KaprodiController = {
  /**
   * Show approve pendaftaran
   */
  showApprovePendaftaran: function() {
    try {
      AuthService.requirePermission('approve_pendaftaran');

      const currentUser = AuthService.getCurrentUser();
      const allPendaftaran = Pendaftaran.getByProgramStudi(currentUser.programStudi);

      // Filter yang perlu approval (status Review Dosen)
      const needApproval = allPendaftaran.filter(p => p.status === CONFIG.STATUS.REVIEW_DOSEN);

      // Create HTML
      let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Daftar Pendaftaran untuk Diapprove</h2>
          <p>Program Studi: ${currentUser.programStudi}</p>
          <p>Total yang perlu approval: ${needApproval.length} pendaftaran</p>
      `;

      if (needApproval.length === 0) {
        html += '<p>Tidak ada pendaftaran yang perlu approval saat ini.</p>';
      } else {
        html += `
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px;">ID</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Tanggal</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Mahasiswa</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Jenis Kegiatan</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Judul</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Reviewed By</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
        `;

        needApproval.forEach(p => {
          html += `
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.id}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${formatDate(p.timestamp, 'dd/MM/yyyy')}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.namaMahasiswa}<br><small>${p.nim}</small></td>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.jenisKegiatan}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(truncateString(p.judul, 50))}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.reviewedBy}<br><small>${p.reviewedAt ? formatDate(p.reviewedAt) : ''}</small></td>
              <td style="border: 1px solid #ddd; padding: 8px;">
                <button onclick="approvePendaftaran('${p.id}')">Review</button>
              </td>
            </tr>
          `;
        });

        html += `
            </tbody>
          </table>
          <script>
            function approvePendaftaran(id) {
              google.script.host.close();
              google.script.run.showApprovalDialog(id);
            }
          </script>
        `;
      }

      html += '</div>';

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(1100)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Approve Pendaftaran');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show statistics
   */
  showStatistics: function() {
    try {
      AuthService.requirePermission('view_statistics');

      const currentUser = AuthService.getCurrentUser();
      const stats = Pendaftaran.getStatistics(currentUser.programStudi);

      // Create HTML
      let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Statistik Program Studi ${currentUser.programStudi}</h2>

          <h3>Total Pendaftaran: ${stats.total}</h3>

          <h3>Berdasarkan Status</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Status</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Jumlah</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Persentase</th>
              </tr>
            </thead>
            <tbody>
      `;

      Object.entries(stats.byStatus).forEach(([status, count]) => {
        const percentage = stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : 0;
        const statusColor = getStatusColor(status);

        html += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">
              <span style="display: inline-block; width: 15px; height: 15px; background-color: ${statusColor}; margin-right: 5px;"></span>
              ${status}
            </td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${count}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${percentage}%</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>

          <h3>Berdasarkan Jenis Kegiatan</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Jenis Kegiatan</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Jumlah</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Persentase</th>
              </tr>
            </thead>
            <tbody>
      `;

      Object.entries(stats.byJenisKegiatan).forEach(([jenis, count]) => {
        const percentage = stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : 0;

        html += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${jenis}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${count}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${percentage}%</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>
        </div>
      `;

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(700)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Statistik Program Studi');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show approval dialog
   */
  showApprovalDialog: function(idPendaftaran) {
    try {
      const currentUser = AuthService.getCurrentUser();
      const pendaftaran = Pendaftaran.findById(idPendaftaran);

      if (!pendaftaran) {
        throw new Error('Pendaftaran tidak ditemukan');
      }

      if (!pendaftaran.canView(currentUser)) {
        throw new Error('Anda tidak memiliki akses ke pendaftaran ini');
      }

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
            }
            .field {
              margin: 10px 0;
            }
            .field label {
              font-weight: bold;
              display: block;
              margin-bottom: 5px;
            }
            .field textarea {
              width: 100%;
              min-height: 100px;
              padding: 8px;
            }
            .buttons {
              margin-top: 20px;
            }
            .button {
              padding: 10px 20px;
              margin-right: 10px;
              cursor: pointer;
              border: none;
              font-size: 14px;
            }
            .btn-approve {
              background-color: #4CAF50;
              color: white;
            }
            .btn-reject {
              background-color: #F44336;
              color: white;
            }
            .btn-cancel {
              background-color: #9E9E9E;
              color: white;
            }
          </style>
        </head>
        <body>
          <h2>Approval Pendaftaran</h2>

          <div class="field">
            <label>ID Pendaftaran:</label>
            <div>${pendaftaran.id}</div>
          </div>

          <div class="field">
            <label>Mahasiswa:</label>
            <div>${pendaftaran.namaMahasiswa} (${pendaftaran.nim})</div>
          </div>

          <div class="field">
            <label>Program Studi:</label>
            <div>${pendaftaran.programStudi}</div>
          </div>

          <div class="field">
            <label>Jenis Kegiatan:</label>
            <div>${pendaftaran.jenisKegiatan}</div>
          </div>

          <div class="field">
            <label>Judul:</label>
            <div>${escapeHtml(pendaftaran.judul)}</div>
          </div>

          <div class="field">
            <label>Deskripsi:</label>
            <div>${escapeHtml(pendaftaran.deskripsi)}</div>
          </div>

          <div class="field">
            <label>Pembimbing:</label>
            <div>1. ${pendaftaran.pembimbing1}</div>
            ${pendaftaran.pembimbing2 ? `<div>2. ${pendaftaran.pembimbing2}</div>` : ''}
          </div>

          ${pendaftaran.penguji1 || pendaftaran.penguji2 ? `
          <div class="field">
            <label>Penguji:</label>
            ${pendaftaran.penguji1 ? `<div>1. ${pendaftaran.penguji1}</div>` : ''}
            ${pendaftaran.penguji2 ? `<div>2. ${pendaftaran.penguji2}</div>` : ''}
          </div>
          ` : ''}

          ${pendaftaran.dokumenUrl ? `
          <div class="field">
            <label>Dokumen:</label>
            <div><a href="${pendaftaran.dokumenUrl}" target="_blank">Lihat Dokumen</a></div>
          </div>
          ` : ''}

          <div class="field">
            <label>Reviewed By:</label>
            <div>${pendaftaran.reviewedBy} pada ${pendaftaran.reviewedAt ? formatDate(pendaftaran.reviewedAt) : ''}</div>
          </div>

          ${pendaftaran.catatanReview ? `
          <div class="field">
            <label>Catatan Review Dosen:</label>
            <div>${escapeHtml(pendaftaran.catatanReview)}</div>
          </div>
          ` : ''}

          <div class="field">
            <label>Catatan Approval:</label>
            <textarea id="catatan" placeholder="Masukkan catatan approval (opsional)..."></textarea>
          </div>

          <div class="buttons">
            <button class="button btn-approve" onclick="approve()">Approve</button>
            <button class="button btn-reject" onclick="reject()">Reject</button>
            <button class="button btn-cancel" onclick="google.script.host.close()">Batal</button>
          </div>

          <div id="message" style="margin-top: 20px;"></div>

          <script>
            function approve() {
              const catatan = document.getElementById('catatan').value;
              document.getElementById('message').innerHTML = 'Processing...';

              google.script.run
                .withSuccessHandler(onSuccess)
                .withFailureHandler(onFailure)
                .doApprovalApprove('${pendaftaran.id}', catatan);
            }

            function reject() {
              const catatan = document.getElementById('catatan').value;

              if (!catatan.trim()) {
                alert('Catatan harus diisi untuk reject');
                return;
              }

              document.getElementById('message').innerHTML = 'Processing...';

              google.script.run
                .withSuccessHandler(onSuccess)
                .withFailureHandler(onFailure)
                .doApprovalReject('${pendaftaran.id}', catatan);
            }

            function onSuccess(result) {
              document.getElementById('message').innerHTML =
                '<p style="color: green;">' + result.message + '</p>';

              setTimeout(function() {
                google.script.host.close();
              }, 2000);
            }

            function onFailure(error) {
              document.getElementById('message').innerHTML =
                '<p style="color: red;">Error: ' + error.message + '</p>';
            }
          </script>
        </body>
        </html>
      `;

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(700)
        .setHeight(800);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Approval Pendaftaran');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  }
};

// Server-side functions for approval
function doApprovalApprove(idPendaftaran, catatan) {
  try {
    const result = updateStatus(idPendaftaran, CONFIG.STATUS.APPROVED_KAPRODI, catatan || 'Disetujui oleh Kaprodi');
    return result;
  } catch (error) {
    return { success: false, message: error.message };
  }
}

function doApprovalReject(idPendaftaran, catatan) {
  try {
    const result = updateStatus(idPendaftaran, CONFIG.STATUS.REJECTED_KAPRODI, catatan);
    return result;
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Expose functions to be called from menu
function showApprovePendaftaran() {
  KaprodiController.showApprovePendaftaran();
}

function showStatistics() {
  KaprodiController.showStatistics();
}

function showApprovalDialog(idPendaftaran) {
  KaprodiController.showApprovalDialog(idPendaftaran);
}
