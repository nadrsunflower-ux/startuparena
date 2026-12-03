/**
 * 모든 사업 수치는 「스타트업아레나_IR_피치덱_v2」 PDF 값을 그대로 씁니다.
 * 캐릭터·팀·참가자 이름은 데모 사이트(startup-arena-demo.vercel.app)의 시연용 가상 데이터입니다.
 */

export const LINKS = {
  demo: 'https://startup-arena-demo.vercel.app/camp/camp-nuri-2026a/join',
  demoShort: 'startup-arena-demo.vercel.app',
  live: 'https://arena-production-7731.up.railway.app/join',
  liveShort: 'arena-production-7731.up.railway.app',
};

/* ───────────── 캐릭터 (32종 = 16유형 × 확신형 A / 탐색형 X) ───────────── */

export type TypeCode =
  | 'RMDG' | 'RMDS' | 'RMCG' | 'RMCS'
  | 'RTDG' | 'RTDS' | 'RTCG' | 'RTCS'
  | 'PMDG' | 'PMDS' | 'PMCG' | 'PMCS'
  | 'PTDG' | 'PTDS' | 'PTCG' | 'PTCS';
export type CharCode = `${TypeCode}-${'A' | 'X'}`;

export const TYPES: Record<TypeCode, { name: string; animal: string }> = {
  RMDG: { name: '불도저 정복자', animal: '코뿔소' },
  RMDS: { name: '골목 상권 사장님', animal: '고양이' },
  RMCG: { name: '판 벌이는 흥행사', animal: '앵무새' },
  RMCS: { name: '장사꾼 형제단', animal: '미어캣' },
  RTDG: { name: '차고 발명가', animal: '문어' },
  RTDS: { name: '장인 대장장이', animal: '곰' },
  RTCG: { name: '해커톤 중독자', animal: '너구리' },
  RTCS: { name: '동네 공방장', animal: '비버' },
  PMDG: { name: '제국 설계자', animal: '코끼리' },
  PMDS: { name: '프랜차이즈 본부장', animal: '꿀벌' },
  PMCG: { name: '연합 사령관', animal: '기러기' },
  PMCS: { name: '동업 경리부장', animal: '거북' },
  PTDG: { name: '딥테크 교수', animal: '고래' },
  PTDS: { name: '정밀 시계공', animal: '달팽이' },
  PTCG: { name: '오픈소스 재단장', animal: '벌새' },
  PTCS: { name: '연구소 살림꾼', animal: '개미' },
};

export const AXES = [
  { key: 'exec', title: '실행', minus: 'R 돌파형', plus: 'P 설계형' },
  { key: 'focus', title: '초점', minus: 'M 시장형', plus: 'T 기술형' },
  { key: 'decide', title: '결정', minus: 'D 지휘형', plus: 'C 합의형' },
  { key: 'scale', title: '규모', minus: 'G 확장형', plus: 'S 안정형' },
] as const;

export const VARIANT = { A: '확신형', X: '탐색형' } as const;
export const ROLES = ['CEO', 'CTO', 'CMO', 'COO', 'CFO', 'CPO'] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_DESC: Record<Role, string> = {
  CEO: '총괄·자금·대외',
  CTO: '기술·개발',
  CMO: '마케팅·브랜드',
  COO: '운영·실행',
  CFO: '재무·수익',
  CPO: '제품·디자인',
};

export const charSrc = (code: CharCode) => `/characters/${code}.webp`;
export const typeOf = (code: CharCode) => TYPES[code.slice(0, 4) as TypeCode];
export const charLabel = (code: CharCode) => {
  const t = typeOf(code);
  return `${t.animal} · ${VARIANT[code.slice(5) as 'A' | 'X']}`;
};

/* ───────────── 시연용 캠프 (5팀 × 6명) ───────────── */

export type Person = { id: string; name: string; code: CharCode; role: Role; team: number; interest: string; me?: boolean };

