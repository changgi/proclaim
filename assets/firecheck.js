/*!
 * firecheck.js — 서고·보존시설 소방설비 점검 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「소방시설 설치 및 관리에 관한 법률」 제22조와 시행규칙 별표 3은 특정소방대상물의
 *    소유자·관리자·점유자가 소방시설을 스스로 점검하거나 관리업자·기술자격자에게 점검하게
 *    하도록 하고, 작동점검(연 1회)과 종합점검(연 1회)을 구분한다. 같은 별표 3은
 *    「공공기관의 소방안전관리에 관한 규정」에 따른 공공기관에 대하여 외관점검을 월 1회 이상
 *    실시하고 그 결과를 2년간 보관하도록 한다.
 *  · 기록물 수장고는 종이·필름·전자매체가 함께 있는 곳으로, 물이 닿으면 종이가 붓고 불이
 *    나면 연기와 열이 매체를 함께 태운다. 그래서 점검 대장에는 설비 이름만이 아니라
 *    시험 결과와 압력·배터리·약제량, 감지와 경보, 피난통로, 점검자 자격, 지적과 조치가
 *    함께 남아야 한다. 이 도구는 그 여덟 자리를 대장의 열로 옮겼다.
 *  · 이 도구는 대장에 적힌 글자와 수치만 센다. 설비를 실제로 작동시키지 않으며, 기관이
 *    정한 세부 기준이 있으면 그 값이 우선이다. 낮은 점수는 "이 서고를 불에서 지킬 수
 *    있는지 다시 보라"는 뜻이지, 담당자의 평가가 아니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "register", ko: "설비·식별", en: "Device & identity", max: 12 },
  { key: "cadence", ko: "점검 구분·시기", en: "Cycle & timing", max: 16 },
  { key: "function", ko: "작동·성능", en: "Function & pressure", max: 16 },
  { key: "detect", ko: "감지·경보", en: "Detection & alarm", max: 12 },
  { key: "suppress", ko: "소화·진압", en: "Suppression", max: 12 },
  { key: "egress", ko: "피난·비상", en: "Egress & emergency", max: 12 },
  { key: "inspector", ko: "점검자·자격", en: "Inspector & licence", max: 10 },
  { key: "record", ko: "기록·조치", en: "Records & follow-up", max: 10 },
];

const COLS = {
  no: ["점검번호", "번호", "관리번호", "대장번호", "inspection no", "check no", "no", "id"],
  name: ["설비명", "대상", "설비", "명칭", "equipment", "device", "name"],
  type: ["설비종류", "종류", "구분", "설비구분", "type", "equipment type"],
  loc: ["설치위치", "위치", "장소", "설치장소", "location", "where"],
  date: ["점검일", "실시일", "점검날짜", "inspection date", "inspected", "date", "checked"],
  kind: ["점검구분", "점검종류", "점검주기", "구분점검", "check type", "inspection type", "cycle"],
  next: ["다음점검", "차기점검", "다음점검일", "예정일", "next", "next due", "due"],
  work: ["작동시험", "작동", "시험결과", "작동결과", "function test", "function", "test result"],
  pressure: ["압력", "수압", "압력계", "pressure", "gauge"],
  battery: ["배터리", "축전지", "battery"],
  detector: ["감지기", "감지기수", "감지기개수", "detector", "detectors", "detector count"],
  panel: ["수신기", "수신기연동", "수신기상태", "panel", "receiver"],
  alarm: ["경보시험", "경보", "경보결과", "alarm test", "alarm"],
  ext: ["소화기수량", "소화기", "소화기개수", "extinguishers", "extinguisher count", "extinguisher"],
  valve: ["밸브", "밸브상태", "개폐", "valve", "valve status"],
  agent: ["약제량", "충전량", "약제", "agent", "agent level", "charge"],
  sign: ["유도등", "피난유도", "유도표지", "exit sign", "exit light"],
  light: ["비상조명", "비상등", "emergency light"],
  path: ["피난통로", "피난로", "피난경로", "통로", "egress", "escape route", "exit path"],
  inspector: ["점검자", "점검자명", "inspector", "checked by"],
  firm: ["점검업체", "업체", "관리업", "점검기관", "firm", "company", "contractor"],
  licence: ["자격", "자격번호", "등록번호", "면허", "licence", "license", "qualification"],
  defect: ["지적사항", "지적", "결함", "부적합", "defect", "finding"],
  action: ["조치", "조치내용", "보수", "action", "repair"],
  done: ["완료일", "조치일", "보수일", "completed", "fixed", "date fixed"],
  report: ["보고", "보관", "결과보고", "보관기간", "report", "filed", "retention"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const ABSENT = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable|0)$/i;
const CHECK_ONLY = /^(o|y|yes|ok|유|있음|실시|완료|예|checked|done|✓|√)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.name === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      noRaw: pick("no"),
      nameRaw: pick("name"),
      typeRaw: pick("type"),
      locRaw: pick("loc"),
      dateRaw: pick("date"),
      kindRaw: pick("kind"),
      nextRaw: pick("next"),
      workRaw: pick("work"),
      pressureRaw: pick("pressure"),
      batteryRaw: pick("battery"),
      detectorRaw: pick("detector"),
      panelRaw: pick("panel"),
      alarmRaw: pick("alarm"),
      extRaw: pick("ext"),
      valveRaw: pick("valve"),
      agentRaw: pick("agent"),
      signRaw: pick("sign"),
      lightRaw: pick("light"),
      pathRaw: pick("path"),
      inspectorRaw: pick("inspector"),
      firmRaw: pick("firm"),
      licenceRaw: pick("licence"),
      defectRaw: pick("defect"),
      actionRaw: pick("action"),
      doneRaw: pick("done"),
      reportRaw: pick("report"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function parseNumber(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const v = Number(m[0]);
  return Number.isFinite(v) ? v : null;
}

/* 설비종류 — 소화기·스프링클러·자동화재탐지설비·유도등·비상조명·가스계·옥내소화전·제연·방화셔터. */
const TYPES = [
  { k: "extinguisher", re: /(소화기|분말소화기|extinguisher)/i, ko: "소화기" },
  { k: "sprinkler", re: /(스프링클러|sprinkler)/i, ko: "스프링클러" },
  { k: "detection", re: /(자동화재탐지|감지기|화재탐지|detector|detection|fire alarm)/i, ko: "자동화재탐지설비" },
  { k: "panel", re: /(수신기|panel|receiver)/i, ko: "수신기" },
  { k: "exit", re: /(유도등|유도표지|exit sign|exit light)/i, ko: "유도등" },
  { k: "emergency", re: /(비상조명|비상등|emergency light)/i, ko: "비상조명" },
  { k: "gas", re: /(가스계|가스소화|clean agent|gas system)/i, ko: "가스계소화설비" },
  { k: "hydrant", re: /(옥내소화전|소화전|hydrant)/i, ko: "옥내소화전" },
  { k: "smoke", re: /(제연|배연|smoke control)/i, ko: "제연설비" },
  { k: "door", re: /(방화문|방화셔터|fire door|shutter)/i, ko: "방화문·셔터" },
];
export function parseType(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  for (const t of TYPES) if (t.re.test(s)) return { kind: t.k, text: s, ko: t.ko };
  return { kind: "unknown", text: s };
}

