'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';
import { REVENUE_PLAN } from '@/lib/data';

const PHASES = [
  {
    no: 1,
    when: '2027. 1–6',
    q: '팔리는가?',
    done: ['유료 캠프 누적 4회', '사전·사후 측정 3회', '법인 설립과 코드 귀속'],
    product: '전담 개발자 합류, 사전·사후 측정 모듈',
    customer: '대표 전업, K대 첫 캠프, C대 2027 계약(신규 법인), 베타 강사 5명',
    risk: '구매 의사 · 지배구조',
  },
  {
    no: 2,
    when: '2027. 7–12',
    q: '다시 사는가?',
    done: ['캠프 누적 8회', '2028년 계약 갱신 2곳'],
    product: '성과보고 내보내기, 구독 결제, AI 교육 템플릿',
    customer: '연간 계약 대학 4곳, 유료 구독 10명, AI 교육 파일럿 1회',
    risk: '재구매 · 구독 지불 의사',
  },
  {
    no: 3,
    when: '2028. 1–6',
    q: '남이 운영해도 되는가?',
    done: ['캠프 누적 14회', '라이선스 매출 비중 30% 이상'],
    product: '강사 셀프 온보딩, 운영사용 다중 강사 관리',
    customer: '활성 대학 6곳, 구독 25명, 운영사 채널 1곳',
    risk: '사람 의존 · 확장성',
  },
];

export default function Roadmap() {
  const { step } = useSteps(3);
  const max = 6;
  return (
    <Frame
      chapter="growth"
      title={
        <>
          18개월 동안 <Hl>세 가지 질문</Hl>에 차례로 답합니다
        </>
      }
      source="모든 수치는 계획 가정이며 실적이 아닙니다. 2027년: 위탁 8회 1.6억 원 + 구독 0.2억 원. 2028년: 위탁 12회 2.4억 원 + 구독 1.5억 원. 위탁 단가는 회당 2,000만 원입니다."
    >
      <div className="flex h-full flex-col gap-6">
        <div className="grid flex-1 grid-cols-3 gap-6">
          {PHASES.map((p, i) => {
            const on = step >= i;
            const focus = step === i;
            return (
              <motion.div
                key={p.no}
                className={`flex flex-col rounded-[26px] p-8 transition-shadow duration-500 ${focus ? 'bg-white shadow-float ring-2 ring-arena' : 'bg-white shadow-sheet'}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: on ? 1 : 0.22, y: 0 }}
                transition={{ delay: i === 0 ? BASE_DELAY : 0, duration: 0.5, ease: EASE }}
              >
                <p className="mono text-[18px] font-bold text-muted">
                  PHASE {p.no} · {p.when}
                </p>
                <p className={`mt-2 text-[46px] font-extrabold leading-[1.15] tracking-[-0.035em] ${focus ? 'text-arena' : ''}`}>{p.q}</p>

                <div className="mt-6 rounded-[18px] bg-tint-blue px-6 py-5">
                  <p className="text-[18px] font-bold text-arena">완료 기준</p>
                  <ul className="mt-2 space-y-1.5">
                    {p.done.map((d) => (
                      <li key={d} className="flex items-center gap-2.5 text-[25px] font-extrabold tracking-[-0.02em]">
                        <Check size={24} strokeWidth={3.2} className="shrink-0 text-arena" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="mt-5 space-y-3 text-[19px] leading-snug">
                  <div className="grid grid-cols-[64px_1fr] gap-2">
                    <dt className="font-bold text-muted">제품</dt>
                    <dd className="text-fg-2">{p.product}</dd>
                  </div>
                  <div className="grid grid-cols-[64px_1fr] gap-2">
                    <dt className="font-bold text-muted">고객</dt>
                    <dd className="text-fg-2">{p.customer}</dd>
                  </div>
                </dl>
                <p className="mt-auto pt-4 text-[18px] font-semibold text-muted">
                  줄이는 위험 <span className="ml-1 font-bold text-ink">{p.risk}</span>
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* 매출 목표 */}
        <Appear on={step >= 3} y={16}>
          <div className="flex items-center gap-8 rounded-[22px] bg-ink px-9 py-5 text-white">
            <p className="shrink-0 text-[22px] font-bold text-white/65">매출 목표</p>
            <div className="flex flex-1 items-end gap-4">
              {REVENUE_PLAN.map((r, i) => (
                <div key={r.year} className="flex flex-1 items-center gap-4">
                  <div className="flex flex-1 items-center gap-4">
                    <span className="mono text-[20px] text-white/60">{r.year}</span>
                    <div className="h-4 flex-1 rounded-full bg-white/10">
                      <motion.div
                        className={`h-4 rounded-full ${i === 2 ? 'bg-yellow' : 'bg-arena'}`}
                        initial={{ width: 0 }}
                        animate={{ width: step >= 3 ? `${(r.total / max) * 100}%` : 0 }}
                        transition={{ duration: 0.8, delay: 0.2 + i * 0.15, ease: EASE }}
                      />
                    </div>
                    <span className={`text-[30px] font-extrabold ${i === 2 ? 'text-yellow' : ''}`}>약 {r.total}억</span>
                  </div>
                  {i < REVENUE_PLAN.length - 1 && <ArrowRight size={22} className="shrink-0 text-white/35" />}
                </div>
              ))}
            </div>
          </div>
        </Appear>
      </div>
    </Frame>
  );
}
