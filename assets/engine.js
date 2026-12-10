/*!
 * proclaim.js — 사전정보공표 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·TABLE 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기관의 정보공개에 관한 법률」 제7조제1항은 공공기관이 공개의 구체적 범위, 주기,
 *    시기 및 방법 등을 미리 정하여 정보통신망 등으로 알리고 그에 따라 정기적으로 공개하도록
 *    한다. 그래서 사전공표 대장에는 "무엇을, 얼마마다, 어디에, 어떤 형태로"가 함께 남아야
 *    하고, 주기만 적고 갱신일이 없거나 경로가 없으면 국민은 그 정보를 찾을 수 없다.
 *  · 같은 법 시행령 제4조는 공표 대상 정보의 범위를, 제13조는 부분 공개 시 비공개 이유와
 *    불복 방법을 구체적으로 밝히도록 한다. 같은 법 제9조제3항·제4항은 비공개 세부 기준을
 *    공개하고 3년마다 그 적합성을 점검하도록 한다.
 *  · 이 도구는 대장에 적힌 글자와 날짜만 센다. 공표된 내용의 진위나 품질을 평가하지 않으며,
 *    기관이 정한 공표 주기·세부 기준이 있으면 그 값이 우선이다. 낮은 점수는 "이 항목을 국민이
 *    찾아서 쓸 수 있는지 다시 보라"는 뜻이지 담당자의 평가가 아니다.
 */

export const TOOL = "proclaim";
export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "register", ko: "항목·식별", en: "Item & identity", max: 12 },
  { key: "cadence", ko: "주기·시기", en: "Cycle & timing", max: 16 },
  { key: "history", ko: "갱신·이력", en: "Refresh history", max: 12 },
  { key: "owner", ko: "담당·연락", en: "Owner & contact", max: 14 },
  { key: "content", ko: "내용·기준일", en: "Content & as-of", max: 14 },
  { key: "channel", ko: "매체·형태", en: "Medium & format", max: 12 },
  { key: "access", ko: "경로·검색", en: "Path & findability", max: 10 },
  { key: "governance", ko: "제한·검토", en: "Restriction & review", max: 10 },
];

const FIELDS = [
  "no", "item", "cat", "basis", "cycle", "updated", "next", "prev", "dept", "staff", "contact",
  "summary", "asof", "channel", "url", "format", "keyword", "restrict", "rbasis", "review", "approver", "note",
];

