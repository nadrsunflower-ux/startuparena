'use client';

import { motion } from 'framer-motion';
import { Bot, Check, ChevronRight, FileStack, FileText, History, Presentation } from 'lucide-react';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';
import { STEPS } from '@/lib/data';

const OLD = ['강의', '자유 토론', '발표'];

export default function Solution() {
  const { step } = useSteps(2);
  return (
    <Frame
      chapter="solution"
      title={
        <>
          <Hl>창업의 전 과정을 직접 체험</Hl>해보며
          <br />
          산출물을 남길 수 있습니다.
        </>
      }
      source="기능 근거: 서비스 소개 영상(약 0:16~4:20). 영상에 나온 기능은 모두 개발이 끝났습니다."
    >
      <div className="flex h-full flex-col justify-center gap-6">
        {/* 기존 캠프 */}
        <motion.div
          className="grid grid-cols-[220px_1fr_440px] items-center gap-8 rounded-[22px] bg-white/45 px-9 py-6"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: BASE_DELAY + 0.05, duration: 0.5, ease: EASE }}
        >
          <p className="text-[26px] font-bold text-muted">기존 캠프</p>
          <div className="flex items-center gap-3">
            {OLD.map((o, i) => (
              <div key={o} className="flex items-center gap-3">
                <span className="rounded-full bg-white px-6 py-2.5 text-[24px] font-semibold text-fg-2">{o}</span>
                {i < OLD.length - 1 && <ChevronRight size={22} className="text-faint" />}
              </div>
            ))}
          </div>
          <Appear on={step >= 1} x={20} y={0}>
            <p className="flex items-center gap-3 text-[26px] font-bold text-muted">
              <FileText size={30} /> 남는 것: 발표 파일 1개
            </p>
          </Appear>
        </motion.div>

        {/* 스타트업 아레나 */}
        <motion.div
          className="grid grid-cols-[220px_1fr_440px] items-center gap-8 rounded-[26px] bg-white px-9 py-9 shadow-float ring-2 ring-arena"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: BASE_DELAY + 0.15, duration: 0.55, ease: EASE }}
        >
          <div>
            <p className="text-[30px] font-extrabold leading-tight text-arena">스타트업
              <br />
              아레나</p>
            <p className="mt-2 text-[19px] font-semibold text-muted">워크시트 10단계</p>
          </div>

          {/* 10단계 확정 트랙 */}
          <div className="relative">
            <div className="absolute left-[30px] right-[30px] top-[30px] h-[4px] rounded-full bg-canvas-deep" />
            <motion.div
              className="absolute left-[30px] top-[30px] h-[4px] rounded-full bg-arena"
              initial={{ width: 0 }}
              animate={{ width: 'calc(100% - 60px)' }}
              transition={{ delay: BASE_DELAY + 0.5, duration: 2.2, ease: 'linear' }}
            />
            <div className="relative flex justify-between">
              {STEPS.map((s, i) => (
                <div key={s.code} className="flex w-[60px] flex-col items-center">
                  <motion.span
                    className="relative grid h-[60px] w-[60px] place-items-center rounded-full border-[3px] text-[16px] font-bold"
                    initial={{ backgroundColor: '#ffffff', borderColor: '#dedad1', color: '#8a8477' }}
                    animate={{ backgroundColor: '#2b4bff', borderColor: '#2b4bff', color: '#ffffff' }}
                    transition={{ delay: BASE_DELAY + 0.5 + i * 0.24, duration: 0.3 }}
                  >
                    <motion.span
                      initial={{ opacity: 1 }}
                      animate={{ opacity: 0 }}
                      transition={{ delay: BASE_DELAY + 0.5 + i * 0.24, duration: 0.15 }}
                      className="mono absolute"
                    >
                      {s.code}
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: BASE_DELAY + 0.6 + i * 0.24, type: 'spring', stiffness: 400, damping: 18 }}
                    >
                      <Check size={30} strokeWidth={3.4} />
                    </motion.span>
                  </motion.span>
                  <span className="mt-3 w-[88px] text-center text-[16px] font-semibold leading-[1.25] text-fg-2">{s.short}</span>
                </div>
              ))}
            </div>
          </div>

          <Appear on={step >= 1} x={20} y={0}>
            <div className="rounded-[20px] bg-tint-blue px-7 py-5">
              <p className="text-[20px] font-bold text-arena">남는 것</p>
              <ul className="mt-2 space-y-2">
                {[
                  { icon: FileStack, t: '산출물 6종' },
                  { icon: Presentation, t: '편집 가능한 PPTX' },
                  { icon: History, t: '단계별 기록' },
                ].map((r) => (
                  <li key={r.t} className="flex items-center gap-3 text-[32px] font-extrabold tracking-[-0.02em]">
                    <r.icon size={30} className="text-arena" />
                    {r.t}
                  </li>
                ))}
              </ul>
            </div>
          </Appear>
        </motion.div>

        {/* AI 원칙 */}
        <Appear on={step >= 2} y={18}>
          <div className="flex items-center justify-between gap-8 rounded-[22px] bg-ink px-9 py-6 text-white">
            <p className="flex items-center gap-4 text-[31px] font-extrabold tracking-[-0.02em]">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-yellow text-ink">
                <Bot size={30} />
              </span>
              AI는 답을 대신 쓰지 않습니다
            </p>
            <div className="flex items-center gap-3 text-[26px] font-bold">
              {['질문하고', '채점하고', '비교 기준을 제안합니다'].map((t, i) => (
                <span key={t} className="flex items-center gap-3">
                  <span className="rounded-full bg-white/10 px-5 py-2">{t}</span>
                  {i < 2 && <span className="text-white/40">·</span>}
                </span>
              ))}
            </div>
          </div>
        </Appear>
      </div>
    </Frame>
  );
}
