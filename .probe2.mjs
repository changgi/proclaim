import { parseTable, classifyRow } from './assets/proclaim.js';
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO } from './data/samples.js';
const t = parseTable(SAMPLE_BAD_KO);
console.log('map', JSON.stringify(t.map));
for (const r of t.rows) {
  const c = classifyRow(r);
  console.log(r.i, JSON.stringify({cycle:r.cycleRaw, upd:r.updatedRaw, prev:r.prevRaw, next:r.nextRaw, asof:r.asofRaw, url:r.urlRaw, fmt:r.formatRaw, res:r.restrictRaw}));
  console.log('   ->', c.cycle.kind, 'stale', c.stale.state, c.stale.gap, 'nextPast', c.nextPast, 'prevMissing', c.prevMissing);
}
