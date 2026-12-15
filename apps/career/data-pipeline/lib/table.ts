// Read spreadsheet rows as objects keyed by normalized header names.
// The header row is found by looking for required columns, so title rows
// above the table (as in the Census and BLS files) are skipped.
import ExcelJS from 'exceljs';
import fs from 'node:fs';

export type Row = Record<string, string>;

/** "FIPS State Code" -> "fips_state_code", "H_PCT10" -> "h_pct10". */
export const norm = (h: unknown) =>
  String(h ?? '')
    .replace(/\(.*?\)/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

const cellText = (v: unknown): string => {
  if (v == null) return '';
  if (typeof v === 'object') {
    const o = v as { text?: string; result?: unknown; richText?: { text: string }[] };
    if (o.richText) return o.richText.map((t) => t.text).join('');
    if (o.text != null) return String(o.text);
    if (o.result != null) return String(o.result);
  }
  return String(v).trim();
};

export class LayoutError extends Error {}

/** Stream rows from an .xlsx sheet: the first sheet, or the first whose name matches `sheet`. */
export async function* xlsxRows(
  file: string,
  required: string[] | ((header: string[]) => boolean),
  sheet?: RegExp,
): AsyncGenerator<Row> {
  const isHeader = typeof required === 'function' ? required : (h: string[]) => required.every((r) => h.includes(r));
  const wanted = typeof required === 'function' ? 'the expected columns' : `columns ${required.join(', ')}`;
  const reader = new ExcelJS.stream.xlsx.WorkbookReader(fs.createReadStream(file), {
    worksheets: 'emit', sharedStrings: 'cache', styles: 'ignore', hyperlinks: 'ignore',
  });
  const names: string[] = [];
  for await (const ws of reader) {
    const name = (ws as unknown as { name?: string }).name ?? `sheet${names.length + 1}`;
    names.push(name);
    if (sheet && !sheet.test(name)) continue;
    let header: string[] | null = null;
    const seen: string[][] = [];
    for await (const row of ws) {
      const vals = (row.values as unknown[]).slice(1).map(cellText);
      if (!header) {
        const h = vals.map(norm);
        if (isHeader(h)) {
          // Repeated names get a number: EPI has "Total" twice (monthly, then yearly) -> total, total_2.
          const count = new Map<string, number>();
          header = h.map((k) => {
            if (!k) return k;
            const n = (count.get(k) ?? 0) + 1;
            count.set(k, n);
            return n === 1 ? k : `${k}_${n}`;
          });
        }
        else if (seen.length < 15) seen.push(h.filter(Boolean));
        else break;
        continue;
      }
      const o: Row = {};
      header.forEach((k, i) => k && (o[k] = vals[i] ?? ''));
      yield o;
    }
    if (!header) {
      throw new LayoutError(
        `${file}, sheet "${name}": no header row with ${wanted}. ` +
          `The first rows had: ${JSON.stringify(seen.slice(0, 4))}`,
      );
    }
    return;
  }
  throw new LayoutError(`${file}: no sheet matching ${sheet} (sheets: ${names.join(', ')})`);
}

/**
 * Read a delimited text file with a header line. Census files quote fields
 * and can break a header across lines; O*NET tab files never quote, and
 * their text can hold a lone '"', so quote handling is off for tabs.
 */
export function delimitedRows(file: string, sep = '|'): Row[] {
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const quoted = sep !== '\t';
  const lines: string[] = [];
  let buf = '';
  for (const line of text.split(/\r?\n/)) {
    if (!quoted) { if (line.trim()) lines.push(line); continue; }
    buf = buf ? `${buf} ${line}` : line;
    if ((buf.match(/"/g) ?? []).length % 2 === 0) { if (buf.trim()) lines.push(buf); buf = ''; }
  }
  const unq = (v: string) => (quoted ? v.replace(/^"|"$/g, '') : v);
  const header = lines[0].split(sep).map((h) => norm(unq(h)));
  return lines.slice(1).map((l) => {
    const vals = l.split(sep).map((v) => unq(v).trim());
    const o: Row = {};
    header.forEach((k, i) => (o[k] = vals[i] ?? ''));
    return o;
  });
}
