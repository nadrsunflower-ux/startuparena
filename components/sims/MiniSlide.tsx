'use client';

import { Avatar } from '@/components/ui/Avatar';
import { teamMembers } from '@/lib/data';

/* 학생 팀(두더지 창고)의 발표 덱. 960×540 기준으로 그리고 바깥에서 축소합니다. */

export type DeckTheme = {
  id: string;
  name: string;
  bg: string;
  fg: string;
  sub: string;
  accent: string;
  accent2: string;
  card: string;
  coverBg: string;
  coverFg: string;
  serif?: boolean;
  swatch: string[];
};

export const THEMES: DeckTheme[] = [
  { id: 'arena', name: '아레나', bg: '#ffffff', fg: '#17150f', sub: '#6b655a', accent: '#2b4bff', accent2: '#ffd400', card: '#f3f1ec', coverBg: '#17150f', coverFg: '#ffffff', swatch: ['#17150f', '#2b4bff', '#ffffff', '#ffd400'] },
  { id: 'news', name: '신문', bg: '#f4efe4', fg: '#1a1a1a', sub: '#5c574d', accent: '#c8102e', accent2: '#1a1a1a', card: '#e9e1d1', coverBg: '#f4efe4', coverFg: '#1a1a1a', serif: true, swatch: ['#f4efe4', '#1a1a1a', '#c8102e', '#d8b24a'] },
  { id: 'scrap', name: '스크랩', bg: '#fbf6ea', fg: '#3a2e1f', sub: '#7a6a55', accent: '#e07b39', accent2: '#f2c14e', card: '#f2e6cc', coverBg: '#f2e6cc', coverFg: '#3a2e1f', swatch: ['#e9dcc0', '#fbf6ea', '#e07b39', '#f2c14e'] },
  { id: 'retro', name: '레트로', bg: '#f6efe0', fg: '#1f2a2e', sub: '#5c6b70', accent: '#0f766e', accent2: '#f59e0b', card: '#eadfca', coverBg: '#0f3b3a', coverFg: '#f6efe0', swatch: ['#f6efe0', '#0f766e', '#1f2a2e', '#f59e0b'] },
  { id: 'forest', name: '숲길', bg: '#f3f5ee', fg: '#15281c', sub: '#556b5c', accent: '#1f7a4d', accent2: '#d4a72c', card: '#e1eadb', coverBg: '#15281c', coverFg: '#f3f5ee', swatch: ['#15281c', '#1f7a4d', '#e1eadb', '#d4a72c'] },
  { id: 'pop', name: '팝', bg: '#ffffff', fg: '#111111', sub: '#555555', accent: '#e11d74', accent2: '#facc15', card: '#fff0f6', coverBg: '#e11d74', coverFg: '#ffffff', swatch: ['#e11d74', '#111111', '#facc15', '#ffffff'] },
];

export const DECK = [
  { id: 'cover', label: '표지', from: 'S7 · S11' },
  { id: 'problem', label: '문제', from: 'S3' },
  { id: 'solution', label: '해법', from: 'S4' },
  { id: 'product', label: '제품', from: 'S9' },
  { id: 'market', label: '시장', from: 'S6' },
  { id: 'compete', label: '경쟁 비교표', from: 'S5' },
  { id: 'bm', label: '비즈니스 모델', from: 'S8' },
  { id: 'marketing', label: '마케팅', from: 'S10' },
  { id: 'team', label: '팀', from: 'S11' },
  { id: 'closing', label: '마무리', from: 'S7' },
];

export function MiniSlide({ kind, theme, filled = true, scale = 1 }: { kind: string; theme: DeckTheme; filled?: boolean; scale?: number }) {
  return (
    <div className="relative overflow-hidden" style={{ width: 960 * scale, height: 540 * scale }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: 960, height: 540, transform: `scale(${scale})` }}>
        {filled ? <Body kind={kind} t={theme} /> : <Skeleton t={theme} />}
      </div>
    </div>
  );
}

function Skeleton({ t }: { t: DeckTheme }) {
  return (
    <div className="h-full w-full p-14" style={{ background: t.bg }}>
      <div className="h-6 w-40 rounded" style={{ background: t.card }} />
      <div className="mt-6 h-12 w-[70%] rounded" style={{ background: t.card }} />
      <div className="mt-3 h-12 w-[50%] rounded" style={{ background: t.card }} />
      <div className="mt-12 grid grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-40 rounded-2xl border-4 border-dashed" style={{ borderColor: t.card }} />
        ))}
      </div>
    </div>
  );
}

