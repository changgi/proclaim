import { parseTable, classifyRow } from './assets/proclaim.js';
import { SAMPLE_BAD_KO } from './data/samples.js';
const t = parseTable(SAMPLE_BAD_KO);
const r = t.rows[3];
const c = classifyRow(r);
for (const [k,v] of Object.entries(c)) {
  if (typeof v === 'boolean' && v !== (k.startsWith('has') ? true : false)) console.log(k, v);
}
console.log('cycle', c.cycle, 'stale', c.stale, 'contact', c.contact, 'format', c.format, 'restrict', c.restrict);
