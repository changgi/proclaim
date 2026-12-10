/*!
 * samples.js — Proclaim 표본 두 벌(KO/EN).
 *  · bad   : 주기가 지났거나 경로·검색어가 빠진, 사무실에서 흔한 모양
 *  · clean : 같은 항목을 여덟 신호에 맞게 채운 모양
 * 값은 모두 가상의 기관(한빛시 기록원) 것이다.
 */

const HEAD_KO = "공표번호,항목명,분류,근거,주기,최근갱신,다음공표,이전공표,담당부서,담당자,연락처,내용,기준일,매체,주소,형태,검색어,공개구분,제한근거,검토일,승인자,비고";
const HEAD_EN = "Disclosure no,Item,Category,Legal basis,Cycle,Last published,Next due,Previous,Department,Officer,Contact,Content,As of,Medium,Path,Format,Search term,Disclosure,Exception basis,Reviewed,Approved by,Note";

const BAD_KO = [
  HEAD_KO,
  "P-01,업무추진비 집행내역,예산,정보공개법 제7조·시행령 제4조,월,2026-12-02,2027-01-02,2026-11-02,운영지원과,김서연,02-720-1103,기관장·부서장 업무추진비 집행 내역(월별),2026-11-30,누리집,/open/budget/travel,정형데이터(CSV),업무추진비,공개,-,2026-12-03,박준호,",
  "P-02,계약정보(입찰·낙찰),계약,정보공개법 제7조·국가계약법 시행령,수시,2026-11-18,2027-01-18,2026-04-02,재정과,이도현,02-720-1188,1억원 이상 계약의 낙찰 심사기준과 결과,2026-11-18,누리집,,첨부파일(PDF),,공개,-,2026-11-19,이도현,",
  "P-03,부서별 예산 집행현황,예산,정보공개법 제7조,분기,2025-12-31,2026-03-31,2025-09-30,기획과,,02-720-1120,부서별 세출 예산 집행률과 불용액,2025-12-31,누리집,/open/budget/dept,첨부파일(XLSX),예산집행,공개,-,2025-11-20,,",
  "P-04,인사·채용 공고,인사,정보공개법 제7조·공무원임용령,수시,2026-11-20,2027-01-20,2026-08-14,인사과,최민지,02-720-1155,신규 채용·전보 공고와 최종 합격자 명단,2026-11-20,누리집·게시판,/news/jobs,게시글,채용,공개,-,2026-11-21,박준호,",
  "P-05,기관장 일정,기관운영,정보공개법 제7조·시행령 제4조,월,2026-12-01,2027-01-01,2026-11-01,운영지원과,정해원,02-720-1107,기관장 주요 일정(월별),2026-11-30,누리집,/open/schedule,정형데이터(CSV),기관장일정,공개,-,2026-12-02,박준호,",
  "P-06,고객 만족도 조사 결과,성과,정보공개법 제7조,연,2025-06-30,2026-06-30,2024-06-30,성과관리과,윤가람,02-720-1132,,2024-12-31,누리집,/open/performance/csi,첨부파일(PDF),만족도,공개,-,,윤가람,",
  "P-07,하도급·수의계약 내역,계약,지방계약법 시행령 제31조,월,2026-11-28,2026-12-28,,재정과,이도현,02-720-1188,수의계약 및 하도급 계약 내역(월별),2026-11-28,누리집,/open/contract/private,정형데이터(CSV),수의계약,공개,-,2026-11-29,조은비,",
  "P-08,국정감사 지적사항과 조치,감사,정보공개법 제7조·시행령 제4조,수시,2026-10-12,2027-01-31,2025-11-03,기획과,,,국정감사 지적사항과 부서별 조치 결과,2026-10-12,누리집,/open/audit/national,첨부파일(PDF),국정감사,공개,-,2026-10-12,박준호,",
  "P-09,개인정보 처리방침,개인정보,개인정보보호법 제30조·정보공개법 제7조,수시,2026-11-02,2027-01-02,2026-07-01,정보보호팀,서지우,02-720-1190,개인정보 처리방침 전문과 개정 이력,2026-11-02,누리집,/privacy,게시글,개인정보처리방침,공개,-,2026-11-03,조은비,",
  "P-10,기록물 공개 재분류 결과,기록,공공기록물법 제35조,연,2026-02-27,2027-02-27,2027-01-31,기록관리과,한지훈,내선 214,공개 재분류 심사 결과와 공개 전환 기록물 목록,2026-04-30,누리집,/records/open,이미지(스캔),공개재분류,부분공개,,2026-03-02,박준호,",
  "P-11,세입 징수 현황,재정,지방재정법 제60조,월,2026-11-15,2026-12-15,2025-10-15,재정과,이도현,02-720-1188,,,게시판,,게시글,,,-,,2024-11-01,조은비,",
  "P-04,민원 접수·처리 현황,민원,정보공개법 제7조,분기,2026-10-10,2027-01-10,2026-07-08,민원과,배수현,02-720-1144,민원 접수·처리·이송 현황,2026-09-30,,/open/civil,,민원처리,공개,-,2026-10-11,박준호,",
].join("\n");