function Head({ t, no, title, sub }: { t: DeckTheme; no: string; title: React.ReactNode; sub?: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[17px]" style={{ color: t.sub }}>
        <span className="font-bold" style={{ color: t.accent }}>
          {no}
        </span>
        <span>이사철 두더지 · 두더지 창고</span>
      </div>
      <h3 className="mt-3 text-[44px] font-extrabold leading-[1.2] tracking-[-0.02em]" style={{ color: t.fg, fontFamily: t.serif ? 'AppleMyungjo, "Nanum Myeongjo", Batang, serif' : undefined }}>
        {title}
      </h3>
      {sub && (
        <p className="mt-2 text-[20px]" style={{ color: t.sub }}>
          {sub}
        </p>
      )}
    </div>
  );
}

function Body({ kind, t }: { kind: string; t: DeckTheme }) {
  const serif = t.serif ? { fontFamily: 'AppleMyungjo, "Nanum Myeongjo", Batang, serif' } : undefined;
  const team = teamMembers(3);
  switch (kind) {
    case 'cover':
      return (
        <div className="relative h-full w-full overflow-hidden px-16 py-14" style={{ background: t.coverBg, color: t.coverFg }}>
          {t.id === 'news' && <div className="absolute inset-x-12 top-24 h-[3px]" style={{ background: t.fg }} />}
          <div className="relative z-10 flex items-center justify-between text-[18px]">
            <span className="opacity-80">— 누리대학교 2026 가을 창업캠프</span>
            <span className="rounded-full px-3 py-0.5" style={{ background: t.coverBg, opacity: 0.9 }}>2026.12.02</span>
          </div>
          <div className="absolute -right-24 top-16 h-[460px] w-[460px] rounded-full" style={{ background: t.id === 'pop' ? t.accent2 : t.accent }} />
          <div className="absolute right-28 top-28 h-[330px] w-[170px] rotate-[8deg] rounded-[30px] border-[8px] bg-white p-3" style={{ borderColor: '#17150f' }}>
            <div className="h-3 w-16 rounded-full bg-[#17150f]" />
            <p className="mt-4 text-[14px] font-bold text-[#17150f]">수거 예약</p>
            <div className="mt-2 grid grid-cols-5 gap-1">
              {Array.from({ length: 20 }).map((_, i) => (
                <span key={i} className="h-4 rounded" style={{ background: i === 13 ? t.accent : '#eeece6' }} />
              ))}
            </div>
            <div className="mt-4 h-8 rounded-lg" style={{ background: t.accent }} />
          </div>
          <h3 className="relative mt-10 text-[92px] font-black leading-[0.98] tracking-[-0.04em]" style={serif}>
            두더지
            <br />
            창고
          </h3>
          <p className="relative mt-5 text-[26px] font-bold leading-snug">
            학기마다 버려지는 자취방
            <br />
            가전을 <span style={{ color: t.id === 'arena' ? t.accent2 : t.accent2, textDecoration: 'underline', textUnderlineOffset: 6 }}>다음 사람에게</span>
          </p>
          <div className="absolute bottom-12 left-16 flex items-center gap-5">
            <div className="flex -space-x-3">
              {team.map((m) => (
                <Avatar key={m.id} code={m.code} size={54} bg="#ffffff" />
              ))}
            </div>
            <span className="text-[22px] font-extrabold">이사철 두더지 3팀</span>
          </div>
        </div>
      );
    case 'problem':
      return (
        <div className="h-full w-full px-16 py-12" style={{ background: t.bg }}>
          <Head t={t} no="02  문제" title={<>떠나는 학생은 버리고,<br />들어오는 학생은 다시 사요</>} />
          <div className="mt-8 grid grid-cols-[300px_1fr] gap-8">
            <div className="rounded-2xl p-6" style={{ background: t.coverBg === t.bg ? t.card : t.coverBg, color: t.coverBg === t.bg ? t.fg : t.coverFg }}>
              <p className="text-[18px] opacity-80">4학년 자취생</p>
              <p className="mt-1 text-[84px] font-black leading-none" style={{ color: t.accent2 === '#1a1a1a' ? t.accent : t.accent2 }}>
                3~5<span className="text-[36px]">일</span>
              </p>
              <p className="mt-2 text-[17px] opacity-80">계약 만료 전까지 남은 시간</p>
            </div>
            <div className="space-y-3">
              {[
                ['들어오는 신입생·편입생', '냉장고 없이 첫 주를 보내요'],
                ['사려는 입주자', '냉동이 되는지 확인할 방법이 없어요'],
                ['떠나는 4학년', '무료나눔에 올려도 가져갈 사람이 안 와요'],
              ].map(([a, b]) => (
                <div key={a} className="rounded-xl px-5 py-3.5" style={{ background: t.card }}>
                  <p className="text-[17px] font-bold" style={{ color: t.accent }}>
                    {a}
                  </p>
                  <p className="text-[21px] font-semibold" style={{ color: t.fg }}>
                    {b}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    case 'solution':
      return (
        <div className="h-full w-full px-16 py-12" style={{ background: t.bg }}>
          <Head t={t} no="03  해법" title="거두고, 손보고, 놓아요" sub="수거 → 검사 → 보관 → 설치" />
          <div className="mt-10 flex items-center gap-3">
            {['수거', '검사', '보관', '설치'].map((x, i) => (
              <div key={x} className="flex items-center gap-3">
                <div className="grid h-[150px] w-[170px] place-items-center rounded-2xl text-[36px] font-black" style={{ background: i === 3 ? t.accent : t.card, color: i === 3 ? '#fff' : t.fg }}>
                  {x}
                </div>
                {i < 3 && <span className="text-[34px] font-black" style={{ color: t.accent }}>→</span>}
              </div>
            ))}
          </div>
          <p className="mt-8 text-[22px] font-semibold" style={{ color: t.fg }}>
            퇴실 3일 전 앱으로 수거 예약 · 입주일 설치와 학기 말 회수가 한 번에
          </p>
        </div>
      );
    case 'product':
      return (
        <div className="h-full w-full px-16 py-12" style={{ background: t.bg }}>
          <Head t={t} no="04  제품" title={<>퇴실자는 수거를 예약하고,<br />입주자는 세트를 골라요</>} />
          <div className="mt-6 flex justify-center gap-10">
            {['수거 예약', '세트 고르기', '설치 예약'].map((x, i) => (
              <div key={x} className="flex flex-col items-center gap-2">
                <div className="h-[230px] w-[130px] rounded-[22px] border-[6px] bg-white p-2" style={{ borderColor: t.fg }}>
                  <div className="mx-auto h-2 w-10 rounded-full" style={{ background: t.fg }} />
                  <div className="mt-3 h-16 rounded-lg" style={{ background: t.card }} />
                  <div className="mt-2 space-y-1.5">
                    {[0, 1, 2].map((k) => (
                      <div key={k} className="h-3 rounded" style={{ background: k === i ? t.accent : t.card }} />
                    ))}
                  </div>
                  <div className="mt-4 h-7 rounded-md" style={{ background: t.accent }} />
                </div>
                <span className="text-[19px] font-bold" style={{ color: t.fg }}>
                  {i + 1}. {x}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    case 'market':
      return (
        <div className="h-full w-full px-16 py-12" style={{ background: t.bg }}>
          <Head t={t} no="05  시장" title="정의는 세웠고, 숫자는 근거를 찾고 있어요" />
          <div className="mt-8 flex items-end gap-10">
            <div className="relative h-[300px] w-[300px]">
              <div className="absolute inset-0 rounded-full" style={{ background: t.card }} />
              <div className="absolute bottom-0 left-[45px] h-[210px] w-[210px] rounded-full" style={{ background: t.accent, opacity: 0.35 }} />
              <div className="absolute bottom-0 left-[95px] h-[110px] w-[110px] rounded-full" style={{ background: t.accent }} />
              <span className="absolute left-1/2 top-8 -translate-x-1/2 text-[22px] font-black" style={{ color: t.fg }}>TAM</span>
              <span className="absolute left-1/2 top-[120px] -translate-x-1/2 text-[20px] font-black" style={{ color: t.fg }}>SAM</span>
              <span className="absolute bottom-10 left-1/2 -translate-x-1/2 text-[18px] font-black text-white">SOM</span>
            </div>
            <div className="flex-1 space-y-3 pb-4">
              {[
                ['TAM', '대학가 원룸 1인 가구 대학생이 가전을 마련·처분하는 시장'],
                ['SOM', '첫 해 누리대 인근 원룸촌 입주자 중 학기 세트 대여를 택하는 학생'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl px-5 py-3" style={{ background: t.card }}>
                  <span className="text-[17px] font-black" style={{ color: t.accent }}>
                    {k}
                  </span>
                  <p className="text-[19px] font-semibold" style={{ color: t.fg }}>
                    {v}
                  </p>
                </div>
              ))}
              <p className="text-[16px] font-bold" style={{ color: t.sub }}>
                숫자는 출처를 찾는 대로 채워요 · 근거 필요
              </p>
            </div>
          </div>
        </div>
      );
    case 'compete':
      return (
        <div className="h-full w-full px-16 py-12" style={{ background: t.bg }}>
          <Head t={t} no="06  경쟁 비교" title="입주 첫날 가전이 있는 건 우리뿐이에요" />
          <table className="mt-8 w-full border-separate border-spacing-y-2 text-[21px]" style={{ color: t.fg }}>
            <thead>
              <tr className="text-[17px]" style={{ color: t.sub }}>
                <th className="text-left font-bold">비교 기준</th>
                <th>당근 무료나눔</th>
                <th>가전 렌탈</th>
                <th style={{ color: t.accent }}>두더지 창고</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['예약한 날 확실히 수거', '✕', '△', '○'],
                ['입주 첫날 설치', '✕', '○', '○'],
                ['한 학기 단위 이용', '✕', '✕', '○'],
              ].map((r) => (
                <tr key={r[0]} style={{ background: t.card }}>
                  <td className="rounded-l-xl px-4 py-3 font-bold">{r[0]}</td>
                  <td className="text-center">{r[1]}</td>
                  <td className="text-center">{r[2]}</td>
                  <td className="rounded-r-xl text-center font-black" style={{ color: t.accent }}>
                    {r[3]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'bm':
      return (
        <div className="h-full w-full px-16 py-12" style={{ background: t.bg }}>
          <Head t={t} no="07  비즈니스 모델" title="결제는 부모가, 수거·설치는 우리가" />
          <div className="mt-12 flex items-center justify-between">
            {[
              ['부모님', '학기 세트 결제'],
              ['두더지 창고', '수거 · 검사 · 설치'],
              ['3월 입주 신입생', '첫날부터 가전'],
            ].map(([a, b], i) => (
              <div key={a} className="flex items-center gap-4">
                <div className="rounded-2xl px-7 py-6 text-center" style={{ background: i === 1 ? t.accent : t.card, color: i === 1 ? '#fff' : t.fg }}>
                  <p className="text-[26px] font-black">{a}</p>
                  <p className="mt-1 text-[17px] opacity-80">{b}</p>
                </div>
                {i < 2 && (
                  <span className="text-[22px] font-black" style={{ color: t.accent }}>
                    {i === 0 ? '₩ →' : '→'}
                  </span>
                )}
              </div>
            ))}
          </div>
          <p className="mt-10 text-[20px] font-semibold" style={{ color: t.sub }}>
            확장: 3~6개월 오피스텔 직장인 월 단위 대여 · 임대인 잔류 가전 검사 대행
          </p>
        </div>
      );
    case 'marketing':
      return (
        <div className="h-full w-full px-16 py-12" style={{ background: t.bg }}>
          <Head t={t} no="08  마케팅" title={<>떠나는 학생은 당근에서,<br />결제하는 부모는 학부모 커뮤니티에서</>} />
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              ['당근', '퇴실 4학년'],
              ['학부모 커뮤니티', '결제하는 부모'],
              ['인스타 릴스', '신입생 → 부모에게 링크'],
            ].map(([a, b], i) => (
              <div key={a} className="rounded-2xl p-5" style={{ background: i === 0 ? t.accent : t.card, color: i === 0 ? '#fff' : t.fg }}>
                <p className="text-[15px] font-bold opacity-70">채널 {i + 1}</p>
                <p className="text-[27px] font-black">{a}</p>
                <p className="mt-1 text-[17px] opacity-80">{b}</p>
              </div>
            ))}
          </div>
        </div>
      );
    case 'team':
      return (
        <div className="h-full w-full px-16 py-12" style={{ background: t.bg }}>
          <Head t={t} no="09  팀" title="이사철 두더지 — 미는 사람과 재는 사람이 반반" />
          <div className="mt-8 grid grid-cols-6 gap-3">
            {team.map((m) => (
              <div key={m.id} className="flex flex-col items-center rounded-2xl py-4" style={{ background: t.card }}>
                <Avatar code={m.code} size={88} bg="#ffffff" />
                <p className="mt-2 text-[19px] font-bold" style={{ color: t.fg }}>
                  {m.name}
                </p>
                <p className="text-[15px] font-black" style={{ color: t.accent }}>
                  {m.role}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[19px] font-semibold" style={{ color: t.sub }}>
            협력: 동네 수리점(냉동 성능 검사) · 지자체 자원순환과
          </p>
        </div>
      );
    default:
      return (
        <div className="flex h-full w-full flex-col items-start justify-center px-20" style={{ background: t.coverBg, color: t.coverFg }}>
          <p className="text-[22px] font-bold opacity-70">이사철 두더지 · 두더지 창고</p>
          <h3 className="mt-4 text-[64px] font-black leading-[1.15] tracking-[-0.03em]" style={serif}>
            학기마다 버려지는 가전을,
            <br />
            다음 학기의 첫날로
          </h3>
          <p className="mt-8 rounded-full px-6 py-2 text-[24px] font-black" style={{ background: t.accent2, color: '#17150f' }}>
            감사합니다 · Q&A
          </p>
        </div>
      );
  }
}
