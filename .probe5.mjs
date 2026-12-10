import { analyze } from './assets/proclaim.js';
import { SAMPLE_BAD_KO } from './data/samples.js';
const r = analyze(SAMPLE_BAD_KO);
console.log(JSON.stringify(r.rowScore, null, 1));
console.log(r.findings.filter(f=>f.rows.includes(4)).map(f=>f.code));