const CLEAN_KO = [
  HEAD_KO,
  "P-01,업무추진비 집행내역,예산,정보공개법 제7조·시행령 제4조,월,2026-12-02,2027-01-02,2026-11-02,운영지원과,김서연,02-720-1103,기관장·부서장 업무추진비 집행 내역(월별),2026-11-30,누리집,/open/budget/travel,정형데이터(CSV),업무추진비,공개,-,2026-12-03,박준호,",
  "P-02,계약정보(입찰·낙찰),계약,정보공개법 제7조·국가계약법 시행령,수시,2026-11-18,2027-01-18,2026-04-02,재정과,이도현,02-720-1188,1억원 이상 계약의 낙찰 심사기준과 결과,2026-11-18,누리집,/open/contract/bid,정형데이터(CSV),입찰낙찰,공개,-,2026-11-19,이도현,",
  "P-03,부서별 예산 집행현황,예산,정보공개법 제7조,분기,2026-10-05,2027-01-05,2026-07-04,기획과,장미르,02-720-1120,부서별 세출 예산 집행률과 불용액,2026-09-30,누리집,/open/budget/dept,정형데이터(XLSX),예산집행,공개,-,2026-10-06,박준호,",
  "P-04,인사·채용 공고,인사,정보공개법 제7조·공무원임용령,수시,2026-11-20,2027-01-20,2026-08-14,인사과,최민지,02-720-1155,신규 채용·전보 공고와 최종 합격자 명단,2026-11-20,누리집·게시판,/news/jobs,게시글,채용,공개,-,2026-11-21,박준호,",
  "P-05,기관장 일정,기관운영,정보공개법 제7조·시행령 제4조,월,2026-12-01,2027-01-01,2026-11-01,운영지원과,정해원,02-720-1107,기관장 주요 일정(월별),2026-11-30,누리집,/open/schedule,정형데이터(CSV),기관장일정,공개,-,2026-12-02,박준호,",
  "P-06,고객 만족도 조사 결과,성과,정보공개법 제7조,연,2026-06-25,2027-06-25,2025-06-20,성과관리과,윤가람,02-720-1132,2025년 고객 만족도 조사 결과와 개선 계획,2026-06-20,누리집,/open/performance/csi,정형데이터(CSV),만족도,공개,-,2026-06-26,윤가람,",
  "P-07,하도급·수의계약 내역,계약,지방계약법 시행령 제31조,월,2026-11-28,2026-12-28,2026-10-28,재정과,이도현,02-720-1188,수의계약 및 하도급 계약 내역(월별),2026-11-28,누리집,/open/contract/private,정형데이터(CSV),수의계약,공개,-,2026-11-29,조은비,",
  "P-08,국정감사 지적사항과 조치,감사,정보공개법 제7조·시행령 제4조,수시,2026-10-12,2027-01-31,2025-11-03,기획과,노유진,02-720-1114,국정감사 지적사항과 부서별 조치 결과,2026-10-12,누리집,/open/audit/national,첨부파일(PDF),국정감사,공개,-,2026-10-12,박준호,",
  "P-09,개인정보 처리방침,개인정보,개인정보보호법 제30조·정보공개법 제7조,수시,2026-11-02,2027-01-02,2026-07-01,정보보호팀,서지우,02-720-1190,개인정보 처리방침 전문과 개정 이력,2026-11-02,누리집,/privacy,게시글,개인정보처리방침,공개,-,2026-11-03,조은비,",
  "P-10,기록물 공개 재분류 결과,기록,공공기록물법 제35조,연,2026-02-27,2027-02-27,2025-01-31,기록관리과,한지훈,02-720-1171,공개 재분류 심사 결과와 공개 전환 기록물 목록,2026-02-27,누리집,/records/open,정형데이터(CSV),공개재분류,부분공개,공공기록물법 제35조제2항,2026-03-02,박준호,",
  "P-11,세입 징수 현황,재정,지방재정법 제60조,월,2026-11-15,2026-12-15,2026-10-15,재정과,이도현,02-720-1188,월별 세입 징수액과 체납 현황,2026-11-10,누리집,/open/budget/revenue,정형데이터(CSV),세입징수,공개,-,2026-11-16,조은비,",
  "P-12,민원 접수·처리 현황,민원,정보공개법 제7조,분기,2026-10-10,2027-01-10,2026-07-08,민원과,배수현,02-720-1144,민원 접수·처리·이송 현황,2026-09-30,누리집,/open/civil,정형데이터(CSV),민원처리,공개,-,2026-10-11,박준호,",
].join("\n");