export const TEAMS = [
  { no: 1, name: '새벽 반찬단', color: '#f97316' },
  { no: 2, name: '복도 끝 스튜디오', color: '#d946ef' },
  { no: 3, name: '이사철 두더지', color: '#06b6d4' },
  { no: 4, name: '손끝 보건소', color: '#8b5cf6' },
  { no: 5, name: '동네 시험장', color: '#65a30d' },
];

export const PEOPLE: Person[] = [
  { id: 't1-1', name: '김서준', code: 'RMDS-A', role: 'CEO', team: 1, interest: 'F&B' },
  { id: 't1-2', name: '최지안', code: 'PMDS-A', role: 'COO', team: 1, interest: 'F&B' },
  { id: 't1-3', name: '윤하늘', code: 'RTDS-X', role: 'CTO', team: 1, interest: '커머스' },
  { id: 't1-4', name: '문예린', code: 'RMCG-A', role: 'CMO', team: 1, interest: 'F&B' },
  { id: 't1-5', name: '배준호', code: 'PMCS-X', role: 'CFO', team: 1, interest: '커머스' },
  { id: 't1-6', name: '신다은', code: 'RTCS-A', role: 'CPO', team: 1, interest: 'F&B' },
  { id: 't2-1', name: '한지호', code: 'RMCG-X', role: 'CMO', team: 2, interest: '콘텐츠' },
  { id: 't2-2', name: '송민서', code: 'PTCG-A', role: 'CTO', team: 2, interest: '플랫폼' },
  { id: 't2-3', name: '임채원', code: 'RMCS-A', role: 'CEO', team: 2, interest: '콘텐츠' },
  { id: 't2-4', name: '고은채', code: 'PTCS-X', role: 'COO', team: 2, interest: '에듀테크' },
  { id: 't2-5', name: '류시우', code: 'PMDG-X', role: 'CPO', team: 2, interest: '콘텐츠' },
  { id: 't2-6', name: '강나래', code: 'PMCS-A', role: 'CFO', team: 2, interest: '플랫폼' },
  { id: 't3-1', name: '강도윤', code: 'RMDG-A', role: 'CEO', team: 3, interest: '환경' },
  { id: 't3-2', name: '박서연', code: 'PTDS-A', role: 'CTO', team: 3, interest: '플랫폼' },
  { id: 't3-3', name: '이하람', code: 'RMCG-X', role: 'CMO', team: 3, interest: '환경' },
  { id: 't3-4', name: '발표자', code: 'PMCG-X', role: 'COO', team: 3, interest: '환경', me: true },
  { id: 't3-5', name: '정민재', code: 'PMCS-A', role: 'CFO', team: 3, interest: '플랫폼' },
  { id: 't3-6', name: '오유진', code: 'RTCS-X', role: 'CPO', team: 3, interest: '환경' },
  { id: 't4-1', name: '장우진', code: 'RTDG-A', role: 'CTO', team: 4, interest: '헬스' },
  { id: 't4-2', name: '서예나', code: 'PMDG-A', role: 'CEO', team: 4, interest: '헬스' },
  { id: 't4-3', name: '홍태양', code: 'RMCS-X', role: 'CMO', team: 4, interest: '헬스' },
  { id: 't4-4', name: '남지율', code: 'PTDS-X', role: 'CPO', team: 4, interest: 'AI' },
  { id: 't4-5', name: '조하윤', code: 'PTCG-X', role: 'CFO', team: 4, interest: '헬스' },
  { id: 't4-6', name: '백승민', code: 'RTCG-A', role: 'COO', team: 4, interest: 'AI' },
  { id: 't5-1', name: '이도현', code: 'PTDG-X', role: 'CEO', team: 5, interest: '에듀테크' },
  { id: 't5-2', name: '정수아', code: 'PTCS-A', role: 'CPO', team: 5, interest: '에듀테크' },
  { id: 't5-3', name: '권민혁', code: 'PTDG-A', role: 'CTO', team: 5, interest: 'AI' },
  { id: 't5-4', name: '오서윤', code: 'RMCG-A', role: 'CMO', team: 5, interest: '에듀테크' },
  { id: 't5-5', name: '유재이', code: 'RTDS-A', role: 'CFO', team: 5, interest: 'AI' },
  { id: 't5-6', name: '차은우', code: 'RMDS-X', role: 'COO', team: 5, interest: '에듀테크' },
];

