import { parseTable } from './assets/proclaim.js';
import { SAMPLE_BAD_EN } from './data/samples.js';
const t = parseTable(SAMPLE_BAD_EN);
console.log(JSON.stringify(t.map));
for (const r of t.rows) console.log(r.i, '|', r.urlRaw, '|', r.formatRaw, '|', r.asofRaw, '|', r.restrictRaw, '|', r.reviewRaw, '|', r.keywordRaw, '|', r.summaryRaw);