const BAD_EN = [
  HEAD_EN,
  "P-01,Official entertainment expenses,Finance,\"Disclosure Act art. 7, Decree art. 4\",Monthly,2026-12-02,2027-01-02,2026-11-02,Operations,Kim Seoyeon,+82-2-720-1103,Monthly entertainment spending of the head and division chiefs,2026-11-30,Website,/open/budget/travel,Structured data (CSV),entertainment,Open,-,2026-12-03,Park Junho,",
  "P-02,Contract awards,Procurement,\"Disclosure Act art. 7, state contract decree\",As needed,2026-11-18,2027-01-18,2026-04-02,Finance,Lee Dohyeon,+82-2-720-1188,Evaluation criteria and awards above KRW 100 million,2026-11-18,Website,,Attached file (PDF),,Open,-,2026-11-19,Lee Dohyeon,",
  "P-03,Budget execution by division,Finance,Disclosure Act art. 7,Quarterly,2025-12-31,2026-03-31,2025-09-30,Planning,,+82-2-720-1120,Execution rate and unspent balance by division,2025-12-31,Website,/open/budget/dept,Attached file (XLSX),budget execution,Open,-,2025-11-20,,",
  "P-04,Recruitment notices,Personnel,\"Disclosure Act art. 7, appointment decree\",As needed,2026-11-20,2027-01-20,2026-08-14,Personnel,Choi Minji,+82-2-720-1155,Recruitment and transfer notices with final lists,2026-11-20,Website and board,/news/jobs,Web post,recruitment,Open,-,2026-11-21,Park Junho,",
  "P-05,Head's schedule,Institution,\"Disclosure Act art. 7, Decree art. 4\",Monthly,2026-12-01,2027-01-01,2026-11-01,Operations,Jeong Haewon,+82-2-720-1107,Monthly schedule of the head,2026-11-30,Website,/open/schedule,Structured data (CSV),head schedule,Open,-,2026-12-02,Park Junho,",
  "P-06,Citizen satisfaction survey,Performance,Disclosure Act art. 7,Annual,2025-06-30,2026-06-30,2024-06-30,Performance,Yoon Garam,+82-2-720-1132,,2024-12-31,Website,/open/performance/csi,Attached file (PDF),satisfaction,Open,-,,Yoon Garam,",
  "P-07,Subcontract and direct contracts,Procurement,Local contract decree art. 31,Monthly,2026-11-28,2026-12-28,,Finance,Lee Dohyeon,+82-2-720-1188,Monthly direct and subcontract awards,2026-11-28,Website,/open/contract/private,Structured data (CSV),direct contract,Open,-,2026-11-29,Cho Eunbi,",
  "P-08,Audit findings and follow-up,Audit,\"Disclosure Act art. 7, Decree art. 4\",As needed,2026-10-12,2027-01-31,2025-11-03,Planning,,,Legislative audit findings and division follow-up,2026-10-12,Website,/open/audit/national,Attached file (PDF),legislative audit,Open,-,2026-10-12,Park Junho,",
  "P-09,Privacy policy,Privacy,\"Privacy Act art. 30, Disclosure Act art. 7\",As needed,2026-11-02,2027-01-02,2026-07-01,Information security,Seo Jiwoo,+82-2-720-1190,Full privacy policy with revision history,2026-11-02,Website,/privacy,Web post,privacy policy,Open,-,2026-11-03,Cho Eunbi,",
  "P-10,Declassification review results,Records,Public Records Act art. 35,Annual,2026-02-27,2027-02-27,2027-01-31,Records,Mae Hanjihun,ext. 214,Review results and records opened to the public,2026-04-30,Website,/records/open,Image (scan),declassification,Partial,,2026-03-02,Park Junho,",
  "P-11,Revenue collection,Finance,Local Finance Act art. 60,Monthly,2026-11-15,2026-12-15,2025-10-15,Finance,Lee Dohyeon,+82-2-720-1188,,,Board,,Web post,,,-,,2024-11-01,Cho Eunbi,",
  "P-04,Civil complaint handling,Service,Disclosure Act art. 7,Quarterly,2026-10-10,2027-01-10,2026-07-08,Civil service,Bae Suhyeon,+82-2-720-1144,Complaints received and transferred,2026-09-30,,/open/civil,,complaints,Open,-,2026-10-11,Park Junho,",
].join("\n");

