'use client';

import { motion } from 'framer-motion';
import { Landmark, Repeat, Trophy, Users } from 'lucide-react';
import Frame from '@/components/ui/Frame';
import { LogoMark } from '@/components/ui/Logo';
import { Tag } from '@/components/ui/bits';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';

/** 고객 → 아레나 로 흐르는 돈 */
function Coins({ on, dir }: { on: boolean; dir: 1 | -1 }) {
  return (
    <div className="relative h-[60px] w-full overflow-hidden">
      <div className={`absolute top-1/2 h-[3px] w-full -translate-y-1/2 rounded-full ${on ? 'bg-ink/15' : 'bg-transparent'}`} />
      {on &&
        [0, 1, 2].map((k) => (
          <motion.span
            key={k}
            className="absolute top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-yellow text-[16px] font-black text-ink shadow-sheet"
            initial={{ left: dir === 1 ? '-10%' : '100%', opacity: 0 }}
            animate={{ left: dir === 1 ? ['-10%', '100%'] : ['100%', '-10%'], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: k * 0.73, ease: 'linear' }}
          >
            ₩
          </motion.span>
        ))}
    </div>
  );
}

export default function BusinessModel() {
  const { step } = useSteps(2);
  return (
    <Frame
      chapter="market"
      title="STARTUP ARENA 비즈니스모델"
      source="계약 근거: 용역 수의계약은 추정가격 2,000만 원 이하, 청년창업기업과는 5,000만 원 이하(국가계약법 시행령 제26조, 지방계약법 시행령 제25조). 운영 중인 계약은 현재 파트너사 명의입니다. 매출총이익률 가정: 위탁 55%, 구독 80%."
    >
      <div className="flex h-full flex-col">
        <div className="grid flex-1 grid-cols-[1fr_300px_1fr] items-center">
          {/* 대학 */}
          <motion.div
            className="rounded-[26px] bg-white p-9 shadow-sheet"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: BASE_DELAY + 0.05, duration: 0.55, ease: EASE }}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-3 text-[30px] font-extrabold tracking-[-0.02em]">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-ink text-white">
                  <Landmark size={24} />
                </span>
                대학 창업지원단
              </p>
              <Tag tone="green">운영 중 계약</Tag>
            </div>
            <p className="mt-7 text-[24px] font-bold text-fg-2">연간 캠프 패키지 · 주력</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="num text-[92px] font-extrabold leading-none tracking-[-0.03em] text-arena">4,000</span>
              <span className="text-[36px] font-extrabold">만 원</span>
              <span className="text-[24px] font-bold text-muted">/ 연</span>
            </p>
            <p className="mt-3 text-[23px] font-semibold leading-snug">캠프 2회 · 강사·운영·플랫폼·AI 포함</p>
            <p className="mt-6 border-t-2 border-line pt-5 text-[21px] leading-snug text-fg-2">
              첫 도입 대학은 <b className="text-ink">단건 캠프 2,000만 원</b> (1회 4~6시간)
            </p>
          </motion.div>

          {/* 아레나 */}
          <div className="flex flex-col items-center px-3">
            <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center">
              <Coins on dir={1} />
              <motion.div
                className="flex h-[176px] w-[176px] flex-col items-center justify-center gap-3 rounded-[34px] bg-ink text-white shadow-float"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: BASE_DELAY + 0.2, type: 'spring', stiffness: 220, damping: 18 }}
              >
                <LogoMark size={58} />
                <span className="wordmark text-center text-[17px] leading-[1.15]">
                  Startup
                  <br />
                  Arena
                </span>
              </motion.div>
              <Coins on={step >= 1} dir={-1} />
            </div>
            <motion.p
              className="mt-5 rounded-full bg-white px-5 py-2 text-[19px] font-bold text-fg-2 shadow-sheet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: BASE_DELAY + 0.45 }}
            >
              학생은 무료로 사용
            </motion.p>
          </div>

          {/* 강사 */}
          <Appear on={step >= 1} x={24} y={0}>
            <div className="rounded-[26px] bg-white p-9 shadow-sheet">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-3 text-[30px] font-extrabold tracking-[-0.02em]">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-arena text-white">
                    <Users size={24} />
                  </span>
                  외부 강사·교육 운영사
                </p>
                <Tag tone="yellow">가격 가설</Tag>
              </div>
              <p className="mt-7 text-[24px] font-bold text-fg-2">강사 구독 · 이 시스템으로 자기 캠프 운영</p>
              <div className="mt-3 space-y-3">
                {[
                  { plan: 'Basic', price: '50', desc: '강사 1명 · 동시 캠프 1개' },
                  { plan: 'Pro', price: '100', desc: '강사 3명 · 동시 캠프 2개 · 템플릿 맞춤' },
                ].map((p) => (
                  <div key={p.plan} className="flex items-center gap-4">
                    <span className="w-[70px] rounded-lg bg-surface-strong py-1 text-center text-[18px] font-bold text-fg-2">{p.plan}</span>
                    <p className="flex items-baseline gap-1.5">
                      <span className="text-[24px] font-bold">월</span>
                      <span className="num text-[54px] font-extrabold leading-none tracking-[-0.03em] text-arena">{p.price}</span>
                      <span className="text-[24px] font-extrabold">만 원</span>
                    </p>
                    <span className="text-[19px] leading-snug text-fg-2">{p.desc}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 border-t-2 border-line pt-5 text-[21px] leading-snug text-fg-2">
                + <b className="text-ink">AI 토큰</b> 캠프마다 참가자 1인당 3,000원
              </p>
            </div>
          </Appear>
        </div>

        {/* 결과 */}
        <div className="grid grid-cols-[1fr_300px_1fr] pb-2 pt-6">
          <Appear on={step >= 2} y={14}>
            <p className="flex items-center gap-3 rounded-[18px] bg-tint-blue px-7 py-4 text-[26px] font-extrabold text-arena">
              <Trophy size={28} /> 1년 치 계약 → 레퍼런스
            </p>
          </Appear>
          <div />
          <Appear on={step >= 2} y={14} delay={0.1}>
            <p className="flex items-center gap-3 rounded-[18px] bg-tint-blue px-7 py-4 text-[26px] font-extrabold text-arena">
              <Repeat size={28} /> 월 구독 → 반복 매출
            </p>
          </Appear>
        </div>
      </div>
    </Frame>
  );
}