const COLS = {
  no: ["공표번호", "항목번호", "번호", "관리번호", "공표 no", "item no", "no", "id", "disclosure no", "disclosure number", "ref no"],
  item: ["항목명", "공표항목", "공표항목명", "제목", "정보명", "item", "title", "subject"],
  cat: ["분류", "주제", "영역", "분야", "category", "theme", "area"],
  basis: ["근거", "근거법령", "법적근거", "공표근거", "basis", "legal basis", "authority"],
  cycle: ["주기", "공표주기", "갱신주기", "공표시기", "cycle", "frequency", "period"],
  updated: ["최근갱신", "최근공표", "최근공표일", "갱신일", "공표일", "updated", "last published", "last updated"],
  next: ["다음공표", "차기공표", "다음갱신", "다음갱신일", "예정일", "next", "next due", "due"],
  prev: ["이전공표", "직전공표", "이전갱신", "이전공표일", "previous", "prior", "previous published"],
  dept: ["담당부서", "부서", "소관부서", "주관부서", "department", "office", "unit"],
  staff: ["담당자", "담당", "작성자", "실무자", "staff", "officer", "owner"],
  contact: ["연락처", "전화", "전화번호", "이메일", "contact", "phone", "tel", "email"],
  summary: ["내용", "공표내용", "요약", "주요내용", "설명", "summary", "content", "description"],
  asof: ["기준일", "기준시점", "작성기준일", "기준연월", "as of", "basis date", "period"],
  channel: ["매체", "공표매체", "게시매체", "공표방법", "경로", "channel", "medium", "method"],
  url: ["주소", "게시주소", "링크", "url", "link", "address", "menu path", "path", "web path", "url path"],
  format: ["형태", "공개형태", "파일형식", "형식", "자료형태", "format", "file type"],
  keyword: ["검색어", "색인어", "검색키워드", "키워드", "keyword", "search term", "index term"],
  restrict: ["비공개", "공개구분", "공개여부", "부분공개", "제한", "restriction", "disclosure", "exception"],
  rbasis: ["제한근거", "비공개근거", "비공개조항", "조항", "exception basis", "clause", "legal exception"],
  review: ["검토일", "확인일", "점검일", "검토", "reviewed", "checked", "review date"],
  approver: ["게시승인", "승인자", "승인", "결재", "approver", "signed off", "approved by"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const ABSENT = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable|0)$/i;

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
  if (map.no === undefined && map.item === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    const row = { i: rows.length + 1, line: i + 1 };
    for (const f of FIELDS) row[f + "Raw"] = pick(f);
    rows.push(row);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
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

/* 공표 주기 — 수시 / 일 / 주 / 월 / 분기 / 반기 / 연. */
export function parseCycle(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "", months: null };
  if (/(수시|변동\s*시|발생\s*시|when|adhoc|ad hoc|as needed|irregular)/i.test(s)) return { kind: "ad hoc", text: s, months: null };
  if (/^(일|일일|매일)$|daily|every day/i.test(s)) return { kind: "day", text: s, months: 0, days: 1 };
  if (/^(주|주간|주별|매주)$|weekly|every week/i.test(s)) return { kind: "week", text: s, months: 0, days: 7 };
  if (/^(월|월간|월별|매월|매달)$|monthly|every month/i.test(s)) return { kind: "month", text: s, months: 1 };
  if (/^(분기|분기별|분기마다)$|quarterly|every quarter|quarter/i.test(s)) return { kind: "quarter", text: s, months: 3 };
  if (/^(반기|반년|반기별)$|semiannual|semi-annual|half-year/i.test(s)) return { kind: "half", text: s, months: 6 };
  if (/^(연|년|연간|연별|매년|1년)$|yearly|annual|every year/i.test(s)) return { kind: "year", text: s, months: 12 };
  return { kind: "unknown", text: s, months: null };
}

/* 공개 구분 — 공개 / 부분공개 / 비공개. */
export function parseRestrict(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(부분|일부|partial)/i.test(s)) return "partial";
  if (/(비공개|비공개\s*대상|closed|non-disclosure|restricted|제한)/i.test(s)) return "closed";
  if (/(공개|전체\s*공개|open|public|disclosable)/i.test(s)) return "open";
  return "unknown";
}

/* 게시 형태 — 게시글 / 첨부파일 / 정형데이터 / 이미지 / 압축 / 링크. */
export function parseFormat(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  if (/(api|json|xml|csv|xlsx|xls|정형|구조화|데이터셋|open api|machine)/i.test(s)) return { kind: "structured", text: s };
  if (/(첨부|파일|pdf|hwp|docx|doc|hwpx|file)/i.test(s)) return { kind: "file", text: s };
  if (/(이미지|사진|스캔|png|jpg|jpeg|image|scan)/i.test(s)) return { kind: "image", text: s };
  if (/(압축|zip|archive)/i.test(s)) return { kind: "archive", text: s };
  if (/(게시글|본문|웹|html|누리집|page|post|text)/i.test(s)) return { kind: "page", text: s };
  return { kind: "unknown", text: s };
}

/* 기계가 읽기 어려운 형태 — 스캔 이미지·압축 파일만으로 공표된 경우.
   수치·목록 항목을 그림 한 장으로만 올리면 내려받아 계산할 수 없다. */
export function isMachineItem(row) {
  const f = parseFormat(row.formatRaw);
  return f.kind === "image" || f.kind === "archive";
}

export function contactOk(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  const digits = (s.match(/\d/g) || []).length;
  if (/@/.test(s) && /\./.test(s.split("@")[1] || "")) return "ok";
  if (digits >= 7) return "ok";
  return "odd";
}

const RULE_Y = 2026;
const RULE_M = 12;
const RULE_D = 10;

export function monthsSince(d) {
  if (!d || !d.y || !d.m) return null;
  return (RULE_Y - d.y) * 12 + (RULE_M - d.m);
}

