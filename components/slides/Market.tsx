'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Rocket } from 'lucide-react';
import { useState } from 'react';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, CountUp, EASE, Reveal } from '@/components/ui/motion';
import { MARKET } from '@/lib/data';

type Basis = 'contract' | 'proposal';

export default function Market() {
  const { step } = useSteps(1);
  const [basis, setBasis] = useState<Basis>('contract');
  const m = MARKET[basis];
  const unit = `${m.unit.toLocaleString('ko-KR')}만 원`;
  const shrink = basis === 'proposal' ? 0.86 : 1;

  const rows = [
    { k: 'TAM', v: m.tam, dec: 0, scope: '전국 대학의 단기 창업캠프 지출', calc: `322개교 × 연 2회 × ${unit}` },
    { k: 'SAM', v: m.sam, dec: 0, scope: '서울 ANCHOR 수행 대학', calc: `35개교 × 연 2회 × ${unit}` },
    { k: 'SOM', v: MARKET.som, dec: 1, scope: '2029년 확보 목표', calc: '위탁 7개교 × 4,000만 원 + 구독 35명 × 월 50만 원 × 12 + AI 토큰 0.5억 원' },
  ];

  return (
    <Frame
      chapter="market"
      title={
        <>
          서울 14억 원에서 시작해
          <br />
          라이선스로 <Hl>전국 129억 원</Hl>까지
        </>
      }
      source="출처: 교육부·대교협 2025년 10월 대학정보공시 분석 대상 322개교, 서울시 RISE 수행대학 35개교(2025). 단가와 횟수는 운영 중인 계약 1건 기준(연 2회, 회당 2,000만 원). 외부 제안서 단가(1회 약 1,000만 원)를 쓰면 TAM 약 64억 원, SAM 약 7억 원입니다."
    >
      <div className="grid h-full grid-cols-[620px_1fr] gap-16">
        {/* 원 그림 */}
        <div className="relative">
          {[
            { size: 600, cls: 'bg-tint-blue', delay: 0.1, label: 'TAM', v: m.tam, dec: 0, top: 52, fs: 50 },
            { size: 400, cls: 'bg-tint-blue-60/75', delay: 0.3, label: 'SAM', v: m.sam, dec: 0, top: 40, fs: 44 },
          ].map((c) => (
            <motion.div
              key={c.label}
              className={`absolute bottom-0 left-1/2 flex justify-center rounded-full ${c.cls}`}
              style={{ width: c.size, height: c.size, x: '-50%', originY: 1 }}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: shrink, opacity: 1 }}
              transition={{ duration: 0.9, ease: EASE, delay: BASE_DELAY + c.delay }}
            >
              <div className="text-center" style={{ marginTop: c.top }}>
                <p className="text-[20px] font-bold text-ink/60">{c.label}</p>
                <p className="font-extrabold tracking-[-0.02em]" style={{ fontSize: c.fs }}>
                  약 <CountUp to={c.v} duration={1.1} delay={0.5 + c.delay} />억 원
                </p>
              </div>
            </motion.div>
          ))}
          <motion.div
            className="absolute bottom-0 left-1/2 grid h-[210px] w-[210px] place-items-center rounded-full bg-arena text-white shadow-float"
            style={{ x: '-50%', originY: 1 }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: EASE, delay: BASE_DELAY + 0.5 }}
          >
            <div className="text-center">
              <p className="text-[17px] font-bold opacity-80">SOM 2029</p>
              <p className="text-[36px] font-extrabold leading-tight">
                약 <CountUp to={MARKET.som} decimals={1} duration={1} delay={0.9} />억 원
              </p>
            </div>
          </motion.div>
        </div>

        {/* 숫자 풀이 */}
        <div className="flex min-w-0 flex-col">
          <Reveal y={10} className="mb-4 flex items-center gap-3">
            <span className="text-[18px] font-bold text-muted">단가 기준</span>
            <div className="flex rounded-full bg-white p-1 shadow-sheet">
              {(
                [
                  ['contract', '운영 중 계약 · 2,000만 원/회'],
                  ['proposal', '외부 제안서 · 1,000만 원/회'],
                ] as [Basis, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setBasis(k)}
                  className={`rounded-full px-4 py-1.5 text-[17px] font-bold transition-colors duration-300 ${basis === k ? 'bg-ink text-white' : 'text-fg-2 hover:text-ink'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Reveal>

          <div className="flex flex-col">
            {rows.map((r, i) => (
              <Reveal key={r.k} delay={0.15 + i * 0.12} y={14}>
                <div className={`grid grid-cols-[110px_1fr] items-center gap-6 py-6 ${i > 0 ? 'border-t-2 border-line-strong/20' : ''}`}>
                  <span className={`rounded-xl py-2 text-center text-[24px] font-extrabold ${r.k === 'SOM' ? 'bg-arena text-white' : r.k === 'SAM' ? 'bg-tint-blue-60/75 text-ink' : 'bg-tint-blue text-ink'}`}>{r.k}</span>
                  <div>
                    <p className="text-[30px] font-extrabold leading-tight tracking-[-0.02em]">
                      {r.scope}
                      <motion.span
                        key={`${basis}-${r.k}`}
                        className={`ml-3 rounded px-1 text-[30px] ${r.k === 'SOM' ? 'text-arena' : 'text-fg-2'}`}
                        initial={{ backgroundColor: 'rgba(255,212,0,0.5)' }}
                        animate={{ backgroundColor: 'rgba(255,212,0,0)' }}
                        transition={{ duration: 1.2 }}
                      >
                        약 {r.v.toFixed(r.dec)}억 원
                      </motion.span>
                    </p>
                    <p className="mt-1.5 text-[21px] leading-snug text-muted">{r.calc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Appear on={step >= 1} y={18} className="mt-auto">
            <div className="rounded-[22px] bg-ink px-8 py-6 text-white">
              <p className="flex items-center gap-3 text-[29px] font-extrabold leading-snug">
                <Rocket size={30} className="shrink-0 text-yellow" />
                <span>
                  위탁 운영만으로는 작은 시장입니다. 그래서 <span className="text-yellow">라이선스가 성장 엔진</span>입니다.
                </span>
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-2 pl-[42px] text-[18px] text-white/65">
                확장 시장(금액 미산정)
                {['AI 교육 캠프', '고교·지자체 창업기관', '기업 신입 교육'].map((x, i) => (
                  <span key={x} className="flex items-center gap-2">
                    <span className="rounded-full bg-white/10 px-3 py-1 font-semibold text-white/85">{x}</span>
                    {i < 2 && <ArrowRight size={15} className="text-white/35" />}
                  </span>
                ))}
              </p>
            </div>
          </Appear>
        </div>
      </div>
    </Frame>
  );
}
