'use client';

import { motion } from 'framer-motion';
import Frame, { Hl } from '@/components/ui/Frame';
import { useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';

/** 숫자 부분은 **로 감싸 파란 글씨로 보여 줍니다 */
const GROUPS: { when: string; items: { h: string; c: string }[] }[] = [
  { when: '2027. 3', items: [{ h: 'C대가 신규 법인으로 계약을 옮긴다', c: '2027년 연간 계약을 **신규 법인 명의**로 체결' }] },
  { when: '2027. 6', items: [{ h: '학생 결과물이 실제로 완성된다', c: '**산출물 6종** 완성 팀 비율 측정, 사전·사후 측정 **3회**' }] },
  {
    when: '2027. 12',
    items: [
      { h: '다른 대학도 연간 2회 패키지를 산다', c: '연간 계약 대학 **4곳**, 캠프 **8회**' },
      { h: '결과 리포트가 다음 해 계약을 만든다', c: '2027년 계약 대학 4곳 중 **2곳 갱신**' },
      { h: '외부 강사가 월 구독료를 낸다', c: '유료 구독 **10명**, 3개월 유지율 **70%**' },
    ],
  },
];

function Rich({ text }: { text: string }) {
  const parts = text.split('**');
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <b key={i} className="font-extrabold text-arena">
            {p}
          </b>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export default function Validation() {
  const { step } = useSteps(2);
  return (
    <Frame
      chapter="growth"
      title={
        <>
          2027년에 증명할 다섯 가지,
          <br />
          성공 기준을 <Hl>숫자로</Hl> 정했습니다
        </>
      }
      source="C대 운영과 K대 준비는 대표 확인 사항이며, 공개할 수 있는 성과 데이터는 아직 없습니다. 성공 기준과 기한은 계획 가정입니다."
    >
      <div className="relative flex h-full flex-col justify-center">
        {/* 세로 시간 축 */}
        <div className="absolute bottom-6 left-[94px] top-6 w-[4px] rounded-full bg-canvas-deep" />
        <motion.div
          className="absolute left-[94px] top-6 w-[4px] rounded-full bg-arena"
          initial={{ height: 0 }}
          animate={{ height: step >= 2 ? 'calc(100% - 48px)' : step >= 1 ? '42%' : '14%' }}
          transition={{ duration: 0.7, ease: EASE }}
        />
        <div className="flex flex-col gap-5">
          {GROUPS.map((g, gi) => {
            const on = step >= gi;
            return (
              <motion.div
                key={g.when}
                className="relative grid grid-cols-[192px_1fr] items-start"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: on ? 1 : 0.16, y: 0 }}
                transition={{ delay: gi === 0 ? BASE_DELAY : 0, duration: 0.5, ease: EASE }}
              >
                <div className="relative flex items-center justify-center pt-5">
                  <span className={`mono rounded-full px-4 py-1.5 text-[21px] font-bold transition-colors duration-500 ${on ? 'bg-ink text-white' : 'bg-canvas-deep text-muted'}`}>{g.when}</span>
                </div>
                <div className="flex flex-col gap-3">
                  {g.items.map((it) => (
                    <div key={it.h} className="grid grid-cols-[1fr_1.1fr] items-center gap-8 rounded-[20px] bg-white px-8 py-5 shadow-sheet">
                      <p className="text-[28px] font-extrabold leading-snug tracking-[-0.02em]">{it.h}</p>
                      <p className="border-l-2 border-line pl-8 text-[25px] leading-snug text-fg-2">
                        <Rich text={it.c} />
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Frame>
  );
}
