/**
 * Builds a CSV string. Values are quoted, and values starting with = + - @ are prefixed
 * with ' so spreadsheet apps don't run them as formulas (CSV injection).
 */
export function toCsv(headers, rows) {
  const escape = (value) => {
    let text = Array.isArray(value) ? value.join('; ') : value == null ? '' : String(value);
    const isPlainNumber = /^[+-]?[\d\s().-]+$/.test(text); // e.g. "+91 98765 43210" is safe
    if (/^[=+\-@\t\r]/.test(text) && !isPlainNumber) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const lines = [headers, ...rows].map((row) => row.map(escape).join(','));
  return lines.join('\r\n');
}
