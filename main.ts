import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const name = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + name, 'utf8')); // array of row objects
const colIndex = new Map();
const flatRows = [];

function cell(v) {
  if (v === null) return '';
  const t = typeof v;
  if (t === 'string') return v;
  if (t === 'number' || t === 'boolean') return String(v);
  return JSON.stringify(v); // array
}

for (const row of rows) {
  const flat = [];
  const stack = [[row, '']];
  while (stack.length) {
    const [obj, prefix] = stack.pop();
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      const path = prefix ? prefix + '.' + key : key;
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        if (Object.keys(v).length) stack.push([v, path]);
      } else {
        let idx = colIndex.get(path);
        if (idx === undefined) { idx = colIndex.size; colIndex.set(path, idx); }
        flat.push([idx, cell(v)]);
      }
    }
  }
  flatRows.push(flat);
}

const cols = [...colIndex.keys()].sort();
const order = cols.map(c => colIndex.get(c));
const posOf = new Array(colIndex.size);
order.forEach((old, i) => { posOf[old] = i; });

function esc(s) {
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

const lines = [cols.map(esc).join(',')];
for (const flat of flatRows) {
  const cells = new Array(cols.length).fill('');
  for (const [idx, v] of flat) cells[posOf[idx]] = esc(v);
  lines.push(cells.join(','));
}
mkdirSync('/output', { recursive: true });
writeFileSync('/output/' + name.replace(/\.[^.]*$/, '') + '.out', lines.join('\n') + '\n');
