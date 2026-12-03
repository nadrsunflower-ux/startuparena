'use client';

import { motion } from 'framer-motion';
import { BrainCircuit, Building2, Info, Presentation } from 'lucide-react';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, CountUp, EASE, Reveal } from '@/components/ui/motion';

const CONDITIONS = [
  {
    icon: BrainCircuit,
    text: (
      <>
        발굴 창업 기업 중 <span className="text-arena">50% 이상</span>의 AI 기반 기업
      </>
    ),
  },
  { icon: Presentation, text: <>AI 인재 양성 교육 병행</> },
];

export default function WhyNow() {
  const { step } = useSteps(1);
  return (
    <Frame
      chapter="problem"
      title={
        <>
          창업교육에 <Hl>AI가 붙어야 하는 시대</Hl>입니다
        </>
      }
      source="출처: 서울특별시 보도자료(캠퍼스타운 참여대학 공모·선정, 2025)"
    >
      <div className="grid h-full grid-cols-[1fr_760px] items-center gap-16">
        {/* 큰 숫자 */}
        <div>
          <Reveal y={12}>
            <p className="text-[30px] font-bold text-arena">2026 서울 캠퍼스타운</p>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-3 flex items-baseline gap-4">
              <span className="num text-[210px] font-extrabold leading-[0.95] tracking-[-0.04em]">
                <CountUp to={13} duration={1.1} delay={0.4} />
              </span>
              <span className="text-[76px] font-extrabold tracking-[-0.03em]">개 대학</span>
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="flex items-baseline gap-4">
              <span className="text-[76px] font-extrabold text-faint">×</span>
              <span className="text-[44px] font-extrabold tracking-[-0.03em] text-fg-2">연간 사업비</span>
              <span className="num text-[210px] font-extrabold leading-[0.95] tracking-[-0.04em] text-arena">
                <CountUp to={15} duration={1.3} delay={0.6} />
              </span>
              <span className="text-[76px] font-extrabold tracking-[-0.03em]">억 원</span>
            </p>
          </Reveal>
          <div className="mt-10 flex gap-2.5">
            {Array.from({ length: 13 }, (_, i) => (
              <motion.span
                key={i}
                className="grid h-[52px] w-[52px] place-items-center rounded-[14px] bg-white text-arena shadow-sheet"
                initial={{ opacity: 0, y: 14, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: BASE_DELAY + 0.5 + i * 0.06, duration: 0.45, ease: EASE }}
              >
                <Building2 size={27} strokeWidth={2} />
              </motion.span>
            ))}
          </div>
          {/* 금액보다 조건이 핵심: 사업비가 전부 창업교육비는 아님 */}
          <Reveal delay={0.9} y={8}>
            <p className="mt-7 flex items-center gap-3 text-[25px] font-semibold text-fg-2">
              <Info size={26} className="shrink-0 text-muted" />
              <span>
                사업비 전체가 창업교육비는 아닙니다. 달라진 것은 금액이 아니라 <b className="font-extrabold text-ink">조건</b>입니다.
              </span>
            </p>
          </Reveal>
        </div>

        {/* 붙은 조건 */}
        <Appear on={step >= 1} x={30} y={0}>
          <div className="rounded-[28px] bg-white p-10 shadow-sheet">
            <p className="text-[24px] font-bold text-muted">그리고 이런 조건이 붙었습니다</p>
            <ul className="mt-7 space-y-5">
              {CONDITIONS.map((c, i) => (
                <li key={i} className="flex items-center gap-5">
                  <span className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[18px] bg-arena text-white">
                    <c.icon size={32} strokeWidth={2} />
                  </span>
                  <p className="whitespace-nowrap text-[32px] font-extrabold tracking-[-0.025em]">{c.text}</p>
                </li>
              ))}
            </ul>
            <div className="mt-9 rounded-[22px] bg-ink px-8 py-7 text-white">
              <p className="whitespace-nowrap text-[34px] font-extrabold leading-[1.38] tracking-[-0.025em]">
                대학 창업 지원단에
                <br />
                <span className="text-yellow">AI 창업 교육 실적과 증빙</span>이 필요해졌습니다
              </p>
            </div>
          </div>
        </Appear>
      </div>
    </Frame>
  );
}
