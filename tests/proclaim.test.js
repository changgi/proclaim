import { describe, it, expect } from "vitest";
import {
  analyze, toCsv, parseTable, parseCycle, parseRestrict, parseFormat, parseDate,
  contactOk, staleState, monthsSince, rowVerdict, rowFlags, AXES, VERSION, RULE_DATE, TOOL,
} from "../assets/engine.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";
import { T } from "../data/text.js";

const HEAD = "공표번호,항목명,분류,근거,주기,최근갱신,다음공표,이전공표,담당부서,담당자,연락처,내용,기준일,매체,주소,형태,검색어,공개구분,제한근거,검토일,승인자,비고";

const row = (over = {}) => {
  const base = {
    no: "P-99", item: "시험 항목", cat: "예산", basis: "정보공개법 제7조", cycle: "월",
    updated: "2026-11-15", next: "2026-12-15", prev: "2026-10-15", dept: "기획과",
    staff: "김시험", contact: "02-000-0000", summary: "시험용 요약 문장입니다", asof: "2026-11-10",
    channel: "누리집", url: "/open/test", format: "정형데이터(CSV)", keyword: "시험",
    restrict: "공개", rbasis: "-", review: "2026-11-16", approver: "박승인", note: "",
    ...over,
  };
  return [
    base.no, base.item, base.cat, base.basis, base.cycle, base.updated, base.next, base.prev,
    base.dept, base.staff, base.contact, base.summary, base.asof, base.channel, base.url,
    base.format, base.keyword, base.restrict, base.rbasis, base.review, base.approver, base.note,
  ].join(",");
};

const csv = (...rows) => [HEAD, ...rows].join("\n") + "\n";