export function monthsBetween(a, b) {
  if (!a || !a.y || !b || !b.y) return null;
  return (b.y - a.y) * 12 + (b.m - a.m);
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

/* 갱신 상태 — 주기 대비 경과. 수시는 경과를 재지 않는다. */
export function staleState(d, cycle) {
  if (!d || d.kind === "none") return { state: "none", date: d, gap: null };
  if (d.kind === "unknown") return { state: "unknown", date: d, gap: null };
  const days = daysSince(d);
  if (days !== null && days < 0) return { state: "future", date: d, gap: days };
  if (cycle.kind === "ad hoc") return { state: "ok", date: d, gap: monthsSince(d) };
  if (cycle.kind === "none" || cycle.kind === "unknown" || cycle.months === null) {
    if (cycle.days) {
      if (days !== null && days > cycle.days * 2) return { state: "stale", date: d, gap: days };
      return { state: "ok", date: d, gap: days };
    }
    return { state: "unknown", date: d, gap: null };
  }
  const months = monthsSince(d);
  if (months !== null && months > cycle.months) return { state: "stale", date: d, gap: months };
  return { state: "ok", date: d, gap: months };
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, ledger = null) {
  const cycle = parseCycle(row.cycleRaw);
  const updated = parseDate(row.updatedRaw);
  const next = parseDate(row.nextRaw);
  const prev = parseDate(row.prevRaw);
  const asof = parseDate(row.asofRaw);
  const review = parseDate(row.reviewRaw);
  const format = parseFormat(row.formatRaw);
  const restrict = parseRestrict(row.restrictRaw);
  const no = norm(row.noRaw).toUpperCase();
  const periodic = ["day", "week", "month", "quarter", "half", "year"].includes(cycle.kind);
  const stale = staleState(updated, cycle);
  const nextPast = next.kind === "date" || next.kind === "month" ? beforeRule(next) : false;
  const gap = prev.kind !== "none" && updated.kind !== "none" ? monthsBetween(prev, updated) : null;
  const gapLong = periodic && gap !== null && cycle.months !== null && gap > cycle.months * 2;
  const prevAfter = prev.kind !== "none" && prev.y && updated.kind !== "none" && (prev.y > updated.y || (prev.y === updated.y && prev.m > updated.m));
  const asofAge = monthsSince(asof);
  const reviewAge = monthsSince(review);
  const machineNeeded = isMachineItem(row);
  const url = norm(row.urlRaw);
  const urlMissing = !hasText(url);
  const urlOdd = !urlMissing && !/[./]/.test(url) && url.length < 4;
  return {
    cycle, updated, next, prev, asof, review, format, restrict,
    hasNo: hasText(row.noRaw),
    hasItem: hasText(row.itemRaw),
    hasCat: hasText(row.catRaw),
    hasBasis: hasText(row.basisRaw),
    hasDept: hasText(row.deptRaw),
    hasStaff: hasText(row.staffRaw),
    hasSummary: hasText(row.summaryRaw) && norm(row.summaryRaw).length >= 8,
    hasChannel: hasText(row.channelRaw),
    hasKeyword: hasText(row.keywordRaw),
    hasUrl: !urlMissing,
    dupNo: !!no && !!ledger && ledger.get(no) > 1,
    stale,
    nextPast,
    nextOdd: next.kind === "unknown",
    updatedOdd: updated.kind === "unknown",
    prevMissing: periodic && hasText(row.updatedRaw) && prev.kind === "none",
    gapLong,
    prevAfter,
    contact: contactOk(row.contactRaw),
    asofMissing: asof.kind === "none",
    asofOdd: asof.kind === "unknown",
    asofStale: asofAge !== null && asofAge > 12,
    asofAfter: asof.kind !== "none" && updated.kind !== "none" && asof.y && updated.y && (asof.y > updated.y || (asof.y === updated.y && asof.m > updated.m)),
    restricted: restrict === "partial" || restrict === "closed",
    restrictUnknown: restrict === "none" || restrict === "unknown",
    hasRbasis: hasText(row.rbasisRaw),
    reviewMissing: review.kind === "none",
    reviewStale: reviewAge !== null && reviewAge > 12,
    machineNeeded,
    machineOk: format.kind === "structured" || format.kind === "file",
    urlMissing,
    urlOdd,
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

    /* 1 — 항목·식별 */
    if (!c.hasNo) { flag("register", r.i); add("no_missing", "high", r.i, { sample: r.itemRaw || `#${r.i}` }); }
    if (!c.hasItem) { flag("register", r.i); add("item_missing", "high", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasCat) { flag("register", r.i); add("cat_missing", "med", r.i, { sample: r.itemRaw }); }
    if (!c.hasBasis) { flag("register", r.i); add("basis_missing", "high", r.i, { sample: r.itemRaw }); }
    if (c.dupNo) { flag("register", r.i); add("dup_no", "high", r.i, { sample: r.noRaw }); }

    /* 2 — 주기·시기 */
    if (c.cycle.kind === "none") { flag("cadence", r.i); add("cycle_missing", "high", r.i, { sample: r.itemRaw }); }
    else if (c.cycle.kind === "unknown") add("cycle_odd", "low", r.i, { sample: c.cycle.text });
    if (c.updated.kind === "none") { flag("cadence", r.i); add("updated_missing", "high", r.i, { sample: r.itemRaw }); }
    else if (c.updatedOdd) add("date_odd", "low", r.i, { sample: r.updated.text });
    else if (c.stale.state === "stale") {
      flag("cadence", r.i);
      add("updated_stale", "high", r.i, { sample: r.updatedRaw, gap: c.stale.gap, cycle: c.cycle.kind });
    } else if (c.stale.state === "future") add("date_odd", "low", r.i, { sample: r.updated.text });
    if (c.next.kind === "none" && ["day", "week", "month", "quarter", "half", "year"].includes(c.cycle.kind)) {
      flag("cadence", r.i); add("next_missing", "med", r.i, { sample: r.itemRaw });
    } else if (c.nextPast) { flag("cadence", r.i); add("next_overdue", "med", r.i, { sample: r.nextRaw }); }
    else if (c.nextOdd) add("next_odd", "low", r.i, { sample: c.next.text });

    /* 3 — 갱신·이력 */
    if (c.prevMissing) { flag("history", r.i); add("prev_missing", "low", r.i, { sample: r.itemRaw }); }
    if (c.prevAfter) { flag("history", r.i); add("prev_order", "med", r.i, { sample: `${r.prevRaw} → ${r.updatedRaw}` }); }
    if (c.gapLong) { flag("history", r.i); add("cycle_gap", "med", r.i, { sample: r.itemRaw, gap: c.gap, cycle: c.cycle.kind }); }

    /* 4 — 담당·연락 */
    if (!c.hasDept) { flag("owner", r.i); add("dept_missing", "med", r.i, { sample: r.itemRaw }); }
    if (!c.hasStaff) { flag("owner", r.i); add("staff_missing", "med", r.i, { sample: r.itemRaw }); }
    if (c.contact === "none") { flag("owner", r.i); add("contact_missing", "med", r.i, { sample: r.itemRaw }); }
    else if (c.contact === "odd") add("contact_odd", "low", r.i, { sample: r.contactRaw });

    /* 5 — 내용·기준일 */
    if (!c.hasSummary) { flag("content", r.i); add("summary_missing", "high", r.i, { sample: r.itemRaw }); }
    if (c.asofMissing) { flag("content", r.i); add("asof_missing", "med", r.i, { sample: r.itemRaw }); }
    else if (c.asofOdd) add("asof_odd", "low", r.i, { sample: c.asof.text });
    else if (c.asofStale) { flag("content", r.i); add("asof_stale", "med", r.i, { sample: r.asofRaw, gap: c.asof && monthsSince(c.asof) }); }
    if (c.asofAfter) { flag("content", r.i); add("asof_after", "low", r.i, { sample: `${r.asofRaw} / ${r.updatedRaw}` }); }

    /* 6 — 매체·형태 */
    if (!c.hasChannel) { flag("channel", r.i); add("channel_missing", "med", r.i, { sample: r.itemRaw }); }
    if (c.format.kind === "none") { flag("channel", r.i); add("format_missing", "med", r.i, { sample: r.itemRaw }); }
    else if (c.format.kind === "unknown") add("format_odd", "low", r.i, { sample: c.format.text });
    if (c.machineNeeded && !c.machineOk) { flag("channel", r.i); add("machine_missing", "med", r.i, { sample: r.itemRaw }); }

    /* 7 — 경로·검색 */
    if (c.urlMissing) { flag("access", r.i); add("url_missing", "high", r.i, { sample: r.itemRaw }); }
    else if (c.urlOdd) add("url_odd", "low", r.i, { sample: r.urlRaw });
    if (!c.hasKeyword) { flag("access", r.i); add("keyword_missing", "med", r.i, { sample: r.itemRaw }); }

    /* 8 — 제한·검토 */
    if (c.restrictUnknown) { flag("governance", r.i); add("restrict_missing", "med", r.i, { sample: r.itemRaw }); }
    if (c.restricted && !c.hasRbasis) { flag("governance", r.i); add("restriction_basis_missing", "high", r.i, { sample: r.restrictRaw }); }
    if (c.reviewMissing) { flag("governance", r.i); add("review_missing", "med", r.i, { sample: r.itemRaw }); }
    else if (c.reviewStale) { flag("governance", r.i); add("review_stale", "med", r.i, { sample: r.reviewRaw, gap: c.review && monthsSince(c.review) }); }
    if (!hasText(r.approverRaw)) { flag("governance", r.i); add("approver_missing", "med", r.i, { sample: r.itemRaw }); }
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
    if (!c.hasNo) lost += 8;
    if (!c.hasItem) lost += 10;
    if (!c.hasCat) lost += 3;
    if (!c.hasBasis) lost += 6;
    if (c.dupNo) lost += 6;
    if (c.cycle.kind === "none") lost += 6;
    else if (c.cycle.kind === "unknown") lost += 2;
    if (c.updated.kind === "none") lost += 8;
    else if (c.stale.state === "stale") lost += 7;
    else if (c.updatedOdd) lost += 2;
    if (c.next.kind === "none" && ["day", "week", "month", "quarter", "half", "year"].includes(c.cycle.kind)) lost += 3;
    else if (c.nextPast) lost += 4;
    if (c.prevMissing) lost += 2;
    if (c.prevAfter) lost += 4;
    if (c.gapLong) lost += 4;
    if (!c.hasDept) lost += 3;
    if (!c.hasStaff) lost += 3;
    if (c.contact === "none") lost += 4;
    else if (c.contact === "odd") lost += 2;
    if (!c.hasSummary) lost += 6;
    if (c.asofMissing) lost += 3;
    else if (c.asofStale) lost += 3;
    else if (c.asofOdd) lost += 2;
    if (c.asofAfter) lost += 1;
    if (!c.hasChannel) lost += 3;
    if (c.format.kind === "none") lost += 3;
    else if (c.format.kind === "unknown") lost += 1;
    if (c.machineNeeded && !c.machineOk) lost += 3;
    if (c.urlMissing) lost += 6;
    else if (c.urlOdd) lost += 2;
    if (!c.hasKeyword) lost += 3;
    if (c.restrictUnknown) lost += 2;
    if (c.restricted && !c.hasRbasis) lost += 5;
    if (c.reviewMissing) lost += 3;
    else if (c.reviewStale) lost += 3;
    if (!hasText(r.approverRaw)) lost += 2;
    rowScore.push({
      i: r.i,
      title: r.itemRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      cadence: c.stale.state,
      format: c.format.kind,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    kpi: [
      rows.filter((r) => classifyRow(r, noCount).stale.state === "stale").length,
      rows.filter((r) => classifyRow(r, noCount).nextPast).length,
      rows.filter((r) => classifyRow(r, noCount).urlMissing).length,
    ],
    stale: rows.filter((r) => classifyRow(r, noCount).stale.state === "stale").length,
    overdue: rows.filter((r) => classifyRow(r, noCount).nextPast).length,
    noUrl: rows.filter((r) => classifyRow(r, noCount).urlMissing).length,
    noPrev: rows.filter((r) => classifyRow(r, noCount).prevMissing).length,
    machineMissing: rows.filter((r) => { const c = classifyRow(r, noCount); return c.machineNeeded && !c.machineOk; }).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    items: rows.length,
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
  if (!c.hasNo || !c.hasItem) return "identity";
  if (!c.hasBasis) return "basis";
  if (c.urlMissing) return "access";
  if (c.updated.kind === "none" || c.stale.state === "stale" || c.nextPast) return "cadence";
  if (!c.hasSummary || c.asofMissing || c.asofStale) return "content";
  if (!c.hasDept || !c.hasStaff || c.contact === "none" || c.contact === "odd") return "owner";
  if (!c.hasChannel || c.format.kind === "none" || (c.machineNeeded && !c.machineOk)) return "channel";
  if (c.prevMissing || c.prevAfter || c.gapLong) return "history";
  if (c.restrictUnknown || (c.restricted && !c.hasRbasis) || c.reviewMissing || c.reviewStale) return "governance";
  if (!c.hasKeyword) return "access";
  return "clear";
}

/* 행이 어느 신호에 걸렸는지 — 화면의 문제 유형 필터가 쓴다. */
export function rowFlags(row, ledger = null) {
  const c = classifyRow(row, ledger);
  return {
    register: !c.hasNo || !c.hasItem || !c.hasCat || !c.hasBasis || c.dupNo,
    cadence: c.updated.kind === "none" || c.stale.state === "stale" || c.nextPast ||
      (c.next.kind === "none" && ["day", "week", "month", "quarter", "half", "year"].includes(c.cycle.kind)),
    history: c.prevMissing || c.prevAfter || c.gapLong,
    owner: !c.hasDept || !c.hasStaff || c.contact === "none" || c.contact === "odd",
    content: !c.hasSummary || c.asofMissing || c.asofStale || c.asofAfter,
    channel: !c.hasChannel || c.format.kind === "none" || (c.machineNeeded && !c.machineOk),
    access: c.urlMissing || c.urlOdd || !c.hasKeyword,
    governance: c.restrictUnknown || (c.restricted && !c.hasRbasis) || c.reviewMissing || c.reviewStale || !hasText(row.approverRaw),
  };
}

/* 화면 표 — 항목 / 갱신·주기 / 담당 / 매체·형태 / 판정 */
export const TABLE = {
  head: {
    ko: ["항목", "갱신·주기", "담당", "매체·형태", "판정"],
    en: ["Item", "Updated · cycle", "Owner", "Medium · format", "Verdict"],
  },
  cells(row, c) {
    const fmt = c.format.kind === "none" ? "" : c.format.text;
    return [
      { text: row.itemRaw || row.noRaw || "—" },
      { text: [row.updatedRaw, row.cycleRaw].filter((x) => hasText(x)).join(" · ") || "—", bad: c.updated.kind === "none" || c.stale.state === "stale" },
      { text: [row.deptRaw, row.staffRaw].filter((x) => hasText(x)).join(" · ") || "—", bad: !c.hasDept || !c.hasStaff },
      { text: [row.channelRaw, fmt].filter((x) => hasText(x)).join(" · ") || "—", bad: !c.hasChannel || c.format.kind === "none" },
      { text: "", bad: false, verdict: true },
    ];
  },
};

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Disclosure no", "Item", "Category", "Legal basis", "Cycle", "Last published", "Next due", "Previous", "Department", "Officer", "Contact", "Content", "As of", "Medium", "Path / URL", "Format", "Search term", "Disclosure", "Exception basis", "Reviewed", "Approved by", "Note", "Verdict", "Row score"]
    : ["행", "공표번호", "항목명", "분류", "근거", "주기", "최근갱신", "다음공표", "이전공표", "담당부서", "담당자", "연락처", "내용", "기준일", "매체", "주소", "형태", "검색어", "공개구분", "제한근거", "검토일", "승인자", "비고", "판정", "행 점수"];
  const vmap = en
    ? { identity: "no number or title", basis: "no legal basis", cadence: "cycle overdue", access: "no path", content: "content or as-of gap", owner: "no contact", channel: "medium or format", history: "refresh history", governance: "restriction or review", clear: "clear" }
    : { identity: "번호·항목 없음", basis: "근거 없음", cadence: "주기 지남", access: "경로 없음", content: "내용·기준일", owner: "담당·연락", channel: "매체·형태", history: "갱신 이력", governance: "제한·검토", clear: "정상" };
  const counts = new Map();
  for (const row of r.rows) {
    const k = norm(row.noRaw).toUpperCase();
    if (k) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noRaw, row.itemRaw, row.catRaw, row.basisRaw, row.cycleRaw, row.updatedRaw, row.nextRaw, row.prevRaw,
      row.deptRaw, row.staffRaw, row.contactRaw, row.summaryRaw, row.asofRaw, row.channelRaw, row.urlRaw, row.formatRaw,
      row.keywordRaw, row.restrictRaw, row.rbasisRaw, row.reviewRaw, row.approverRaw, row.noteRaw,
      vmap[rowVerdict(row, counts)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
