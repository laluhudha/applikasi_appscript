/**
 * Dosen Controller
 * Controller untuk fungsi-fungsi dosen
 */

const DosenController = {
  /**
   * Show review pendaftaran
   */
  showReviewPendaftaran: function() {
    try {
      AuthService.requirePermission('review_pendaftaran');

      const currentUser = AuthService.getCurrentUser();
      const pendaftaranList = Pendaftaran.getForDosen(currentUser.email);

      // Filter yang perlu direview (status Submitted)
      const needReview = pendaftaranList.filter(p => p.status === CONFIG.STATUS.SUBMITTED);

      // Create HTML
      let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Daftar Pendaftaran untuk Direview</h2>
          <p>Total yang perlu direview: ${needReview.length} pendaftaran</p>
      `;

      if (needReview.length === 0) {
        html += '<p>Tidak ada pendaftaran yang perlu direview saat ini.</p>';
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
                <th style="border: 1px solid #ddd; padding: 8px;">Peran</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
        `;

        needReview.forEach(p => {
          // Determine role (pembimbing/penguji)
          let peran = '';
          if (p.pembimbing1 === currentUser.email) peran = 'Pembimbing 1';
          else if (p.pembimbing2 === currentUser.email) peran = 'Pembimbing 2';
          else if (p.penguji1 === currentUser.email) peran = 'Penguji 1';
          else if (p.penguji2 === currentUser.email) peran = 'Penguji 2';

          html += `
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.id}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${formatDate(p.timestamp, 'dd/MM/yyyy')}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.namaMahasiswa}<br><small>${p.nim}</small></td>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.jenisKegiatan}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(truncateString(p.judul, 50))}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${peran}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">
                <button onclick="reviewPendaftaran('${p.id}')">Review</button>
              </td>
            </tr>
          `;
        });

        html += `
            </tbody>
          </table>
          <script>
            function reviewPendaftaran(id) {
              google.script.host.close();
              google.script.run.showReviewDialog(id);
            }
          </script>
        `;
      }

      html += '</div>';

      const htmlOutput = HtmlService.createHtmlOutput(html)
        .setWidth(1000)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Review Pendaftaran');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show bimbingan list
   */
  showBimbingan: function() {
    try {
      AuthService.requirePermission('review_pendaftaran');

      const currentUser = AuthService.getCurrentUser();
      const pendaftaranList = Pendaftaran.getForDosen(currentUser.email);

      // Sort by status and timestamp
      const sortedList = sortByProperty(pendaftaranList, 'timestamp', false);

      // Create HTML
      let html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Daftar Bimbingan/Penguji</h2>
          <p>Total: ${pendaftaranList.length} mahasiswa</p>
      `;

      if (sortedList.length === 0) {
        html += '<p>Belum ada mahasiswa yang Anda bimbing/uji.</p>';
      } else {
        html += `
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background-color: #4285F4; color: white;">
                <th style="border: 1px solid #ddd; padding: 8px;">Mahasiswa</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Jenis Kegiatan</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Judul</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Peran</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Status</th>
                <th style="border: 1px solid #ddd; padding: 8px;">Tanggal</th>
              </tr>
            </thead>
            <tbody>
        `;

        sortedList.forEach(p => {
          const statusColor = getStatusColor(p.status);

          // Determine role
          let peran = '';
          if (p.pembimbing1 === currentUser.email) peran = 'Pembimbing 1';
          else if (p.pembimbing2 === currentUser.email) peran = 'Pembimbing 2';
          else if (p.penguji1 === currentUser.email) peran = 'Penguji 1';
          else if (p.penguji2 === currentUser.email) peran = 'Penguji 2';

          html += `
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px;">
                ${p.namaMahasiswa}<br>
                <small>${p.nim}</small><br>
                <small>${p.programStudi}</small>
              </td>
              <td style="border: 1px solid #ddd; padding: 8px;">${p.jenisKegiatan}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${escapeHtml(truncateString(p.judul, 60))}</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${peran}</td>
              <td style="border: 1px solid #ddd; padding: 8px; background-color: ${statusColor}; color: white;">
                ${p.status}
              </td>
              <td style="border: 1px solid #ddd; padding: 8px;">${formatDate(p.timestamp, 'dd/MM/yyyy')}</td>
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
        .setWidth(1000)
        .setHeight(600);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Daftar Bimbingan/Penguji');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  },

  /**
   * Show review dialog
   */
  showReviewDialog: function(idPendaftaran) {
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
          <h2>Review Pendaftaran</h2>

          <div class="field">
            <label>ID Pendaftaran:</label>
            <div>${pendaftaran.id}</div>
          </div>

          <div class="field">
            <label>Mahasiswa:</label>
            <div>${pendaftaran.namaMahasiswa} (${pendaftaran.nim})</div>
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

          ${pendaftaran.dokumenUrl ? `
          <div class="field">
            <label>Dokumen:</label>
            <div><a href="${pendaftaran.dokumenUrl}" target="_blank">Lihat Dokumen</a></div>
          </div>
          ` : ''}

          <div class="field">
            <label>Catatan Review:</label>
            <textarea id="catatan" placeholder="Masukkan catatan review..."></textarea>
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
                .doReviewApprove('${pendaftaran.id}', catatan);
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
                .doReviewReject('${pendaftaran.id}', catatan);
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
        .setWidth(600)
        .setHeight(700);

      SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'Review Pendaftaran');

    } catch (error) {
      SpreadsheetApp.getUi().alert('Error', error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    }
  }
};

// Server-side functions for review
function doReviewApprove(idPendaftaran, catatan) {
  try {
    const result = updateStatus(idPendaftaran, CONFIG.STATUS.REVIEW_DOSEN, catatan || 'Disetujui oleh dosen');
    return result;
  } catch (error) {
    return { success: false, message: error.message };
  }
}

function doReviewReject(idPendaftaran, catatan) {
  try {
    const result = updateStatus(idPendaftaran, CONFIG.STATUS.REJECTED_DOSEN, catatan);
    return result;
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Expose functions to be called from menu
function showReviewPendaftaran() {
  DosenController.showReviewPendaftaran();
}

function showBimbingan() {
  DosenController.showBimbingan();
}

function showReviewDialog(idPendaftaran) {
  DosenController.showReviewDialog(idPendaftaran);
}