describe("metadata", () => {
  it("도구 이름·버전·기준일", () => {
    expect(TOOL).toBe("proclaim");
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(RULE_DATE).toBe("2026-12-10");
  });
  it("여덟 신호 배점 합 100", () => {
    expect(AXES.length).toBe(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
});

describe("parseTable", () => {
  it("머리글과 행을 읽는다", () => {
    const t = parseTable(csv(row()));
    expect(t.ok).toBe(true);
    expect(t.rows.length).toBe(1);
    expect(t.rows[0].itemRaw).toBe("시험 항목");
    expect(t.map.url).toBe(14);
  });
  it("탭 구분자", () => {
    const t = parseTable([HEAD.replace(/,/g, "\t"), row().replace(/,/g, "\t")].join("\n"));
    expect(t.ok).toBe(true);
    expect(t.rows.length).toBe(1);
  });
  it("따옴표 안 쉼표를 지킨다", () => {
    const line = row({ summary: '"가, 나, 다 항목 요약"' });
    const t = parseTable(csv(line));
    expect(t.rows[0].summaryRaw).toBe("가, 나, 다 항목 요약");
  });
  it("빈 입력", () => {
    expect(parseTable("")).toEqual({ ok: false, error: "empty" });
  });
  it("머리글 없음", () => {
    expect(parseTable("a,b,c\n1,2,3\n").ok).toBe(false);
  });
  it("열 이름이 달라도 알아본다", () => {
    const h = "번호,공표항목,분류,공표근거,공표주기,갱신일,다음갱신,이전공표,소관부서,담당,전화번호,공표내용,기준일,공표매체,링크,공개형태,키워드,공개여부,비공개근거,확인일,승인,메모";
    const t = parseTable([h, "A-1,시험,예산,법,월,2026-11-01,2026-12-01,2026-10-01,과,사람,02-1,요약 문장입니다,2026-10-31,누리집,/x,게시글,말,공개,-,2026-11-02,승인자,"].join("\n"));
    expect(t.ok).toBe(true);
    expect(t.rows[0].itemRaw).toBe("시험");
    expect(t.rows[0].urlRaw).toBe("/x");
  });
});

describe("parseCycle", () => {
  it.each([
    ["월", "month", 1], ["월별", "month", 1], ["분기", "quarter", 3], ["분기별", "quarter", 3],
    ["반기", "half", 6], ["연", "year", 12], ["매년", "year", 12], ["년", "year", 12],
    ["주", "week", 0], ["일", "day", 0], ["Monthly", "month", 1], ["Annual", "year", 12],
  ])("%s → %s", (raw, kind, months) => {
    const c = parseCycle(raw);
    expect(c.kind).toBe(kind);
    expect(c.months).toBe(months);
  });
  it("수시", () => {
    expect(parseCycle("수시").kind).toBe("ad hoc");
    expect(parseCycle("As needed").kind).toBe("ad hoc");
  });
  it("빈 값·모르는 값", () => {
    expect(parseCycle("").kind).toBe("none");
    expect(parseCycle("격주쯤").kind).toBe("unknown");
  });
});

describe("parseRestrict / parseFormat / parseDate / contactOk", () => {
  it("공개 구분", () => {
    expect(parseRestrict("공개")).toBe("open");
    expect(parseRestrict("부분공개")).toBe("partial");
    expect(parseRestrict("비공개")).toBe("closed");
    expect(parseRestrict("Open")).toBe("open");
    expect(parseRestrict("")).toBe("none");
  });
  it("형태", () => {
    expect(parseFormat("정형데이터(CSV)").kind).toBe("structured");
    expect(parseFormat("첨부파일(PDF)").kind).toBe("file");
    expect(parseFormat("게시글").kind).toBe("page");
    expect(parseFormat("이미지(스캔)").kind).toBe("image");
    expect(parseFormat("압축(ZIP)").kind).toBe("archive");
  });
  it("날짜", () => {
    expect(parseDate("2026.11.30").kind).toBe("date");
    expect(parseDate("2026년 11월").kind).toBe("month");
    expect(parseDate("작년").kind).toBe("unknown");
    expect(parseDate("").kind).toBe("none");
  });
  it("연락처", () => {
    expect(contactOk("02-720-1103")).toBe("ok");
    expect(contactOk("help@example.kr")).toBe("ok");
    expect(contactOk("내선 214")).toBe("odd");
    expect(contactOk("")).toBe("none");
  });
});

describe("staleState", () => {
  it("월 주기에서 두 달 지나면 지남", () => {
    const s = staleState(parseDate("2026-10-05"), parseCycle("월"));
    expect(s.state).toBe("stale");
    expect(s.gap).toBe(2);
  });
  it("한 달 안쪽은 지남이 아니다", () => {
    expect(staleState(parseDate("2026-11-05"), parseCycle("월")).state).toBe("ok");
  });
  it("수시는 경과를 재지 않는다", () => {
    expect(staleState(parseDate("2024-01-01"), parseCycle("수시")).state).toBe("ok");
  });
  it("기준일 뒤 날짜는 future", () => {
    expect(staleState(parseDate("2027-01-01"), parseCycle("월")).state).toBe("future");
  });
  it("monthsSince", () => {
    expect(monthsSince(parseDate("2025-12-31"))).toBe(12);
  });
});

describe("analyze — 표본", () => {
  it("불량 표본 79.5 B · 지적 23", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(79.5);
    expect(r.grade).toBe("B");
    expect(r.stats.rows).toBe(12);
    expect(r.findings.length).toBe(23);
    expect(r.stats.highCount).toBe(5);
    expect(r.stats.medCount).toBe(15);
    expect(r.stats.lowCount).toBe(3);
  });
  it("축 점수", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.axes.register).toBe(10);
    expect(r.axes.cadence).toBe(13.3);
    expect(r.axes.history).toBe(9);
    expect(r.axes.owner).toBe(11.7);
    expect(r.axes.content).toBe(10.5);
    expect(r.axes.channel).toBe(10);
    expect(r.axes.access).toBe(8.3);
    expect(r.axes.governance).toBe(6.7);
  });
  it("핵심 수치", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.stats.kpi).toEqual([2, 2, 2]);
    expect(r.stats.worst.i).toBe(11);
    expect(r.stats.worst.score).toBe(73);
    expect(r.stats.avgRow).toBe(90);
  });
  it("갖춘 표본은 100점", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.band).toBe("ready");
  });
  it("영문 표본도 같은 수치", () => {
    const ko = analyze(SAMPLE_BAD_KO);
    const en = analyze(SAMPLE_BAD_EN);
    expect(en.score).toBe(ko.score);
    expect(en.findings.length).toBe(ko.findings.length);
    expect(en.axes).toEqual(ko.axes);
    expect(analyze(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("지적 코드가 문장과 맞물린다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    for (const f of r.findings) {
      expect(typeof T.ko.code[f.code].title).toBe("function");
      expect(typeof T.en.code[f.code].title).toBe("function");
      expect(T.ko.code[f.code].title({ ...f.data, n: f.rows.length }).length).toBeGreaterThan(0);
      expect(T.en.code[f.code].text({ ...f.data, n: f.rows.length }).length).toBeGreaterThan(0);
    }
  });
});

