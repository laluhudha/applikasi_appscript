/**
 * Utility Functions
 * Fungsi-fungsi helper untuk berbagai keperluan
 */

/**
 * Generate ID unik
 */
function generateUniqueId(prefix = '') {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}${timestamp}${random}`;
}

/**
 * Generate ID increment untuk entity
 */
function generateIncrementId(entityType) {
  const propertyKey = `LAST_${entityType}_ID`;
  const lastId = parseInt(getProperty(propertyKey, '0'));
  const newId = lastId + 1;
  setProperty(propertyKey, newId.toString());
  return newId;
}

/**
 * Format tanggal ke string
 */
function formatDate(date, format = 'dd/MM/yyyy HH:mm:ss') {
  if (!date) return '';
  if (typeof date === 'string') {
    date = new Date(date);
  }
  return Utilities.formatDate(date, Session.getScriptTimeZone(), format);
}

/**
 * Parse tanggal dari string
 */
function parseDate(dateString) {
  if (!dateString) return null;
  return new Date(dateString);
}

/**
 * Mendapatkan user yang sedang login
 */
function getCurrentUser() {
  return Session.getActiveUser().getEmail();
}

/**
 * Mendapatkan user yang efektif (untuk testing bisa di-override)
 */
function getEffectiveUser() {
  return Session.getEffectiveUser().getEmail();
}

/**
 * Sanitize string untuk mencegah injection
 */
function sanitizeString(str) {
  if (!str) return '';
  return str.toString()
    .replace(/[<>]/g, '')
    .trim();
}

/**
 * Escape HTML untuk mencegah XSS
 */
function escapeHtml(text) {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.toString().replace(/[&<>"']/g, m => map[m]);
}

/**
 * Convert array of objects to 2D array untuk spreadsheet
 */
function objectsToArray(objects, headers) {
  return objects.map(obj => {
    return headers.map(header => {
      const value = obj[header];
      if (value instanceof Date) {
        return formatDate(value);
      }
      return value !== undefined ? value : '';
    });
  });
}

/**
 * Convert 2D array dari spreadsheet to array of objects
 */
function arrayToObjects(data, headers) {
  if (!data || data.length === 0) return [];

  return data.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
}

/**
 * Mendapatkan semua data dari sheet sebagai array of objects
 */
function getSheetData(sheetName) {
  const sheet = getOrCreateSheet(sheetName);
  const data = sheet.getDataRange().getValues();

  if (data.length <= 1) return []; // Hanya header atau kosong

  const headers = data[0];
  const rows = data.slice(1);

  return arrayToObjects(rows, headers);
}

/**
 * Mencari row berdasarkan kriteria
 */
function findRow(sheetName, searchColumn, searchValue) {
  const sheet = getOrCreateSheet(sheetName);
  const data = sheet.getDataRange().getValues();

  if (data.length <= 1) return null;

  const headers = data[0];
  const columnIndex = headers.indexOf(searchColumn);

  if (columnIndex === -1) return null;

  for (let i = 1; i < data.length; i++) {
    if (data[i][columnIndex] === searchValue) {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = data[i][index];
      });
      obj._rowIndex = i + 1; // 1-based row number
      return obj;
    }
  }

  return null;
}

/**
 * Update row berdasarkan kriteria
 */
function updateRow(sheetName, searchColumn, searchValue, updateData) {
  const sheet = getOrCreateSheet(sheetName);
  const data = sheet.getDataRange().getValues();

  if (data.length <= 1) return false;

  const headers = data[0];
  const columnIndex = headers.indexOf(searchColumn);

  if (columnIndex === -1) return false;

  for (let i = 1; i < data.length; i++) {
    if (data[i][columnIndex] === searchValue) {
      // Update kolom yang ada di updateData
      Object.keys(updateData).forEach(key => {
        const updateColumnIndex = headers.indexOf(key);
        if (updateColumnIndex !== -1) {
          let value = updateData[key];
          if (value instanceof Date) {
            value = formatDate(value);
          }
          sheet.getRange(i + 1, updateColumnIndex + 1).setValue(value);
        }
      });
      return true;
    }
  }

  return false;
}

/**
 * Tambah row baru ke sheet
 */
function appendRow(sheetName, rowData, headers) {
  const sheet = getOrCreateSheet(sheetName);

  // Jika sheet kosong, tambahkan header dulu
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }

  const dataHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const rowArray = dataHeaders.map(header => {
    const value = rowData[header];
    if (value instanceof Date) {
      return formatDate(value);
    }
    return value !== undefined ? value : '';
  });

  sheet.appendRow(rowArray);
  return true;
}

/**
 * Send email dengan template
 */
function sendEmail(to, subject, htmlBody) {
  if (!CONFIG.NOTIFICATION.SEND_EMAIL) {
    Logger.log(`Email not sent (disabled): ${to} - ${subject}`);
    return false;
  }

  try {
    MailApp.sendEmail({
      to: to,
      subject: `${CONFIG.EMAIL_TEMPLATES.SUBJECT_PREFIX} ${subject}`,
      htmlBody: htmlBody + CONFIG.EMAIL_TEMPLATES.FOOTER
    });
    Logger.log(`Email sent to: ${to} - ${subject}`);
    return true;
  } catch (error) {
    Logger.log(`Error sending email: ${error.message}`);
    return false;
  }
}

/**
 * Batch send emails
 */
function sendBatchEmails(emails) {
  const batchSize = CONFIG.NOTIFICATION.BATCH_SIZE;

  for (let i = 0; i < emails.length; i += batchSize) {
    const batch = emails.slice(i, i + batchSize);

    batch.forEach(email => {
      sendEmail(email.to, email.subject, email.htmlBody);
    });

    // Tunggu sebentar untuk menghindari quota limit
    if (i + batchSize < emails.length) {
      Utilities.sleep(1000);
    }
  }
}

/**
 * Log activity
 */
function logActivity(pendaftaranId, action, fromStatus, toStatus, notes = '') {
  const logData = {
    'ID': generateIncrementId('LOG'),
    'Timestamp': formatDate(new Date()),
    'Pendaftaran ID': pendaftaranId,
    'User Email': getCurrentUser(),
    'Action': action,
    'From Status': fromStatus,
    'To Status': toStatus,
    'Notes': sanitizeString(notes),
    'IP Address': ''
  };

  appendRow(CONFIG.SHEETS.LOG, logData, CONFIG.LOG_HEADERS);
  Logger.log(`Activity logged: ${action} - ${pendaftaranId}`);
}

/**
 * Get user IP address (limited in Apps Script)
 */
function getUserIpAddress() {
  // Apps Script tidak bisa mendapatkan IP address secara langsung
  // Bisa menggunakan external API jika diperlukan
  return 'N/A';
}

/**
 * Truncate string
 */
function truncateString(str, maxLength) {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
}

/**
 * Deep clone object
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if empty
 */
function isEmpty(value) {
  return value === null || value === undefined || value === '';
}

/**
 * Convert status to color
 */
function getStatusColor(status) {
  const colors = {
    'Draft': '#9E9E9E',
    'Submitted': '#2196F3',
    'Review Dosen': '#FF9800',
    'Approved Kaprodi': '#4CAF50',
    'Rejected Kaprodi': '#F44336',
    'Rejected Dosen': '#F44336',
    'Completed': '#009688'
  };
  return colors[status] || '#000000';
}

/**
 * Sort array of objects by property
 */
function sortByProperty(arr, property, ascending = true) {
  return arr.sort((a, b) => {
    if (a[property] < b[property]) return ascending ? -1 : 1;
    if (a[property] > b[property]) return ascending ? 1 : -1;
    return 0;
  });
}

/**
 * Filter array of objects by property
 */
function filterByProperty(arr, property, value) {
  return arr.filter(item => item[property] === value);
}

/**
 * Group array of objects by property
 */
function groupByProperty(arr, property) {
  return arr.reduce((groups, item) => {
    const key = item[property];
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {});
}
