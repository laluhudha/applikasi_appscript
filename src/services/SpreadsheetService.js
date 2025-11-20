/**
 * Spreadsheet Service
 * Service untuk mengelola operasi spreadsheet
 */

const SpreadsheetService = {
  /**
   * Initialize all sheets
   */
  initializeSheets: function() {
    Logger.log('Initializing sheets...');

    // Create all required sheets
    const sheetsConfig = [
      { name: CONFIG.SHEETS.USERS, headers: CONFIG.USERS_HEADERS },
      { name: CONFIG.SHEETS.KEGIATAN, headers: CONFIG.KEGIATAN_HEADERS },
      { name: CONFIG.SHEETS.PENDAFTARAN, headers: CONFIG.PENDAFTARAN_HEADERS },
      { name: CONFIG.SHEETS.LOG, headers: CONFIG.LOG_HEADERS }
    ];

    sheetsConfig.forEach(config => {
      this.createSheetWithHeaders(config.name, config.headers);
    });

    Logger.log('All sheets initialized successfully');
  },

  /**
   * Create sheet with headers
   */
  createSheetWithHeaders: function(sheetName, headers) {
    const sheet = getOrCreateSheet(sheetName);

    // Cek apakah sudah ada data
    if (sheet.getLastRow() === 0) {
      // Set headers
      sheet.appendRow(headers);

      // Format headers
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#4285F4');
      headerRange.setFontColor('#FFFFFF');

      // Auto-resize columns
      for (let i = 1; i <= headers.length; i++) {
        sheet.autoResizeColumn(i);
      }

      // Freeze header row
      sheet.setFrozenRows(1);

      Logger.log(`Sheet ${sheetName} created with headers`);
    } else {
      Logger.log(`Sheet ${sheetName} already exists`);
    }

    return sheet;
  },

  /**
   * Protect sheet (limit edit access)
   */
  protectSheet: function(sheetName, allowedEditors = []) {
    const sheet = getOrCreateSheet(sheetName);
    const protection = sheet.protect();

    protection.setDescription(`Protected sheet: ${sheetName}`);

    if (allowedEditors.length > 0) {
      protection.removeEditors(protection.getEditors());
      protection.addEditors(allowedEditors);
    }

    Logger.log(`Sheet ${sheetName} protected`);
  },

  /**
   * Clear all data (keep headers)
   */
  clearSheetData: function(sheetName) {
    const sheet = getOrCreateSheet(sheetName);

    if (sheet.getLastRow() > 1) {
      sheet.deleteRows(2, sheet.getLastRow() - 1);
      Logger.log(`Sheet ${sheetName} data cleared`);
    }
  },

  /**
   * Export sheet to CSV
   */
  exportToCSV: function(sheetName) {
    const sheet = getOrCreateSheet(sheetName);
    const data = sheet.getDataRange().getValues();

    const csv = data.map(row => {
      return row.map(cell => {
        // Escape quotes and wrap in quotes if contains comma
        const cellStr = cell.toString();
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
          return `"${cellStr.replace(/"/g, '""')}"`;
        }
        return cellStr;
      }).join(',');
    }).join('\n');

    return csv;
  },

  /**
   * Get sheet statistics
   */
  getSheetStats: function(sheetName) {
    const sheet = getOrCreateSheet(sheetName);

    return {
      name: sheetName,
      rows: sheet.getLastRow(),
      columns: sheet.getLastColumn(),
      dataRows: sheet.getLastRow() - 1 // Exclude header
    };
  },

  /**
   * Backup all data
   */
  backupData: function() {
    const ss = getSpreadsheet();
    const backupName = `Backup_${formatDate(new Date(), 'yyyyMMdd_HHmmss')}`;

    // Create a copy
    const backupFile = ss.copy(backupName);

    Logger.log(`Backup created: ${backupName}`);
    return backupFile.getUrl();
  },

  /**
   * Apply conditional formatting to status column
   */
  applyStatusFormatting: function(sheetName, statusColumnIndex) {
    const sheet = getOrCreateSheet(sheetName);
    const lastRow = sheet.getLastRow();

    if (lastRow <= 1) return;

    const range = sheet.getRange(2, statusColumnIndex, lastRow - 1, 1);

    // Clear existing rules
    const rules = sheet.getConditionalFormatRules();
    const filteredRules = rules.filter(rule => {
      const ruleRange = rule.getRanges()[0];
      return ruleRange.getColumn() !== statusColumnIndex;
    });

    // Add new rules for each status
    Object.entries(CONFIG.STATUS).forEach(([key, status]) => {
      const color = getStatusColor(status);
      const rule = SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo(status)
        .setBackground(color)
        .setFontColor('#FFFFFF')
        .setRanges([range])
        .build();

      filteredRules.push(rule);
    });

    sheet.setConditionalFormatRules(filteredRules);
    Logger.log(`Conditional formatting applied to ${sheetName}`);
  },

  /**
   * Sort sheet by column
   */
  sortSheet: function(sheetName, columnIndex, ascending = false) {
    const sheet = getOrCreateSheet(sheetName);
    const lastRow = sheet.getLastRow();

    if (lastRow <= 1) return;

    const range = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn());
    range.sort({ column: columnIndex, ascending: ascending });

    Logger.log(`Sheet ${sheetName} sorted by column ${columnIndex}`);
  },

  /**
   * Add data validation to column
   */
  addDropdownValidation: function(sheetName, columnIndex, values) {
    const sheet = getOrCreateSheet(sheetName);
    const lastRow = sheet.getLastRow();

    if (lastRow <= 1) return;

    const range = sheet.getRange(2, columnIndex, 1000, 1); // Apply to 1000 rows
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(values, true)
      .setAllowInvalid(false)
      .build();

    range.setDataValidation(rule);
    Logger.log(`Dropdown validation added to ${sheetName} column ${columnIndex}`);
  }
};
