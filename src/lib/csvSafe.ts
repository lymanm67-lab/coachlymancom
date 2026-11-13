/**
 * Spreadsheet-safe CSV helpers. Any cell that starts with =, +, -, @, tab or
 * carriage return gets a leading apostrophe so Excel, Sheets and Numbers show
 * it as text instead of running it as a formula.
 */
const FORMULA_START = /^[=+\-@\t\r]/;

export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return '""';
  let s = Array.isArray(value)
    ? value.join("; ")
    : typeof value === "object"
      ? JSON.stringify(value)
      : String(value);
  if (FORMULA_START.test(s.trimStart()) || FORMULA_START.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function csvRow(values: readonly unknown[]): string {
  return values.map(csvCell).join(",");
}

export function csvText(header: readonly unknown[], rows: readonly (readonly unknown[])[]): string {
  return [csvRow(header), ...rows.map(csvRow)].join("\n");
}
