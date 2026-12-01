export const ImportExportService = {
  validateRow(row, requiredFields = []) {
    const missing = requiredFields.filter(f => !row[f] || String(row[f]).trim() === '');
    return {
      isValid: missing.length === 0,
      missing
    };
  },

  sanitizeHeaders(headers = []) {
    return headers.map(h => String(h).trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'));
  }
};

export default ImportExportService;

