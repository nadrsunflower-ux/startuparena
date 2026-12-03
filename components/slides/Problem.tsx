'use client';

import { motion } from 'framer-motion';
import { ArrowDown, FileText, GraduationCap, Landmark, MessagesSquare, Mic, Presentation, Users } from 'lucide-react';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';

const DAY = [
  { icon: Presentation, label: '강의' },
  { icon: MessagesSquare, label: '자유 토론' },
  { icon: Mic, label: '발표' },
];

const PAINS = [
  { icon: Landmark, who: '기관', pain: 'AI 창업교육 실적과 증빙이 필요한데, 맡을 사람이 적다', sub: '창업지원단·캠퍼스타운 사업단 담당자' },
  { icon: GraduationCap, who: '학생', pain: '처음 만난 팀과 하루 안에 사업계획의 뼈대를 채우기 어렵다', sub: '캠프가 끝나면 발표 파일 하나만 남는다' },
  { icon: Users, who: '강사', pain: '여러 팀의 진도와 시간을 혼자 챙긴다', sub: '수업 품질이 강사 개인의 역량에 달려 있다' },
];

export default function Problem() {
  const { step } = useSteps(4);
  return (
    <Frame
      chapter="problem"
      title={
        <>
          그런데 캠프가 끝나면,
          <br />
          <Hl>발표 파일 하나만</Hl> 남습니다
        </>
      }
      source="학생·강사 문제는 캠프 운영 현장에서 관찰한 내용이며 2027년 캠프부터 측정합니다."
    >
      <div className="grid h-full grid-cols-[520px_1fr] gap-20">
        {/* 기존 캠프의 하루 */}
        <div className="flex flex-col justify-center">
          <motion.p
            className="mb-5 text-[24px] font-bold text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: BASE_DELAY + 0.1 }}
          >
            지금의 하루짜리 캠프
          </motion.p>
          <div className="flex flex-col items-start">
            {DAY.map((d, i) => (
              <div key={d.label} className="flex flex-col items-start">
                <motion.div
                  className="flex h-[78px] w-[340px] items-center gap-4 rounded-[18px] bg-white px-6 text-[30px] font-bold text-fg-2 shadow-sheet"
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: BASE_DELAY + 0.25 + i * 0.28, duration: 0.5, ease: EASE }}
                >
                  <d.icon size={28} className="text-faint" />
                  {d.label}
                </motion.div>
                <motion.span
                  className="ml-[150px] py-2 text-faint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: BASE_DELAY + 0.4 + i * 0.28 }}
                >
                  <ArrowDown size={26} />
                </motion.span>
              </div>
            ))}
            <motion.div
              className="relative flex items-center gap-5 rounded-[22px] border-[3px] border-ink bg-yellow px-7 py-5"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: BASE_DELAY + 1.2, type: 'spring', stiffness: 260, damping: 18 }}
            >
              <FileText size={46} strokeWidth={2.2} />
              <div>
                <p className="text-[20px] font-bold text-ink/70">남는 것</p>
                <p className="text-[36px] font-extrabold leading-tight tracking-[-0.02em]">발표 파일 1개</p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* 세 사람의 문제 */}
        <div className="flex flex-col justify-center">
          <div className="flex flex-col">
            {PAINS.map((p, i) => (
              <Appear key={p.who} on={step >= i + 1} x={24} y={0}>
                <div className={`flex items-center gap-8 border-line-strong/25 py-7 ${i > 0 ? 'border-t-2' : ''}`}>
                  {/* 아이콘 아래 이름: 세로로 묶어 오른쪽 문장 높이에 맞춘다 */}
                  <div className="flex w-[84px] shrink-0 flex-col items-center gap-2">
                    <span className="grid h-16 w-16 place-items-center rounded-full bg-ink text-white">
                      <p.icon size={30} />
                    </span>
                    <p className="text-[26px] font-extrabold leading-none">{p.who}</p>
                  </div>
                  <div>
                    <p className="text-[36px] font-extrabold leading-[1.3] tracking-[-0.025em]">{p.pain}</p>
                    <p className="mt-2 text-[22px] text-muted">{p.sub}</p>
                  </div>
                </div>
              </Appear>
            ))}
          </div>
          <Appear on={step >= 4} y={18} className="mt-4">
            <div className="rounded-[20px] bg-ink px-9 py-6 text-[29px] font-bold leading-[1.4] text-white">
              예산과 요구는 생겼는데, <span className="text-yellow">하루를 결과물로 바꿀 운영 방식</span>이 없습니다.
            </div>
          </Appear>
        </div>
      </div>
    </Frame>
  );
}
