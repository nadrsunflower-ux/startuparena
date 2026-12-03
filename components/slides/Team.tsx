'use client';

import { motion } from 'framer-motion';
import { Handshake, KeyRound } from 'lucide-react';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';

const PEOPLE = [
  {
    badge: 'CEO',
    title: '대표',
    name: '이학준',
    role: '영업 · 서비스 기획',
    tag: '2027. 1 전업',
    line: '이 서비스를 사는 조직의\n실무를 직접 했습니다.',
    facts: ['K대 캠퍼스타운 창업교육·창업보육 3년', '고려대 첨단기술비즈니스학과 창업학 전공'],
    color: 'bg-arena',
  },
  {
    badge: 'CTO',
    title: '개발 총괄',
    name: '유선화',
    role: '제품 개발',
    tag: '파트너사 대표 겸임',
    line: '스타트업 아레나 전 기능을\n기획 및 개발하였습니다.',
    facts: ['AI 기반 스타트업 창업, 현재 대표', '고려대 첨단기술비즈니스학과 창업학 전공'],
    color: 'bg-ink',
  },
];

/** 지금 비어 있는 것 → 채우는 방법 */
const GAPS = [
  { gap: '전담 개발 인력', fix: '2027. 3 풀스택 개발자 채용' },
  { gap: '현장 운영 전담', fix: '2027. 4 캠프 운영 매니저 채용' },
  { gap: '교육 효과 측정', fix: '측정 모듈 개발' },
  { gap: '운영사 영업', fix: '2027. 10 영업·파트너십 채용' },
];

export default function Team() {
  const { step } = useSteps(1);
  return (
    <Frame
      chapter="team"
      title={
        <>
          고객의 일을 해 본 사람과
          <br />
          제품을 만든 사람이 <Hl>직접 운영</Hl>합니다
        </>
      }
      source="경력은 본인 확인 기준입니다. 자문단은 확정된 사람이 없어 적지 않았습니다."
    >
      <div className="grid h-full grid-cols-[1fr_1fr_560px] gap-7">
        {PEOPLE.map((p, i) => (
          <motion.div
            key={p.badge}
            className="flex flex-col justify-between rounded-[26px] bg-white p-9 shadow-sheet"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: BASE_DELAY + i * 0.12, duration: 0.55, ease: EASE }}
          >
            <div>
            <div className="flex items-center gap-5">
              <span className={`grid h-[88px] w-[88px] shrink-0 place-items-center rounded-full text-[25px] font-extrabold text-white ${p.color}`}>{p.badge}</span>
              <div>
                <p className="text-[34px] font-extrabold leading-tight tracking-[-0.02em]">
                  {p.title} <span className="text-arena">{p.name}</span>
                </p>
                <p className="mt-1 text-[20px] font-semibold text-muted">{p.role}</p>
              </div>
            </div>
            <span className="mt-6 inline-block rounded-full bg-tint-blue px-4 py-1.5 text-[18px] font-bold text-arena">{p.tag}</span>
            </div>
            <p className="whitespace-pre-line text-[33px] font-extrabold leading-[1.32] tracking-[-0.025em]">
              <span className="mr-1 text-arena">“</span>
              {p.line}
              <span className="ml-1 text-arena">”</span>
            </p>
            <ul className="space-y-2.5 border-t-2 border-line pt-6">
              {p.facts.map((f) => (
                <li key={f} className="flex gap-3 text-[21px] leading-snug text-fg-2">
                  <span className="mt-[11px] h-2 w-2 shrink-0 rounded-full bg-arena" />
                  {f}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}

        <Appear on={step >= 1} x={24} y={0} className="flex flex-col gap-5">
          <div className="rounded-[24px] bg-white px-8 py-6 shadow-sheet">
            <p className="flex items-center gap-2 text-[19px] font-bold text-muted">
              <Handshake size={20} /> 외부 협력
            </p>
            <p className="mt-2 text-[26px] font-extrabold">파트너사 (AI 스타트업)</p>
            <p className="mt-1 text-[19px] leading-snug text-fg-2">위탁 캠프 강사 참여, 2026년 C대 캠프 수행</p>
          </div>
          <div className="flex flex-1 flex-col rounded-[24px] bg-ink px-8 py-6 text-white">
            <ul className="flex flex-1 flex-col justify-around">
              {GAPS.map((g, i) => (
                <li key={g.gap} className={`flex items-baseline justify-between gap-4 py-2 ${i > 0 ? 'border-t border-white/10' : ''}`}>
                  <span className="text-[25px] font-extrabold">{g.gap}</span>
                  <span className="text-right text-[19px] font-bold text-yellow">{g.fix}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="flex items-start gap-3 rounded-[18px] bg-tint-yellow px-6 py-4 text-[19px] font-semibold leading-snug text-[#5c4500]">
            <KeyRound size={22} className="mt-0.5 shrink-0" />
            <span>
              코드는 현재 개발 총괄 개인 소유입니다.
              <br />
              법인 설립과 함께 법인 귀속 계약을 맺습니다.
            </span>
          </p>
        </Appear>
      </div>
    </Frame>
  );
}