export const teamMembers = (no: number) => PEOPLE.filter((p) => p.team === no);

/* 최종 리더보드 (PDF 표지·4쪽 화면 값) */
export const LEADERBOARD = [
  { team: 5, score: 78.4 },
  { team: 3, score: 74.1 },
  { team: 1, score: 71.2 },
  { team: 4, score: 66.0 },
  { team: 2, score: 59.5 },
];

/* 캠프 하루 (데모 캠프 시간표) */
export const CAMP_DAY = [
  { code: 'S0', label: '입장·프로필·성향 검사', min: 25 },
  { code: 'S1', label: '팀 매칭·우리 팀 만나기', min: 20 },
  { code: 'S2–S11', label: '워크시트 10단계', min: 265 },
  { code: 'S12', label: '슬라이드·소개 영상', min: 30 },
  { code: 'S13', label: '발표·리더보드', min: 20 },
];

/* 워크시트 10단계 (S2–S11) */
export const STEPS = [
  { code: 'S2', name: '아이템 카테고리', short: '관심 분야', artifact: '선정 이유' },
  { code: 'S3', name: '문제 탐색·문제 정의', short: '문제 찾기', artifact: '문제 정의서' },
  { code: 'S4', name: '솔루션 정의·평가', short: '해결 방법', artifact: '해결책 카드' },
  { code: 'S5', name: '경쟁사 리서치·차별성', short: '경쟁사 비교', artifact: '차별성 표' },
  { code: 'S6', name: '목표 고객·페르소나·시장', short: '고객·시장', artifact: '페르소나·TAM/SAM/SOM' },
  { code: 'S7', name: '아이템 고도화', short: '아이템 고도화', artifact: '고도화 문장' },
  { code: 'S8', name: '비즈니스 모델·확장 전략', short: '사업 모델', artifact: 'BM 도식' },
  { code: 'S9', name: '제품 구현 시각화', short: '제품 화면', artifact: '제품 화면' },
  { code: 'S10', name: '마케팅·영업 전략', short: '마케팅·영업', artifact: '채널 플레이북' },
  { code: 'S11', name: '팀·협력망', short: '팀·협력망', artifact: '팀 프로필' },
];

/* ───────────── 사업 수치 (PDF) ───────────── */

export const MARKET = {
  contract: { unit: 2000, tam: 129, sam: 14 }, // 운영 중 계약 단가(만 원/회)
  proposal: { unit: 1000, tam: 64, sam: 7 }, // 외부 제안서 단가
  som: 5.4,
  schools: 322,
  rise: 35,
};

export const PRICE = {
  annualPackage: 4000, // 만 원 / 대학 / 연 (캠프 2회)
  singleCamp: 2000, // 만 원 / 회
  basic: 50, // 만 원 / 월
  pro: 100, // 만 원 / 월
  token: 3000, // 원 / 참가자
  marginConsign: 0.55,
  marginSub: 0.8,
};

export const REVENUE_PLAN = [
  { year: 2027, total: 1.8, consign: 1.6, sub: 0.2, token: 0.04, note: '위탁 8회 1.6억 + 구독 0.2억 + AI 토큰 0.04억' },
  { year: 2028, total: 4.3, consign: 2.4, sub: 1.5, token: 0.36, note: '위탁 12회 2.4억 + 구독 1.5억 + AI 토큰 0.36억' },
  { year: 2029, total: 5.4, consign: 2.8, sub: 2.1, token: 0.5, note: '위탁 7개교 2.8억 + 구독 35명 2.1억 + AI 토큰 0.5억' },
];

export const FUNDING = {
  need: 1.2,
  opex: 2.85,
  grossProfit: 2.2,
  buffer: 0.5,
  opexMix: [
    { label: '인건비', value: 2.44, pct: 86, color: '#2b4bff' },
    { label: '서버·AI', value: 0.18, pct: 6, color: '#ffd400' },
    { label: '영업·법무', value: 0.23, pct: 8, color: '#17150f' },
  ],
};