const CLEAN_EN = [
  HEAD_EN,
  "P-01,Official entertainment expenses,Finance,\"Disclosure Act art. 7, Decree art. 4\",Monthly,2026-12-02,2027-01-02,2026-11-02,Operations,Kim Seoyeon,+82-2-720-1103,Monthly entertainment spending of the head and division chiefs,2026-11-30,Website,/open/budget/travel,Structured data (CSV),entertainment,Open,-,2026-12-03,Park Junho,",
  "P-02,Contract awards,Procurement,\"Disclosure Act art. 7, state contract decree\",As needed,2026-11-18,2027-01-18,2026-04-02,Finance,Lee Dohyeon,+82-2-720-1188,Evaluation criteria and awards above KRW 100 million,2026-11-18,Website,/open/contract/bid,Structured data (CSV),contract award,Open,-,2026-11-19,Lee Dohyeon,",
  "P-03,Budget execution by division,Finance,Disclosure Act art. 7,Quarterly,2026-10-05,2027-01-05,2026-07-04,Planning,Jang Mireu,+82-2-720-1120,Execution rate and unspent balance by division,2026-09-30,Website,/open/budget/dept,Structured data (XLSX),budget execution,Open,-,2026-10-06,Park Junho,",
  "P-04,Recruitment notices,Personnel,\"Disclosure Act art. 7, appointment decree\",As needed,2026-11-20,2027-01-20,2026-08-14,Personnel,Choi Minji,+82-2-720-1155,Recruitment and transfer notices with final lists,2026-11-20,Website and board,/news/jobs,Web post,recruitment,Open,-,2026-11-21,Park Junho,",
  "P-05,Head's schedule,Institution,\"Disclosure Act art. 7, Decree art. 4\",Monthly,2026-12-01,2027-01-01,2026-11-01,Operations,Jeong Haewon,+82-2-720-1107,Monthly schedule of the head,2026-11-30,Website,/open/schedule,Structured data (CSV),head schedule,Open,-,2026-12-02,Park Junho,",
  "P-06,Citizen satisfaction survey,Performance,Disclosure Act art. 7,Annual,2026-06-25,2027-06-25,2025-06-20,Performance,Yoon Garam,+82-2-720-1132,2025 survey results with an improvement plan,2026-06-20,Website,/open/performance/csi,Structured data (CSV),satisfaction,Open,-,2026-06-26,Yoon Garam,",
  "P-07,Subcontract and direct contracts,Procurement,Local contract decree art. 31,Monthly,2026-11-28,2026-12-28,2026-10-28,Finance,Lee Dohyeon,+82-2-720-1188,Monthly direct and subcontract awards,2026-11-28,Website,/open/contract/private,Structured data (CSV),direct contract,Open,-,2026-11-29,Cho Eunbi,",
  "P-08,Audit findings and follow-up,Audit,\"Disclosure Act art. 7, Decree art. 4\",As needed,2026-10-12,2027-01-31,2025-11-03,Planning,Noh Yujin,+82-2-720-1114,Legislative audit findings and division follow-up,2026-10-12,Website,/open/audit/national,Attached file (PDF),legislative audit,Open,-,2026-10-12,Park Junho,",
  "P-09,Privacy policy,Privacy,\"Privacy Act art. 30, Disclosure Act art. 7\",As needed,2026-11-02,2027-01-02,2026-07-01,Information security,Seo Jiwoo,+82-2-720-1190,Full privacy policy with revision history,2026-11-02,Website,/privacy,Web post,privacy policy,Open,-,2026-11-03,Cho Eunbi,",
  "P-10,Declassification review results,Records,Public Records Act art. 35,Annual,2026-02-27,2027-02-27,2025-01-31,Records,Mae Hanjihun,+82-2-720-1171,Review results and records opened to the public,2026-02-27,Website,/records/open,Structured data (CSV),declassification,Partial,Public Records Act art. 35(2),2026-03-02,Park Junho,",
  "P-11,Revenue collection,Finance,Local Finance Act art. 60,Monthly,2026-11-15,2026-12-15,2026-10-15,Finance,Lee Dohyeon,+82-2-720-1188,Monthly revenue collected and arrears,2026-11-10,Website,/open/budget/revenue,Structured data (CSV),revenue,Open,-,2026-11-16,Cho Eunbi,",
  "P-12,Civil complaint handling,Service,Disclosure Act art. 7,Quarterly,2026-10-10,2027-01-10,2026-07-08,Civil service,Bae Suhyeon,+82-2-720-1144,\"Complaints received, handled and transferred\",2026-09-30,Website,/open/civil,Structured data (CSV),complaints,Open,-,2026-10-11,Park Junho,",
].join("\n");

export const SAMPLE_BAD_KO = BAD_KO + "\n";
export const SAMPLE_CLEAN_KO = CLEAN_KO + "\n";
export const SAMPLE_BAD_EN = BAD_EN + "\n";
export const SAMPLE_CLEAN_EN = CLEAN_EN + "\n";

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}
