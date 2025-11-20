/**
 * Email Service
 * Service untuk mengelola pengiriman email
 */

const EmailService = {
  /**
   * Send email notification untuk pendaftaran baru
   */
  sendPendaftaranSubmitted: function(pendaftaran) {
    const subject = `Pendaftaran ${pendaftaran.jenisKegiatan} - ${pendaftaran.namaMahasiswa}`;

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4285F4;">Pendaftaran Berhasil Disubmit</h2>
        <p>Yth. ${pendaftaran.namaMahasiswa},</p>
        <p>Pendaftaran Anda telah berhasil disubmit dengan detail sebagai berikut:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">ID Pendaftaran</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.id}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Jenis Kegiatan</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.jenisKegiatan}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Judul</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(pendaftaran.judul)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Status</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.status}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Tanggal Submit</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${formatDate(pendaftaran.timestamp)}</td>
          </tr>
        </table>

        <p>Pendaftaran Anda akan segera direview oleh dosen pembimbing.</p>
        <p>Anda akan menerima notifikasi email ketika status pendaftaran berubah.</p>

        <p>Terima kasih,<br>Sistem Akademik</p>
      </div>
    `;

    return sendEmail(pendaftaran.email, subject, htmlBody);
  },

  /**
   * Send email notification untuk dosen review
   */
  sendReviewNotificationToDosen: function(pendaftaran) {
    const dosenEmails = [pendaftaran.pembimbing1, pendaftaran.pembimbing2].filter(email => email);

    dosenEmails.forEach(dosenEmail => {
      const subject = `Review Pendaftaran ${pendaftaran.jenisKegiatan} - ${pendaftaran.namaMahasiswa}`;

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4285F4;">Permintaan Review Pendaftaran</h2>
          <p>Yth. Bapak/Ibu Dosen,</p>
          <p>Anda mendapat permintaan untuk mereview pendaftaran ${pendaftaran.jenisKegiatan} dari mahasiswa:</p>

          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">ID Pendaftaran</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.id}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Nama Mahasiswa</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.namaMahasiswa}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">NIM</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.nim}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Program Studi</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.programStudi}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Jenis Kegiatan</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.jenisKegiatan}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Judul</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(pendaftaran.judul)}</td>
            </tr>
          </table>

          <p>Silakan login ke sistem untuk mereview pendaftaran ini.</p>

          <p>Terima kasih,<br>Sistem Akademik</p>
        </div>
      `;

      sendEmail(dosenEmail, subject, htmlBody);
    });
  },

  /**
   * Send email notification untuk status update
   */
  sendStatusUpdate: function(pendaftaran, oldStatus, newStatus, catatan = '') {
    const subject = `Update Status Pendaftaran - ${pendaftaran.jenisKegiatan}`;

    const statusColor = getStatusColor(newStatus);

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4285F4;">Update Status Pendaftaran</h2>
        <p>Yth. ${pendaftaran.namaMahasiswa},</p>
        <p>Status pendaftaran Anda telah diupdate:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">ID Pendaftaran</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.id}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Jenis Kegiatan</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.jenisKegiatan}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Judul</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(pendaftaran.judul)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Status Sebelumnya</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${oldStatus}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Status Baru</td>
            <td style="padding: 8px; border: 1px solid #ddd; background-color: ${statusColor}; color: #FFFFFF;">
              <strong>${newStatus}</strong>
            </td>
          </tr>
          ${catatan ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Catatan</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(catatan)}</td>
          </tr>
          ` : ''}
        </table>

        ${this.getStatusAdvice(newStatus)}

        <p>Terima kasih,<br>Sistem Akademik</p>
      </div>
    `;

    return sendEmail(pendaftaran.email, subject, htmlBody);
  },

  /**
   * Get advice based on status
   */
  getStatusAdvice: function(status) {
    const advice = {
      'Review Dosen': '<p>Pendaftaran Anda sedang direview oleh dosen pembimbing. Mohon menunggu.</p>',
      'Approved Kaprodi': '<p style="color: green;"><strong>Selamat!</strong> Pendaftaran Anda telah disetujui oleh Ketua Program Studi.</p>',
      'Rejected Kaprodi': '<p style="color: red;">Pendaftaran Anda ditolak oleh Ketua Program Studi. Silakan periksa catatan dan hubungi Kaprodi untuk informasi lebih lanjut.</p>',
      'Rejected Dosen': '<p style="color: red;">Pendaftaran Anda ditolak oleh dosen pembimbing. Silakan periksa catatan dan lakukan perbaikan.</p>',
      'Completed': '<p style="color: green;"><strong>Selamat!</strong> Pendaftaran Anda telah selesai diproses.</p>'
    };

    return advice[status] || '<p>Silakan login ke sistem untuk melihat detail.</p>';
  },

  /**
   * Send email notification ke Kaprodi untuk approval
   */
  sendApprovalNotificationToKaprodi: function(pendaftaran) {
    // Get Kaprodi by program studi
    const kaprodiList = User.getByRole(CONFIG.ROLES.KAPRODI);
    const kaprodi = kaprodiList.find(k => k.programStudi === pendaftaran.programStudi);

    if (!kaprodi) {
      Logger.log(`Kaprodi not found for program studi: ${pendaftaran.programStudi}`);
      return;
    }

    const subject = `Approval Pendaftaran ${pendaftaran.jenisKegiatan} - ${pendaftaran.namaMahasiswa}`;

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4285F4;">Permintaan Approval Pendaftaran</h2>
        <p>Yth. ${kaprodi.nama},</p>
        <p>Pendaftaran berikut memerlukan approval dari Anda:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">ID Pendaftaran</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.id}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Nama Mahasiswa</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.namaMahasiswa}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">NIM</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.nim}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Program Studi</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.programStudi}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Jenis Kegiatan</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.jenisKegiatan}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Judul</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(pendaftaran.judul)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Status</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.status}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Reviewed By</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${pendaftaran.reviewedBy}</td>
          </tr>
        </table>

        <p>Silakan login ke sistem untuk melakukan approve/reject pendaftaran ini.</p>

        <p>Terima kasih,<br>Sistem Akademik</p>
      </div>
    `;

    return sendEmail(kaprodi.email, subject, htmlBody);
  },

  /**
   * Send welcome email untuk user baru
   */
  sendWelcomeEmail: function(user, tempPassword = null) {
    const subject = 'Selamat Datang di Sistem Akademik';

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4285F4;">Selamat Datang di Sistem Akademik</h2>
        <p>Yth. ${user.nama},</p>
        <p>Akun Anda telah dibuat di Sistem Manajemen Kegiatan Akademik dengan detail sebagai berikut:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${user.email}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Nama</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${user.nama}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Role</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${user.role}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Program Studi</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${user.programStudi}</td>
          </tr>
        </table>

        <p>Silakan akses spreadsheet sistem untuk mulai menggunakan aplikasi.</p>

        <p>Terima kasih,<br>Sistem Akademik</p>
      </div>
    `;

    return sendEmail(user.email, subject, htmlBody);
  }
};
