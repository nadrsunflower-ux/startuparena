'use client';

import { motion } from 'framer-motion';
import { Bot, Database, FileSignature, LayoutTemplate, ListChecks, Network } from 'lucide-react';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';

const EASY = [
  { icon: ListChecks, t: '워크시트 단계' },
  { icon: Bot, t: 'AI 코치' },
  { icon: LayoutTemplate, t: '디자인 템플릿' },
];

const LASTING = [
  { icon: Database, t: '캠프마다 쌓이는 단계별 데이터', sub: '확정 기록·점수·산출물이 캠프마다 쌓이고, 2027년부터 교육 효과를 측정합니다' },
  { icon: FileSignature, t: '대학 구매 절차에 맞춘 상품', sub: '수의계약 범위 안의 연간 2회 패키지' },
  { icon: Network, t: '운영사도 고객이 되는 이중 채널', sub: '외부 강사·교육 운영사가 구독해 자기 캠프를 엽니다' },
];

export default function Moat() {
  const { step } = useSteps(1);
  return (
    <Frame
      chapter="compete"
      title={
        <>
          따라 하기 쉬운 것과,
          <br />
          <Hl>오래가는 것</Hl>은 다릅니다
        </>
      }
    >
      {/* 아래 띠를 뺀 만큼 두 열이 본문 높이를 다 쓰고, 카드와 글자를 키운다 */}
      <div className="grid h-full grid-cols-[480px_1fr] gap-12">
        {/* 따라 하기 쉬운 것 */}
        <div className="flex flex-col">
          <p className="mb-5 text-[26px] font-bold text-muted">따라 하기 쉬운 것</p>
          <div className="flex flex-1 flex-col gap-5">
            {EASY.map((e, i) => (
              <motion.div
                key={e.t}
                className="flex flex-1 items-center gap-5 rounded-[22px] border-[3px] border-dashed border-line-strong/45 px-9 text-[32px] font-bold text-fg-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: step >= 1 ? 0.55 : 1, x: 0 }}
                transition={{ delay: step >= 1 ? 0 : BASE_DELAY + 0.1 + i * 0.1, duration: 0.5, ease: EASE }}
              >
                <e.icon size={34} className="text-faint" />
                {e.t}
              </motion.div>
            ))}
          </div>
        </div>

        {/* 오래가는 것 */}
        <div className="flex flex-col">
          <Appear on={step >= 1} y={10}>
            <p className="mb-5 text-[26px] font-bold text-arena">오래가는 것</p>
          </Appear>
          <div className="flex flex-1 flex-col gap-5">
            {LASTING.map((l, i) => (
              <Appear key={l.t} on={step >= 1} x={28} y={0} delay={i * 0.12} className="flex flex-1">
                <div className="flex flex-1 items-center gap-8 rounded-[24px] bg-white px-10 shadow-float ring-2 ring-arena/25">
                  <span className="grid h-[84px] w-[84px] shrink-0 place-items-center rounded-[22px] bg-arena text-white">
                    <l.icon size={42} />
                  </span>
                  <div>
                    <p className="text-[38px] font-extrabold leading-tight tracking-[-0.025em]">{l.t}</p>
                    <p className="mt-2 text-[23px] leading-snug text-fg-2">{l.sub}</p>
                  </div>
                </div>
              </Appear>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
}
