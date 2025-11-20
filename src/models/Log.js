/**
 * Log Model
 * Model untuk mengelola log aktivitas sistem
 */

class Log {
  constructor(data = {}) {
    this.id = data.id || null;
    this.timestamp = data.timestamp || new Date();
    this.pendaftaranId = data.pendaftaranId || '';
    this.userEmail = data.userEmail || '';
    this.action = data.action || '';
    this.fromStatus = data.fromStatus || '';
    this.toStatus = data.toStatus || '';
    this.notes = data.notes || '';
    this.ipAddress = data.ipAddress || '';
  }

  /**
   * Convert to spreadsheet row
   */
  toRow() {
    return {
      'ID': this.id,
      'Timestamp': formatDate(this.timestamp),
      'Pendaftaran ID': this.pendaftaranId,
      'User Email': this.userEmail,
      'Action': this.action,
      'From Status': this.fromStatus,
      'To Status': this.toStatus,
      'Notes': this.notes,
      'IP Address': this.ipAddress
    };
  }

  /**
   * Save log to spreadsheet
   */
  save() {
    // Jika belum ada ID, buat baru
    if (!this.id) {
      this.id = generateIncrementId('LOG');
      this.timestamp = new Date();
    }

    appendRow(CONFIG.SHEETS.LOG, this.toRow(), CONFIG.LOG_HEADERS);

    return this;
  }

  /**
   * Create new log entry
   */
  static create(pendaftaranId, action, fromStatus, toStatus, notes = '') {
    const log = new Log({
      pendaftaranId: pendaftaranId,
      userEmail: getCurrentUser(),
      action: action,
      fromStatus: fromStatus,
      toStatus: toStatus,
      notes: sanitizeString(notes),
      ipAddress: getUserIpAddress()
    });

    return log.save();
  }

  /**
   * Get all logs
   */
  static getAll() {
    const data = getSheetData(CONFIG.SHEETS.LOG);
    return data.map(row => new Log({
      id: row['ID'],
      timestamp: parseDate(row['Timestamp']),
      pendaftaranId: row['Pendaftaran ID'],
      userEmail: row['User Email'],
      action: row['Action'],
      fromStatus: row['From Status'],
      toStatus: row['To Status'],
      notes: row['Notes'],
      ipAddress: row['IP Address']
    }));
  }

  /**
   * Get logs by pendaftaran ID
   */
  static getByPendaftaranId(pendaftaranId) {
    const allLogs = Log.getAll();
    return allLogs.filter(log => log.pendaftaranId === pendaftaranId);
  }

  /**
   * Get logs by user email
   */
  static getByUserEmail(userEmail) {
    const allLogs = Log.getAll();
    return allLogs.filter(log => log.userEmail === userEmail);
  }

  /**
   * Get recent logs (limit)
   */
  static getRecent(limit = 100) {
    const allLogs = Log.getAll();
    return allLogs.slice(-limit).reverse(); // Get last N logs, newest first
  }
}
