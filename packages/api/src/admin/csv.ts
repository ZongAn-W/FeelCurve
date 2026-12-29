export const UTF8_BOM = "\uFEFF";

export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  // Prevent spreadsheet formula execution when opened in Excel or Sheets.
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  if (/[",\r\n]/.test(text)) text = '"' + text.replace(/"/g, '""') + '"';
  return text;
}

export function csvLine(cells: unknown[]): string {
  return cells.map(csvCell).join(",") + "\r\n";
}

export function csvDocument(headers: string[], rows: unknown[][]): string {
  return UTF8_BOM + csvLine(headers) + rows.map((row) => csvLine(row)).join("");
}

export function csvResponseHeaders(filename: string): Record<string, string> {
  return {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="' + filename + '"',
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
}
