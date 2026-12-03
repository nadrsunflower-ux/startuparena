'use client';

import { motion } from 'framer-motion';
import { ArrowDown, Check, GraduationCap, Landmark, Users } from 'lucide-react';
import Frame, { Hl } from '@/components/ui/Frame';
import { SimLink } from '@/components/ui/bits';
import { useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';

const COLS = [
  {
    icon: Landmark,
    who: '기관',
    pain: '실적과 증빙이 필요하다',
    gains: [
      { t: '단계별 산출물·점수 기록', sim: 'sim-judge', n: 5 },
      { t: 'AI 사용 동의 절차', sim: 'sim-join', n: 1 },
      { t: '캠프별 AI 비용 한도', sim: 'sim-console', n: 6 },
    ],
  },
  {
    icon: GraduationCap,
    who: '학생',
    pain: '캠프 뒤에 남는 것이 없다',
    gains: [
      { t: '확정할 때마다 산출물 누적', sim: 'sim-worksheet', n: 3 },
      { t: '워크시트가 슬라이드에 자동 입력', sim: 'sim-deck', n: 4 },
      { t: 'PPTX·PDF로 가져감', sim: 'sim-deck', n: 4 },
    ],
  },
  {
    icon: Users,
    who: '강사',
    pain: '여러 팀을 혼자 챙긴다',
    gains: [
      { t: '시간표와 팀 매칭 자동', sim: 'sim-match', n: 2 },
      { t: '팀별 진행률 표와 화면 관전', sim: 'sim-console', n: 6 },
      { t: '전체 공지와 타이머 조정', sim: 'sim-console', n: 6 },
    ],
  },
];

export default function Value() {
  const { step } = useSteps(3);
  return (
    <Frame
      chapter="solution"
      title={
        <>
          기관·학생·강사,
          <br />세 가지 관점에서의 문제가 <Hl>한 번에</Hl> 풀립니다
        </>
      }
    >
      <div className="grid h-full grid-cols-3 content-center gap-8">
        {COLS.map((c, i) => {
          const open = step >= i + 1;
          const focus = step === i + 1;
          return (
            <motion.div
              key={c.who}
              className={`flex flex-col rounded-[26px] px-9 pb-10 pt-9 transition-shadow duration-500 ${open ? 'bg-white' : 'bg-white/55'} ${focus ? 'shadow-float ring-2 ring-arena' : 'shadow-sheet'}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: BASE_DELAY + i * 0.1, duration: 0.55, ease: EASE }}
            >
              <div className="flex items-center gap-4">
                <span className={`grid h-16 w-16 place-items-center rounded-2xl transition-colors duration-500 ${open ? 'bg-arena text-white' : 'bg-ink text-white'}`}>
                  <c.icon size={32} />
                </span>
                <p className="text-[40px] font-extrabold leading-none tracking-[-0.02em]">{c.who}</p>
              </div>

              <p className={`mt-8 rounded-2xl px-6 py-4 text-[25px] font-bold transition-colors duration-500 ${open ? 'bg-surface-strong text-muted line-through decoration-2' : 'bg-tint-danger text-danger-text'}`}>
                {c.pain}
              </p>

              <motion.div
                className="my-4 flex justify-center"
                initial={false}
                animate={{ opacity: open ? 1 : 0.25, y: open ? 0 : -4 }}
                transition={{ duration: 0.4 }}
              >
                <ArrowDown size={34} className={open ? 'text-arena' : 'text-faint'} />
              </motion.div>

              <ul className="flex flex-col gap-4">
                {c.gains.map((g, k) => (
                  <motion.li
                    key={g.t}
                    className="flex items-start justify-between gap-3"
                    initial={false}
                    animate={{ opacity: open ? 1 : 0, x: open ? 0 : 16 }}
                    transition={{ delay: open ? 0.12 + k * 0.12 : 0, duration: 0.45, ease: EASE }}
                    style={{ pointerEvents: open ? 'auto' : 'none' }}
                  >
                    <span className="flex items-start gap-3 text-[27px] font-extrabold leading-[1.3] tracking-[-0.02em]">
                      <Check size={28} strokeWidth={3.2} className="mt-[3px] shrink-0 text-arena" />
                      {g.t}
                    </span>
                    <SimLink id={g.sim} n={g.n} className="mt-1" />
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>
    </Frame>
  );
}
