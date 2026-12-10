/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
  "Proclaim — 공표했는데, 찾을 수 있나": "Proclaim — published, but can anyone find it?",
  "공표 대장 넣기로 바로 가기": "Skip to the disclosure ledger",
  "Proclaim 홈": "Proclaim home",
  "사전정보공표": "Prior disclosure",
  "주요 섹션": "Main sections",
  "대장": "Ledger",
  "판정": "Verdict",
  "항목별": "By item",
  "할 일": "To do",
  "보고서": "Report",
  "기준": "Rules",
  "Prior disclosure · 정보공개법 제7조": "Prior disclosure · Disclosure Act art. 7",
  "공표했는데,": "Published —",
  "찾을 수 있나": "but can anyone find it?",
  "사전정보공표 대장을 여덟 신호와 견줍니다. 항목과 근거, 공표 주기와 갱신일, 이전 공표일, 담당과 연락처, 내용과 기준일, 매체와 형태, 게시 경로와 검색어, 공개 구분과 검토 가운데 비어 있거나 주기를 넘긴 자리를 행 번호로 먼저 짚습니다. 법은 공개의 범위·주기·시기·방법을 미리 정해 알리고 그에 따라 정기적으로 공개하라고 합니다. 주기만 적고 갱신일이 없거나, 경로 없이 게시판에만 붙은 공표는 국민이 찾아갈 수 없습니다. 대장은 저장되지도 전송되지도 않습니다.": "Proclaim compares a prior-disclosure ledger against eight signals. It points, row by row, to what is blank or past its cycle — item and legal basis, publication cycle and last refresh, the previous publication date, owner and contact, content and as-of date, medium and format, publication path and search term, disclosure status and review. The Act requires a public institution to fix the scope, period, timing and method of disclosure in advance, announce them, and publish on that basis. A publication with a cycle but no refresh date, or a PDF on a board with no path, is one a citizen cannot reach. The ledger is neither stored nor sent.",
  "바로 판정하기": "Try the sample",
  "내 대장 넣기": "Check my own ledger",
  "판정 기준": "How it judges",
  "표본 항목": "sample items",
  "판정 신호": "signals",
  "공표 주기": "cycles",
  "전송": "sent",
  "표본 사전정보공표 대장 판정 요약": "Sample prior-disclosure ledger, verdict summary",
  "표본 · 한빛시 기록원 2026년 사전공표 대장": "Sample · Hanbit City Records, 2026 disclosure ledger",
  "12행 · 22열": "12 rows · 22 columns",
  "지적 23건": "23 findings",
  "갱신 상태 — 정상 10 · 주기 지남 2": "Refresh status — 10 within cycle, 2 past cycle",
  "주기 안": "Within cycle",
  "주기 지남": "Past cycle",
  "항목": "Item",
  "갱신·주기": "Refresh · cycle",
  "업무추진비 집행내역": "Entertainment expenses",
  "2026-12-02 · 월": "2026-12-02 · monthly",
  "정상": "Clear",
  "부서별 예산 집행현황": "Budget execution by division",
  "2025-12-31 · 분기": "2025-12-31 · quarterly",
  "세입 징수 현황": "Revenue collection",
  "2026-11-15 · 월": "2026-11-15 · monthly",
  "경로 없음": "No path",
  "다음 공표 지남": "Past due",
  "01 — 대장": "01 — Ledger",
  "항목 하나에 한 줄이면 됩니다": "One line per item is enough",
  "머리글 한 줄과 공표 항목 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 주기는 수시·월·분기·반기·연 가운데 하나로, 형태는 게시글·첨부파일·정형데이터·이미지로 적으세요. 공개 구분은 공개·부분공개·비공개입니다. 날짜는 2026-11-30처럼 적으면 됩니다. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per published item. Commas and tabs both work, and a table copied from Excel pastes straight in. Write the cycle as as-needed, monthly, quarterly, half-yearly or annual; the format as a post, an attachment, structured data or an image; the disclosure status as open, partial or closed. Dates can be written as 2026-11-30. The ledger is read inside the browser only.",
  "사전정보공표 대장": "Prior-disclosure ledger",
  "대장 파일 고르기": "Choose a ledger file",
  "표본 — 경로와 이력이 비어 있는 대장": "Sample — a ledger with paths and history missing",
  "표본 — 여덟 신호를 채운 대장": "Sample — a ledger that fills all eight signals",
  "판정하기": "Judge",
  "비우기": "Clear",
  "머리글 예 — 공표번호, 항목명, 분류, 근거, 주기, 최근갱신, 다음공표, 이전공표, 담당부서, 담당자, 연락처, 내용, 기준일, 매체, 주소, 형태, 검색어, 공개구분, 제한근거, 검토일, 승인자, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — disclosure no, item, category, basis, cycle, last published, next due, previous, department, officer, contact, content, as of, medium, path, format, search term, disclosure, exception basis, reviewed, approved by, note. Similar column names are recognised; missing ones are skipped.",
  "02 — 판정": "02 — Verdict",
  "국민이 이 항목을 찾아갈 수 있는가": "Can a citizen reach this item?",
  "여덟 신호는 각각 다른 질문을 합니다. 항목·식별은 무엇을 어떤 근거로 공표하는지 찾을 수 있는가, 주기·시기는 정한 주기를 지켰는가, 갱신·이력은 이전 공표와 이번 갱신 사이가 벌어지지 않았는가, 담당·연락은 물을 곳이 있는가, 내용·기준일은 무엇이 담겼고 언제 기준인지 아는가, 매체·형태는 내려받아 쓸 수 있는가, 경로·검색은 국민이 실제로 닿을 수 있는가, 제한·검토는 비공개 근거와 검토 기록이 있는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "The eight signals ask different questions. Item and identity: can you tell what is published and on what basis? Cycle and timing: was the stated cycle kept? Refresh history: did the gap between publications widen? Owner and contact: is there somewhere to ask? Content and as-of: is it clear what the item holds and when it was measured? Medium and format: can it be downloaded and used? Path and findability: can a citizen actually reach it? Restriction and review: is the basis for any restriction and the review on record? Each signal loses points in proportion to the rows that fail it.",
  "대장 점수": "Ledger score",
  "높음": "High",
  "보통": "Medium",
  "낮음": "Low",
  "여덟 신호": "Eight signals",
  "발견한 것": "What was found",
  "심각도 필터": "Severity filter",
  "전체": "All",
  "03 — 항목별": "03 — By item",
  "어느 항목부터 다시 볼까": "Which item to look at first",
  "막대 하나가 공표 항목 하나이고, 길이는 그 행에 항목·주기·이력·담당·내용·매체·경로·검토가 얼마나 붙었는지입니다. 점수가 낮은 행은 “국민이 찾아갈 수 없거나 지난 정보를 보여 주는 항목”입니다. 경로가 없는 행과 주기를 넘긴 행부터 채우면 이번 달에 올릴 목록과 다음 분기에 올릴 목록을 나눌 수 있습니다.": "One bar is one published item; its length is how much of item, cycle, history, owner, content, medium, path and review that row carries. A low row is an item a citizen cannot reach, or one showing stale information. Filling the rows without a path and the rows past their cycle first splits this month's list from next quarter's.",
  "행별 완성도": "Row completeness",
  "90점 이상": "90 or above",
  "75–90점": "75–90",
  "75점 미만": "below 75",
  "항목 · 갱신 · 담당 · 경로": "Item · refresh · owner · path",
  "문제 유형 필터": "Problem type filter",
  "담당": "Owner",
  "매체·형태": "Medium · format",
  "04 — 할 일": "04 — To do",
  "이번에 바꿀 세 가지": "Three things to change this round",
  "점수를 가장 많이 잃은 신호부터 정합니다. 경로가 없는 항목에는 주소나 메뉴 경로를 달고, 주기를 넘긴 항목은 이번 달에 갱신합니다. 수치를 그림 한 장으로만 올렸다면 CSV나 게시글 표를 함께 둡니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기면, 다음 주기에 같은 자리를 반복하지 않습니다.": "Start with the signal that lost the most points. Give an item without a path an address or menu path; refresh what is past its cycle this month. Where figures went up as a single picture, put a CSV or a table in the post beside it. Run the same ledger again after the fixes and keep the movement in score and findings, and the same blanks will not come back next cycle.",
  "확인 목록": "Checklist",
  "05 — 보고서": "05 — Report",
  "숫자에 조건을 붙여": "Put the conditions beside the numbers",
  "몇 개 가운데 몇 개인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 갱신·경로 보완·공개 심사를 결정하기 전에 다시 볼 자리를 정리할 뿐입니다.": "Write how many out of how many, and against which rules. This report does not appraise the officer; it lays out what to look at again before deciding on refreshes, path fixes or a disclosure review.",
  "문장 복사": "Copy text",
  "Markdown 저장": "Save Markdown",
  "TXT 저장": "Save TXT",
  "JSON 저장": "Save JSON",
  "CSV 저장": "Save CSV",
  "인쇄 · PDF": "Print · PDF",
  "06 — 기준": "06 — Rules",
  "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
  "사전공표를 기록으로 보는 이유": "Why prior disclosure is a record",
  "「공공기관의 정보공개에 관한 법률」 제7조제1항은 공공기관이 공개의 구체적 범위·주기·시기 및 방법을 미리 정해 정보통신망 등으로 알리고 그에 따라 정기적으로 공개하도록 합니다. 같은 법 시행령 제4조는 계약 정보, 재정 정보, 기관장 업무추진비, 국회 질의·감사 결과처럼 국민이 알아야 할 정보를 예시로 듭니다. 이 도구는 그 의무를 대장의 열로 옮겼습니다. 무엇을, 얼마마다, 어디에, 어떤 형태로 올렸는지가 한 행에 남아야 합니다.": "Article 7(1) of the Official Information Disclosure Act requires a public institution to fix the detailed scope, period, timing and method of disclosure in advance, announce them through information networks and publish regularly on that basis. Article 4 of its decree names the kinds of information citizens need — contract awards, financial information, the head's entertainment expenses, answers to legislative questions and audit results. This tool turns that duty into ledger columns: what is published, how often, where, and in what form has to sit on one row.",
  "주기와 갱신을 어떻게 읽는가": "How cycle and refresh are read",
  "주기는 수시·일·주·월·분기·반기·연으로 읽고, 월 1개월·분기 3개월·반기 6개월·연 12개월을 기준으로 최근 갱신일에서 얼마나 지났는지 봅니다. 주기를 넘기면 높음입니다. 수시 항목은 경과를 재지 않지만, 이전 공표일과의 간격이 주기의 두 배를 넘으면 따로 남깁니다. 다음 공표일이 기준일(2026-12-10)보다 앞서면 보통으로 표시합니다.": "The cycle is read as as-needed, daily, weekly, monthly, quarterly, half-yearly or annual, and compared with the months since the last refresh (1, 3, 6 and 12 respectively). Past the cycle is high. An as-needed item is not measured for staleness, but a gap from the previous publication longer than twice the cycle is noted. A next due date before the rule date (2026-12-10) is shown as medium.",
  "비공개·부분공개와 검토": "Restriction, partial disclosure and review",
  "부분공개나 비공개로 둔 행에는 근거 조항이 있어야 합니다. 같은 법 제9조는 비공개 대상 정보를 정하고, 같은 조 제3항·제4항은 비공개 세부 기준을 공개하고 3년마다 그 적합성을 점검하도록 합니다. 시행령 제13조는 부분 공개 시 비공개 이유와 불복 방법을 밝히도록 합니다. 그래서 이 도구는 제한근거·검토일·게시 승인자를 함께 봅니다. 대장의 글자와 날짜만 세며, 공개 여부를 결정하지 않습니다.": "A row kept partial or closed needs a clause behind it. Article 9 of the Act sets out the categories that may be withheld, and its paragraphs 3 and 4 require the institution to publish its detailed non-disclosure criteria and review their fitness every three years. Article 13 of the decree requires the reason for withholding and the way to appeal to be stated when a record is released in part. So this tool reads the exception basis, the review date and who signed off. It counts words and dates; it does not decide disclosure.",
  "낮은 점수는 “이 항목을 국민이 찾아서 쓸 수 있는지 다시 보라”는 뜻입니다. 기관마다 공표 항목과 주기가 달라 해당하지 않는 열이 있을 수 있습니다. 그때는 그 열을 빼고 기관의 기준으로 다시 보아야 합니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “look again at whether a citizen can find and use this item”. Institutions differ in what they publish and how often, so some columns may not apply; drop those and judge against your own rules. This page is not an audit or a staff appraisal.",
  "사전정보공표 대장을 여덟 신호와 견주어, 주기·갱신·담당·내용·매체·경로·검색어·비공개 근거의 빈 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares a prior-disclosure ledger against eight signals and points, row by row, to blanks in cycle, refresh, owner, content, medium, path, search term and the basis for withholding. The ledger is neither stored nor sent anywhere.",
  "바닥글 링크": "Footer links",
  "GitHub 저장소": "GitHub repository",
  "사용 안내": "Guide",
  "MIT 라이선스": "MIT licence",
  "만든 사람": "Made by",
  "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
  "버전": "Version",
  "· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Proclaim — published, but can anyone find it?";
  var META_EN = {"og:locale": "en_US", "og:title": "Published — but can anyone find it?", "og:description": "A cycle with no refresh date, a PDF on a board with no path. A prior-disclosure ledger's blanks, row by row. Never sent.", "twitter:title": "Proclaim — published, but can anyone find it?", "twitter:description": "A cycle with no refresh date, a PDF on a board with no path. A prior-disclosure ledger's blanks, row by row. Never sent."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