/* 점검구분 — 외관·작동·종합. */
export function parseKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  if (/(외관|육안|visual)/i.test(s)) return { kind: "visual", text: s };
  if (/(종합|comprehensive|full)/i.test(s)) return { kind: "full", text: s };
  if (/(작동|기능|function|operational)/i.test(s)) return { kind: "function", text: s };
  return { kind: "unknown", text: s };
}

/* 시험 결과 — 정상·불량·미실시. */
export function parseResult(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(미실시|미시험|미점검|not tested|not done|not performed)/i.test(s)) return "none";
  if (/(불량|부적합|이상|고장|작동\s*안|막힘|적재|장애|통행\s*불가|fail|fault|bad|poor|blocked)/i.test(s)) return "bad";
  if (/(정상|양호|적합|작동|확보|유지|이상\s*없|good|pass|ok|normal|clear|open)/i.test(s)) return "good";
  return "unknown";
}

/* 압력 — 정상/녹색, 부족/과압, 숫자(MPa). */
export function parsePressure(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  if (/(정상|녹색|적정|normal|ok|green)/i.test(s)) return { kind: "ok", text: s };
  if (/(부족|과압|낮|높|빨강|방출|low|high|over|under|red)/i.test(s)) return { kind: "out", text: s };
  const v = parseNumber(s);
  if (v === null) return { kind: "unknown", text: s };
  if (v >= 0.7 && v <= 1.3) return { kind: "ok", text: s, value: v };
  return { kind: "out", text: s, value: v };
}