describe("analyze — 규칙", () => {
  it("갖춘 한 행은 100점", () => {
    const r = analyze(csv(row()));
    expect(r.score).toBe(100);
    expect(r.findings.length).toBe(0);
  });
  it("경로가 없으면 접근 신호가 깎이고 높음 지적", () => {
    const r = analyze(csv(row({ url: "" })));
    expect(r.axes.access).toBeLessThan(10);
    expect(r.findings.find((f) => f.code === "url_missing").severity).toBe("high");
  });
  it("주기를 넘기면 주기 신호가 깎인다", () => {
    const r = analyze(csv(row({ updated: "2025-12-31", next: "2026-01-31" })));
    const codes = r.findings.map((f) => f.code);
    expect(codes).toContain("updated_stale");
    expect(codes).toContain("next_overdue");
    expect(r.axes.cadence).toBeLessThan(16);
  });
  it("같은 번호 두 행은 높음", () => {
    const r = analyze(csv(row(), row()));
    const f = r.findings.find((x) => x.code === "dup_no");
    expect(f.rows.length).toBe(2);
    expect(f.severity).toBe("high");
  });
  it("부분공개에 근거가 없으면 높음", () => {
    const r = analyze(csv(row({ restrict: "부분공개", rbasis: "" })));
    expect(r.findings.find((f) => f.code === "restriction_basis_missing").severity).toBe("high");
  });
  it("이미지로만 올리면 형태 지적", () => {
    const r = analyze(csv(row({ format: "이미지(스캔)" })));
    expect(r.findings.map((f) => f.code)).toContain("machine_missing");
  });
  it("이전 공표일이 뒤집히면 지적", () => {
    const r = analyze(csv(row({ prev: "2026-12-01" })));
    expect(r.findings.map((f) => f.code)).toContain("prev_order");
  });
  it("기준일이 갱신일보다 뒤면 지적", () => {
    const r = analyze(csv(row({ asof: "2026-12-05" })));
    expect(r.findings.map((f) => f.code)).toContain("asof_after");
  });
  it("기준일이 1년 넘으면 지적", () => {
    const r = analyze(csv(row({ asof: "2024-11-01" })));
    expect(r.findings.map((f) => f.code)).toContain("asof_stale");
  });
  it("검토가 1년 넘으면 지적", () => {
    const r = analyze(csv(row({ review: "2024-11-01" })));
    expect(r.findings.find((f) => f.code === "review_stale").rows).toContain(1);
  });
  it("모르는 주기는 낮음으로만 남는다", () => {
    const r = analyze(csv(row({ cycle: "격주쯤" })));
    const f = r.findings.find((x) => x.code === "cycle_odd");
    expect(f.severity).toBe("low");
    expect(r.axes.cadence).toBe(16);
  });
  it("빈 대장·머리글 오류", () => {
    expect(analyze("").ok).toBe(false);
    expect(analyze("가,나\n1,2\n").error).toBe("header");
    expect(analyze(HEAD + "\n").error).toBe("empty");
  });
});

describe("행 판정", () => {
  it("갖춘 행은 clear", () => {
    const r = analyze(csv(row()));
    expect(rowVerdict(r.rows[0])).toBe("clear");
    expect(rowFlags(r.rows[0]).register).toBe(false);
  });
  it("경로 없음은 access", () => {
    const r = analyze(csv(row({ url: "" })));
    expect(rowVerdict(r.rows[0])).toBe("access");
    expect(rowFlags(r.rows[0]).access).toBe(true);
  });
  it("근거 없음은 basis", () => {
    const r = analyze(csv(row({ basis: "", url: "" })));
    expect(rowVerdict(r.rows[0])).toBe("basis");
  });
  it("번호 없음은 identity", () => {
    const r = analyze(csv(row({ no: "" })));
    expect(rowVerdict(r.rows[0])).toBe("identity");
  });
  it("주기 지남은 cadence", () => {
    const r = analyze(csv(row({ updated: "2025-12-31", next: "2026-01-31" })));
    expect(rowVerdict(r.rows[0])).toBe("cadence");
  });
  it("모든 행에 판정이 있다", () => {
    const r = analyze(SAMPLE_BAD_KO);
    for (const x of r.rows) expect(typeof rowVerdict(x)).toBe("string");
  });
});

describe("toCsv", () => {
  it("한국어 머리글", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const lines = toCsv(r, "ko").trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0]).toContain("공표번호");
    expect(lines[0]).toContain("판정");
  });
  it("영문 머리글", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const lines = toCsv(r, "en").trim().split("\n");
    expect(lines[0]).toContain("Disclosure no");
    expect(lines[0]).toContain("Verdict");
  });
  it("쉼표가 든 값은 따옴표로 감싼다", () => {
    const r = analyze(csv(row({ summary: '"가, 나, 다 항목 요약"' })));
    const out = toCsv(r, "ko");
    expect(out).toContain('"가, 나, 다 항목 요약"');
  });
});
