'use client';

import { motion } from 'framer-motion';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';

type M = '○' | '△' | '✕';
type Cell = { m?: M; t?: string } | '미확인';

const COLS = [
  { name: '위탁 운영사', sub: '멋쟁이사자처럼·비드리머·메인콘텐츠' },
  { name: 'AI 창업 시뮬레이션', sub: '워크와이즈 스타트업 빌더' },
  { name: '자체 운영 + 범용 도구', sub: '교직원 + 슬라이드·생성형 AI' },
];

const ROWS: { k: string; c: [Cell, Cell, Cell]; us: Cell }[] = [
  { k: '수의계약 범위 안의 계약', c: [{ m: '○', t: '예산대별 구성 제시' }, '미확인', { m: '○' }], us: { m: '○', t: '연간 2회 패키지' } },
  { k: '운영 인력 부담', c: [{ t: '운영사가 인력 투입' }, '미확인', { m: '✕', t: '교직원이 직접' }], us: { m: '○', t: '콘솔로 동시 운영' } },
  { k: '팀별 산출물 표준화', c: [{ m: '△', t: '과정별 결과물 제시' }, { m: '○', t: '설계·검증 단계 구조' }, { m: '✕' }], us: { m: '○', t: '10단계 확정 구조' } },
  { k: 'AI 활용 교육 요건', c: [{ m: '△', t: '일부 결합' }, { m: '○', t: '가상 소비자 검증' }, { m: '△', t: '개별 사용' }], us: { m: '○', t: 'AI 코치·비용 한도' } },
  { k: '당일 발표 덱 완성', c: ['미확인', '미확인', { m: '✕' }], us: { m: '○', t: 'PPTX 자동 생성' } },
  { k: '교육 효과 데이터', c: ['미확인', '미확인', { m: '✕' }], us: { m: '△', t: '2027년 측정 시작' } },
];

function Mark({ m, us }: { m: M; us?: boolean }) {
  const color = us ? (m === '○' ? '#ffffff' : '#ffd400') : m === '○' ? '#17b26a' : m === '△' ? '#d08a00' : '#b9b3a6';
  return (
    <svg viewBox="0 0 32 32" width={32} height={32} className="shrink-0" aria-label={m === '○' ? '충족' : m === '△' ? '일부' : '없음'}>
      {m === '○' && <circle cx="16" cy="16" r="11" fill="none" stroke={color} strokeWidth="4" />}
      {m === '△' && <path d="M16 5 L28 26 H4 Z" fill="none" stroke={color} strokeWidth="3.6" strokeLinejoin="round" />}
      {m === '✕' && <path d="M7 7 L25 25 M25 7 L7 25" stroke={color} strokeWidth="4" strokeLinecap="round" />}
    </svg>
  );
}

function CellView({ c, us }: { c: Cell; us?: boolean }) {
  if (c === '미확인') return <span className="text-[19px] font-semibold text-faint">미확인</span>;
  return (
    <span className={`flex items-center gap-3 text-[20px] leading-snug ${us ? 'font-bold text-white' : 'text-fg-2'}`}>
      {c.m ? <Mark m={c.m} us={us} /> : <span className="w-8 shrink-0 text-center text-faint">–</span>}
      {c.t}
    </span>
  );
}

export default function Competition() {
  const { step } = useSteps(1);
  const show = step >= 1;
  return (
    <Frame
      chapter="compete"
      title={
        <>
          경쟁사는 강사와 콘텐츠를 팔고,
          <br />
          우리는 <Hl>운영 시스템</Hl>을 팝니다
        </>
      }
      source="각 사가 직접 작성한 제안서·리플렛(2026~2027년판) 기준. ‘미확인’은 공개 자료에서 확인하지 못했다는 뜻이며, 없다는 뜻이 아닙니다. 자체 운영 열은 일반적인 상황을 가정했습니다."
    >
      <div className="flex h-full flex-col gap-5">
        <motion.div
          className="grid grid-cols-[310px_1fr_1fr_1fr_1.12fr] overflow-hidden rounded-[22px] bg-white shadow-sheet"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: BASE_DELAY, duration: 0.55, ease: EASE }}
        >
          {/* 머리줄 */}
          <div className="flex items-end px-7 pb-4 pt-5 text-[18px] font-bold text-muted">대학이 비교하는 기준</div>
          {COLS.map((c) => (
            <div key={c.name} className="border-l border-line px-6 pb-4 pt-5">
              <p className="text-[23px] font-extrabold leading-tight">{c.name}</p>
              <p className="mt-1 text-[15px] leading-snug text-muted">{c.sub}</p>
            </div>
          ))}
          <motion.div
            className="flex items-end px-7 pb-4 pt-5"
            initial={false}
            animate={{ backgroundColor: show ? '#2b4bff' : '#f6f5f1' }}
            transition={{ duration: 0.4 }}
          >
            <p className={`text-[25px] font-extrabold transition-colors ${show ? 'text-white' : 'text-faint'}`}>스타트업 아레나</p>
          </motion.div>

          {ROWS.map((r, i) => (
            <div key={r.k} className="contents">
              <div className="flex h-[70px] items-center border-t border-line px-7 text-[22px] font-bold">{r.k}</div>
              {r.c.map((c, k) => (
                <div key={k} className="flex h-[70px] items-center border-l border-t border-line px-6">
                  <CellView c={c} />
                </div>
              ))}
              <motion.div
                className="relative flex h-[70px] items-center border-t px-7"
                initial={false}
                animate={{ backgroundColor: show ? '#2b4bff' : '#f6f5f1', borderColor: show ? 'rgba(255,255,255,0.16)' : '#e6e3dc' }}
                transition={{ duration: 0.4 }}
              >
                <motion.div initial={false} animate={{ opacity: show ? 1 : 0, x: show ? 0 : 18 }} transition={{ delay: show ? 0.15 + i * 0.09 : 0, duration: 0.4, ease: EASE }}>
                  <CellView c={r.us} us />
                </motion.div>
                {!show && <span className="absolute inset-0 grid place-items-center text-[28px] font-extrabold text-line-strong/40">?</span>}
              </motion.div>
            </div>
          ))}
        </motion.div>

        <div className="flex items-center justify-between gap-6">
          <p className="flex items-center gap-6 text-[18px] text-fg-2">
            <span className="flex items-center gap-2">
              <Mark m="○" /> 충족
            </span>
            <span className="flex items-center gap-2">
              <Mark m="△" /> 일부
            </span>
            <span className="flex items-center gap-2">
              <Mark m="✕" /> 없음
            </span>
            <span className="text-muted">미확인 = 공개 자료로 확인 못 함</span>
          </p>
          <Appear on={show} x={16} y={0} delay={0.6}>
            <p className="rounded-full bg-ink px-6 py-3 text-[21px] font-bold text-white">
              6개 기준 중 <span className="text-yellow">5개 ○</span> · 교육 효과 데이터는 2027년 측정 시작
            </p>
          </Appear>
        </div>
      </div>
    </Frame>
  );
}