/* 배터리 — 정상/양호, 불량. */
export function parseBattery(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(미측정|미확인|not measured|unknown)/i.test(s)) return "none";
  if (/(불량|방전|교체|fail|bad|dead)/i.test(s)) return "bad";
  if (/(정상|양호|충전|good|ok|charged|pass)/i.test(s)) return "good";
  return "unknown";
}

/* 밸브 — 열림/정상, 닫힘/잠김. */
export function parseValve(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(닫|잠김|폐쇄|closed|shut)/i.test(s)) return "closed";
  if (/(열림|개방|정상|open|ok)/i.test(s)) return "open";
  return "unknown";
}

export function parseCount(raw) {
  const s = norm(raw);
  if (!s) return null;
  if (ABSENT.test(low(s))) return 0;
  const m = s.match(/\d+/);
  if (!m) return null;
  return Number(m[0]);
}

export function parseAgent(raw) {
  const n = parseNumber(raw);
  if (n === null) return null;
  return n;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  let m = s.match(/(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return { kind: "date", text: s, y, m: mo, d };
  }
  m = s.match(/(\d{4})[-./년]\s*(\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return { kind: "month", text: s, y, m: mo, d: null };
  }
  return { kind: "unknown", text: s };
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

const RULE_Y = 2026;
const RULE_M = 12;
const RULE_D = 10;

export function monthsSince(d) {
  if (!d || !d.y || !d.m) return null;
  return (RULE_Y - d.y) * 12 + (RULE_M - d.m);
}

export function daysSince(d) {
  if (!d || !d.y || !d.m) return null;
  const a = Date.UTC(RULE_Y, RULE_M - 1, RULE_D);
  const b = Date.UTC(d.y, d.m - 1, d.d || 1);
  return Math.round((a - b) / 86400000);
}

export function beforeRule(d) {
  if (!d || !d.y) return false;
  if (d.y < RULE_Y) return true;
  if (d.y > RULE_Y) return false;
  if (!d.m) return false;
  if (d.m < RULE_M) return true;
  if (d.m > RULE_M) return false;
  if (!d.d) return false;
  return d.d < RULE_D;
}

export function gapState(d) {
  if (d.kind === "none") return { state: "none", date: d };
  if (d.kind === "unknown") return { state: "unknown", date: d };
  if (beforeRule(d)) return { state: "past", date: d };
  return { state: "ok", date: d };
}

/* 점검 시기 — 외관은 31일, 작동·종합은 12개월을 넘으면 지연. */
export function staleState(d, kind) {
  if (!d || d.kind === "none") return { state: "none", date: d, gap: null };
  if (d.kind === "unknown") return { state: "unknown", date: d, gap: null };
  const days = daysSince(d);
  if (days !== null && days < 0) return { state: "future", date: d, gap: days };
  if (kind === "visual") {
    if (days !== null && days > 31) return { state: "stale", date: d, gap: days };
    return { state: "ok", date: d, gap: days };
  }
  const months = monthsSince(d);
  if (months !== null && months > 12) return { state: "stale", date: d, gap: months };
  return { state: "ok", date: d, gap: months };
}

export function parseBoolean(raw) {
  const s = norm(raw);
  if (!s) return "none";
  if (/(미보고|미보관|없|아니|no|none|false|not)/i.test(s)) return "no";
  if (/(보고|보관|제출|있|예|yes|true|ok|filed)/i.test(s)) return "yes";
  return "unknown";
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, ledger = null) {
  const type = parseType(row.typeRaw);
  const kind = parseKind(row.kindRaw);
  const date = parseDate(row.dateRaw);
  const next = parseDate(row.nextRaw);
  const work = parseResult(row.workRaw);
  const pressure = parsePressure(row.pressureRaw);
  const battery = parseBattery(row.batteryRaw);
  const detector = parseCount(row.detectorRaw);
  const panel = parseResult(row.panelRaw);
  const alarm = parseResult(row.alarmRaw);
  const ext = parseCount(row.extRaw);
  const valve = parseValve(row.valveRaw);
  const agent = parseAgent(row.agentRaw);
  const sign = parseResult(row.signRaw);
  const light = parseResult(row.lightRaw);
  const path = parseResult(row.pathRaw);
  const report = parseBoolean(row.reportRaw);
  const done = parseDate(row.doneRaw);
  const no = norm(row.noRaw).toUpperCase();
  const needsPressure = ["extinguisher", "sprinkler", "hydrant", "gas"].includes(type.kind);
  const needsBattery = ["exit", "emergency"].includes(type.kind);
  const needsDetection = ["detection", "panel"].includes(type.kind);
  const needsAlarm = ["detection", "panel", "smoke"].includes(type.kind);
  const needsExt = type.kind === "extinguisher";
  const needsValve = type.kind === "sprinkler";
  const needsAgent = type.kind === "gas";
  const needsSign = type.kind === "exit";
  const needsLight = type.kind === "emergency";
  const formalCheck = kind.kind === "function" || kind.kind === "full";
  return {
    type, kind, date, next, work, pressure, battery, detector, panel, alarm, ext, valve, agent,
    sign, light, path, report, done,
    hasNo: hasText(row.noRaw),
    hasName: hasText(row.nameRaw),
    hasLoc: hasText(row.locRaw),
    hasInspector: hasText(row.inspectorRaw),
    hasFirm: hasText(row.firmRaw),
    hasLicence: hasText(row.licenceRaw),
    hasDefect: hasText(row.defectRaw),
    hasAction: hasText(row.actionRaw),
    hasNote: hasText(row.noteRaw),
    dupNo: !!no && !!ledger && ledger.get(no) > 1,
    stale: staleState(date, kind.kind),
    dueState: gapState(next),
    pathClosed: path === "bad",
    needsPressure, needsBattery, needsDetection, needsAlarm, needsExt, needsValve, needsAgent, needsSign, needsLight, formalCheck,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const noCount = new Map();
  for (const r of rows) {
    const k = norm(r.noRaw).toUpperCase();
    if (k) noCount.set(k, (noCount.get(k) || 0) + 1);
  }
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r, noCount);

    /* 1 — 설비·식별 */
    if (!c.hasNo) { flag("register", r.i); add("no_missing", "high", r.i, { sample: r.nameRaw || `#${r.i}` }); }
    if (!c.hasName) { flag("register", r.i); add("name_missing", "med", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (c.type.kind === "none") { flag("register", r.i); add("type_missing", "med", r.i, { sample: r.nameRaw }); }
    else if (c.type.kind === "unknown") add("type_odd", "low", r.i, { sample: c.type.text });
    if (!c.hasLoc) { flag("register", r.i); add("loc_missing", "med", r.i, { sample: r.nameRaw }); }
    if (c.dupNo) { flag("register", r.i); add("dup_no", "high", r.i, { sample: r.noRaw }); }

    /* 2 — 점검 구분·시기 */
    if (c.date.kind === "none") { flag("cadence", r.i); add("date_missing", "high", r.i, { sample: r.nameRaw }); }
    else if (c.stale.state === "stale") {
      flag("cadence", r.i);
      add("date_stale", "med", r.i, { sample: r.dateRaw, gap: c.stale.gap, kind: r.kindRaw });
    } else if (c.stale.state === "future" || c.stale.state === "unknown") add("date_odd", "low", r.i, { sample: r.dateRaw });
    if (c.kind.kind === "none") { flag("cadence", r.i); add("kind_missing", "med", r.i, { sample: r.nameRaw }); }
    else if (c.kind.kind === "unknown") add("kind_odd", "low", r.i, { sample: c.kind.text });
    if (c.next.kind === "none") { flag("cadence", r.i); add("next_missing", "med", r.i, { sample: r.nameRaw }); }
    else if (c.dueState.state === "past") { flag("cadence", r.i); add("next_overdue", "high", r.i, { sample: r.nextRaw }); }
    else if (c.dueState.state === "unknown") add("next_odd", "low", r.i, { sample: r.nextRaw });

    /* 3 — 작동·성능 */
    if (c.work === "none" || c.work === "unknown") { flag("function", r.i); add("work_missing", "high", r.i, { sample: r.nameRaw }); }
    else if (c.work === "bad") { flag("function", r.i); add("work_bad", "high", r.i, { sample: r.workRaw }); }
    if (c.needsPressure) {
      if (c.pressure.kind === "none") { flag("function", r.i); add("pressure_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.pressure.kind === "out") { flag("function", r.i); add("pressure_out", "high", r.i, { sample: r.pressureRaw }); }
    }
    if (c.needsBattery) {
      if (c.battery === "none" || c.battery === "unknown") { flag("function", r.i); add("battery_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.battery === "bad") { flag("function", r.i); add("battery_bad", "high", r.i, { sample: r.batteryRaw }); }
    }

    /* 4 — 감지·경보 */
    if (c.needsDetection) {
      if (c.detector === null) { flag("detect", r.i); add("detector_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.detector === 0) { flag("detect", r.i); add("detector_zero", "high", r.i, { sample: r.nameRaw }); }
      if (c.type.kind === "detection") {
        if (c.panel === "none" || c.panel === "unknown") { flag("detect", r.i); add("panel_missing", "med", r.i, { sample: r.nameRaw }); }
        else if (c.panel === "bad") { flag("detect", r.i); add("panel_bad", "high", r.i, { sample: r.panelRaw }); }
      }
    }
    if (c.needsAlarm) {
      if (c.alarm === "none" || c.alarm === "unknown") { flag("detect", r.i); add("alarm_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.alarm === "bad") { flag("detect", r.i); add("alarm_bad", "high", r.i, { sample: r.alarmRaw }); }
    }

    /* 5 — 소화·진압 */
    if (c.needsExt) {
      if (c.ext === null) { flag("suppress", r.i); add("ext_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.ext === 0) { flag("suppress", r.i); add("ext_zero", "high", r.i, { sample: r.nameRaw }); }
    }
    if (c.needsValve) {
      if (c.valve === "none" || c.valve === "unknown") { flag("suppress", r.i); add("valve_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.valve === "closed") { flag("suppress", r.i); add("valve_closed", "high", r.i, { sample: r.valveRaw }); }
    }
    if (c.needsAgent) {
      if (c.agent === null) { flag("suppress", r.i); add("agent_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.agent < 90) { flag("suppress", r.i); add("agent_low", "high", r.i, { value: c.agent }); }
    }

    /* 6 — 피난·비상 */
    if (c.needsSign) {
      if (c.sign === "none" || c.sign === "unknown") { flag("egress", r.i); add("sign_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.sign === "bad") { flag("egress", r.i); add("sign_bad", "high", r.i, { sample: r.signRaw }); }
    }
    if (c.needsLight) {
      if (c.light === "none" || c.light === "unknown") { flag("egress", r.i); add("light_missing", "med", r.i, { sample: r.nameRaw }); }
      else if (c.light === "bad") { flag("egress", r.i); add("light_bad", "high", r.i, { sample: r.lightRaw }); }
    }
    if (c.path === "none" || c.path === "unknown") { flag("egress", r.i); add("path_missing", "med", r.i, { sample: r.nameRaw }); }
    else if (c.pathClosed) { flag("egress", r.i); add("path_blocked", "high", r.i, { sample: r.pathRaw }); }

    /* 7 — 점검자·자격 */
    if (!c.hasInspector) { flag("inspector", r.i); add("inspector_missing", "med", r.i, { sample: r.nameRaw }); }
    if (c.formalCheck) {
      if (!c.hasFirm) { flag("inspector", r.i); add("firm_missing", "high", r.i, { sample: r.kindRaw }); }
      if (!c.hasLicence) { flag("inspector", r.i); add("licence_missing", "med", r.i, { sample: r.kindRaw }); }
    }

    /* 8 — 기록·조치 */
    if (c.hasDefect) {
      if (!c.hasAction) { flag("record", r.i); add("action_missing", "high", r.i, { sample: r.defectRaw }); }
      else if (c.done.kind === "none") { flag("record", r.i); add("done_missing", "med", r.i, { sample: r.actionRaw }); }
      else if (c.done.kind === "unknown") add("done_odd", "low", r.i, { sample: r.doneRaw });
    }
    if (c.report === "none" || c.report === "no") { flag("record", r.i); add("report_missing", "med", r.i, { sample: r.nameRaw }); }
    else if (c.report === "unknown") add("report_odd", "low", r.i, { sample: r.reportRaw });
  }

  /* 축 점수 — 그 신호에 걸린 행의 비율만큼 잃는다. */
  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 — 그 행이 잃은 자리 */
  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r, noCount);
    let lost = 0;
    if (!c.hasNo) lost += 9;
    if (!c.hasName) lost += 4;
    if (c.type.kind === "none") lost += 4;
    else if (c.type.kind === "unknown") lost += 2;
    if (!c.hasLoc) lost += 4;
    if (c.dupNo) lost += 7;
    if (c.date.kind === "none") lost += 8;
    else if (c.stale.state === "stale") lost += 5;
    else if (c.stale.state === "future" || c.stale.state === "unknown") lost += 2;
    if (c.kind.kind === "none") lost += 5;
    else if (c.kind.kind === "unknown") lost += 2;
    if (c.next.kind === "none") lost += 4;
    else if (c.dueState.state === "past") lost += 7;
    else if (c.dueState.state === "unknown") lost += 2;
    if (c.work === "none" || c.work === "unknown") lost += 8;
    else if (c.work === "bad") lost += 8;
    if (c.needsPressure) {
      if (c.pressure.kind === "none") lost += 4;
      else if (c.pressure.kind === "out") lost += 6;
    }
    if (c.needsBattery) {
      if (c.battery === "none" || c.battery === "unknown") lost += 4;
      else if (c.battery === "bad") lost += 6;
    }
    if (c.needsDetection) {
      if (c.detector === null) lost += 4;
      else if (c.detector === 0) lost += 6;
      if (c.type.kind === "detection") {
        if (c.panel === "none" || c.panel === "unknown") lost += 3;
        else if (c.panel === "bad") lost += 5;
      }
    }
    if (c.needsAlarm) {
      if (c.alarm === "none" || c.alarm === "unknown") lost += 4;
      else if (c.alarm === "bad") lost += 5;
    }
    if (c.needsExt) {
      if (c.ext === null) lost += 4;
      else if (c.ext === 0) lost += 6;
    }
    if (c.needsValve) {
      if (c.valve === "none" || c.valve === "unknown") lost += 4;
      else if (c.valve === "closed") lost += 7;
    }
    if (c.needsAgent) {
      if (c.agent === null) lost += 4;
      else if (c.agent < 90) lost += 7;
    }
    if (c.needsSign) {
      if (c.sign === "none" || c.sign === "unknown") lost += 4;
      else if (c.sign === "bad") lost += 5;
    }
    if (c.needsLight) {
      if (c.light === "none" || c.light === "unknown") lost += 4;
      else if (c.light === "bad") lost += 5;
    }
    if (c.path === "none" || c.path === "unknown") lost += 4;
    else if (c.pathClosed) lost += 6;
    if (!c.hasInspector) lost += 3;
    if (c.formalCheck && !c.hasFirm) lost += 4;
    if (c.formalCheck && !c.hasLicence) lost += 3;
    if (c.hasDefect) {
      if (!c.hasAction) lost += 6;
      else if (c.done.kind === "none") lost += 4;
    }
    if (c.report === "none" || c.report === "no") lost += 3;
    rowScore.push({
      i: r.i,
      title: r.nameRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      work: c.work,
      type: c.type.kind,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    overdue: rows.filter((r) => classifyRow(r, noCount).dueState.state === "past").length,
    workBad: rows.filter((r) => ["bad", "none", "unknown"].includes(classifyRow(r, noCount).work)).length,
    pressureOut: rows.filter((r) => classifyRow(r, noCount).pressure.kind === "out").length,
    pathBlocked: rows.filter((r) => classifyRow(r, noCount).pathClosed).length,
    defects: rows.filter((r) => classifyRow(r, noCount).hasDefect).length,
    openDefects: rows.filter((r) => { const c = classifyRow(r, noCount); return c.hasDefect && !c.hasAction; }).length,
    stale: rows.filter((r) => classifyRow(r, noCount).stale.state === "stale").length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    devices: noCount.size,
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, ledger = null) {
  const c = classifyRow(row, ledger);
  if (!c.hasNo) return "identity";
  if (c.work === "bad" || c.work === "none" || c.work === "unknown") return "function";
  if (c.dueState.state === "past") return "overdue";
  if (c.needsPressure && (c.pressure.kind === "none" || c.pressure.kind === "out")) return "pressure";
  if (c.needsBattery && (c.battery === "none" || c.battery === "unknown" || c.battery === "bad")) return "battery";
  if (c.needsDetection && (c.detector === null || c.detector === 0)) return "detection";
  if (c.needsAlarm && (c.alarm === "none" || c.alarm === "unknown" || c.alarm === "bad")) return "detection";
  if (c.needsValve && (c.valve === "none" || c.valve === "unknown" || c.valve === "closed")) return "suppression";
  if (c.needsAgent && (c.agent === null || c.agent < 90)) return "suppression";
  if (c.needsExt && (c.ext === null || c.ext === 0)) return "suppression";
  if (c.path === "none" || c.path === "unknown" || c.pathClosed) return "egress";
  if (c.needsSign && (c.sign === "none" || c.sign === "unknown" || c.sign === "bad")) return "egress";
  if (c.needsLight && (c.light === "none" || c.light === "unknown" || c.light === "bad")) return "egress";
  if (c.hasDefect && !c.hasAction) return "action";
  if (c.stale.state === "stale" || c.stale.state === "none") return "cadence";
  if (!c.hasInspector || (c.formalCheck && (!c.hasFirm || !c.hasLicence))) return "inspector";
  if (c.report === "none" || c.report === "no") return "record";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Inspection no", "Device", "Type", "Location", "Inspected", "Check type", "Next due", "Function test", "Pressure", "Battery", "Detectors", "Panel", "Alarm test", "Extinguishers", "Valve", "Agent %", "Exit sign", "Emergency light", "Egress", "Inspector", "Firm", "Licence", "Defect", "Action", "Completed", "Report", "Note", "Verdict", "Row score"]
    : ["행", "점검번호", "설비명", "설비종류", "설치위치", "점검일", "점검구분", "다음점검", "작동시험", "압력", "배터리", "감지기", "수신기", "경보시험", "소화기수량", "밸브", "약제량", "유도등", "비상조명", "피난통로", "점검자", "점검업체", "자격", "지적사항", "조치", "완료일", "보고", "비고", "판정", "행 점수"];
  const vmap = en
    ? { identity: "no number", function: "function test", overdue: "next check overdue", pressure: "pressure", battery: "battery", detection: "detection", suppression: "suppression", egress: "egress", action: "defect open", cadence: "check overdue", inspector: "inspector/licence", record: "no report", clear: "clear" }
    : { identity: "점검번호 없음", function: "작동시험", overdue: "다음 점검 지남", pressure: "압력", battery: "배터리", detection: "감지·경보", suppression: "소화·진압", egress: "피난·비상", action: "지적 방치", cadence: "점검 지연", inspector: "점검자·자격", record: "보고 없음", clear: "정상" };
  const counts = new Map();
  for (const row of r.rows) {
    const k = norm(row.noRaw).toUpperCase();
    if (k) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noRaw, row.nameRaw, row.typeRaw, row.locRaw, row.dateRaw, row.kindRaw, row.nextRaw,
      row.workRaw, row.pressureRaw, row.batteryRaw, row.detectorRaw, row.panelRaw, row.alarmRaw, row.extRaw,
      row.valveRaw, row.agentRaw, row.signRaw, row.lightRaw, row.pathRaw, row.inspectorRaw, row.firmRaw,
      row.licenceRaw, row.defectRaw, row.actionRaw, row.doneRaw, row.reportRaw, row.noteRaw,
      vmap[rowVerdict(row, counts)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
