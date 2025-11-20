/**
 * Notification Service
 * Service untuk mengelola notifikasi (email, dll)
 */

const NotificationService = {
  /**
   * Notify pendaftaran submitted
   */
  notifyPendaftaranSubmitted: function(pendaftaran) {
    try {
      // Send email to mahasiswa
      EmailService.sendPendaftaranSubmitted(pendaftaran);

      // Send notification to dosen pembimbing
      EmailService.sendReviewNotificationToDosen(pendaftaran);

      Logger.log(`Notifications sent for pendaftaran: ${pendaftaran.id}`);
      return true;
    } catch (error) {
      Logger.log(`Error sending notifications: ${error.message}`);
      return false;
    }
  },

  /**
   * Notify status changed
   */
  notifyStatusChanged: function(pendaftaran, oldStatus, newStatus, catatan = '') {
    try {
      // Send email to mahasiswa
      EmailService.sendStatusUpdate(pendaftaran, oldStatus, newStatus, catatan);

      // If status is Review Dosen, notify Kaprodi
      if (newStatus === CONFIG.STATUS.REVIEW_DOSEN) {
        EmailService.sendApprovalNotificationToKaprodi(pendaftaran);
      }

      // If rejected, also notify dosen pembimbing
      if (newStatus === CONFIG.STATUS.REJECTED_KAPRODI) {
        const dosenEmails = [pendaftaran.pembimbing1, pendaftaran.pembimbing2].filter(email => email);
        dosenEmails.forEach(dosenEmail => {
          const subject = `Pendaftaran Ditolak - ${pendaftaran.namaMahasiswa}`;
          const htmlBody = `
            <div style="font-family: Arial, sans-serif;">
              <p>Pendaftaran ${pendaftaran.jenisKegiatan} dari ${pendaftaran.namaMahasiswa} (${pendaftaran.nim}) telah ditolak oleh Kaprodi.</p>
              <p>Catatan: ${escapeHtml(catatan)}</p>
            </div>
          `;
          sendEmail(dosenEmail, subject, htmlBody);
        });
      }

      Logger.log(`Status change notifications sent for pendaftaran: ${pendaftaran.id}`);
      return true;
    } catch (error) {
      Logger.log(`Error sending status change notifications: ${error.message}`);
      return false;
    }
  },

  /**
   * Notify user created
   */
  notifyUserCreated: function(user) {
    try {
      EmailService.sendWelcomeEmail(user);
      Logger.log(`Welcome email sent to: ${user.email}`);
      return true;
    } catch (error) {
      Logger.log(`Error sending welcome email: ${error.message}`);
      return false;
    }
  },

  /**
   * Notify bulk (for batch operations)
   */
  notifyBulk: function(notifications) {
    const results = [];

    notifications.forEach(notification => {
      try {
        switch (notification.type) {
          case 'pendaftaran_submitted':
            this.notifyPendaftaranSubmitted(notification.data);
            break;
          case 'status_changed':
            this.notifyStatusChanged(
              notification.data.pendaftaran,
              notification.data.oldStatus,
              notification.data.newStatus,
              notification.data.catatan
            );
            break;
          case 'user_created':
            this.notifyUserCreated(notification.data);
            break;
          default:
            Logger.log(`Unknown notification type: ${notification.type}`);
        }
        results.push({ success: true, notification: notification });
      } catch (error) {
        Logger.log(`Error in bulk notification: ${error.message}`);
        results.push({ success: false, notification: notification, error: error.message });
      }

      // Rate limiting
      Utilities.sleep(500);
    });

    return results;
  },

  /**
   * Send reminder notifications (dapat dijadwalkan dengan trigger)
   */
  sendReminders: function() {
    Logger.log('Sending reminder notifications...');

    // Get all pending reviews (Submitted status)
    const pendingReviews = Pendaftaran.getByStatus(CONFIG.STATUS.SUBMITTED);

    // Filter yang sudah lebih dari 3 hari belum direview
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const overdueReviews = pendingReviews.filter(p => {
      return new Date(p.timestamp) < threeDaysAgo;
    });

    // Send reminders
    overdueReviews.forEach(pendaftaran => {
      const dosenEmails = [pendaftaran.pembimbing1, pendaftaran.pembimbing2].filter(email => email);

      dosenEmails.forEach(dosenEmail => {
        const subject = `Reminder: Review Pendaftaran - ${pendaftaran.namaMahasiswa}`;
        const htmlBody = `
          <div style="font-family: Arial, sans-serif;">
            <h3>Reminder: Pendaftaran Menunggu Review</h3>
            <p>Pendaftaran berikut masih menunggu review Anda:</p>
            <ul>
              <li>ID: ${pendaftaran.id}</li>
              <li>Mahasiswa: ${pendaftaran.namaMahasiswa} (${pendaftaran.nim})</li>
              <li>Jenis: ${pendaftaran.jenisKegiatan}</li>
              <li>Judul: ${escapeHtml(pendaftaran.judul)}</li>
              <li>Tanggal Submit: ${formatDate(pendaftaran.timestamp)}</li>
            </ul>
            <p>Mohon segera melakukan review.</p>
          </div>
        `;
        sendEmail(dosenEmail, subject, htmlBody);
      });
    });

    Logger.log(`Sent ${overdueReviews.length} reminder notifications`);
    return overdueReviews.length;
  },

  /**
   * Send daily digest (dapat dijadwalkan dengan trigger)
   */
  sendDailyDigest: function() {
    Logger.log('Sending daily digest...');

    // Get all Kaprodi
    const kaprodiList = User.getByRole(CONFIG.ROLES.KAPRODI);

    kaprodiList.forEach(kaprodi => {
      // Get statistics for their program studi
      const stats = Pendaftaran.getStatistics(kaprodi.programStudi);

      const subject = `Daily Digest - ${kaprodi.programStudi}`;
      const htmlBody = `
        <div style="font-family: Arial, sans-serif;">
          <h2>Daily Digest - ${kaprodi.programStudi}</h2>
          <p>Yth. ${kaprodi.nama},</p>

          <h3>Statistik Pendaftaran</h3>
          <table style="border-collapse: collapse; width: 100%;">
            <tr>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Status</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Jumlah</th>
            </tr>
            ${Object.entries(stats.byStatus).map(([status, count]) => `
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px;">${status}</td>
              <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${count}</td>
            </tr>
            `).join('')}
            <tr style="font-weight: bold;">
              <td style="border: 1px solid #ddd; padding: 8px;">Total</td>
              <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${stats.total}</td>
            </tr>
          </table>

          <h3>Breakdown by Jenis Kegiatan</h3>
          <table style="border-collapse: collapse; width: 100%;">
            <tr>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Jenis Kegiatan</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Jumlah</th>
            </tr>
            ${Object.entries(stats.byJenisKegiatan).map(([jenis, count]) => `
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px;">${jenis}</td>
              <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">${count}</td>
            </tr>
            `).join('')}
          </table>

          <p>Terima kasih,<br>Sistem Akademik</p>
        </div>
      `;

      sendEmail(kaprodi.email, subject, htmlBody);
    });

    Logger.log(`Sent ${kaprodiList.length} daily digest emails`);
    return kaprodiList.length;
  }
};
