'use client';

import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import Frame from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE } from '@/components/ui/motion';

const STAGES = [
  { n: 1, tag: '운영 중', title: '2개의 대학지원단과 계약 완료', body: '중앙대학교 캠퍼스타운\n남서울대학교 앵커사업단', h: 310, solid: true },
  { n: 2, tag: '확장 준비', title: '6곳 이상의 계약 체결 목표', body: '경희대학교 캠퍼스타운 외 3곳', h: 350, solid: true },
  { n: 3, tag: '확장', title: '캠퍼스타운·ANCHOR 대학', body: '창업지원단 실무자 네트워크 접점부터', h: 390 },
  { n: 4, tag: '라이선스', title: '외부 강사·교육 운영사', body: '파트너사 강사가 먼저 쓰며\n품질 여부 검증', h: 430 },
];

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const seg = (m: number) => (m <= 3 ? 'plan' : m <= 10 ? 'camp' : 'settle');
const SEG = {
  plan: { cls: 'bg-arena text-white', label: '사업계획' },
  camp: { cls: 'bg-tint-blue-30 text-ink', label: '방학·학기 중 캠프' },
  settle: { cls: 'bg-ink text-white', label: '정산' },
} as const;

export default function GTM() {
  const { step } = useSteps(2);
  return (
    <Frame
      chapter="growth"
      title="STARTUP ARENA 성장계획"
      source="계약 현황은 대표 확인 사항이며, 공개할 수 있는 성과 데이터는 아직 없습니다. 예산 일정과 성공 기준은 계획 가정입니다. 청년창업기업 수의계약 특례에는 대표 연령·업력 요건이 있습니다."
      bodyClassName="pt-8 pb-5"
    >
      <div className="flex h-full flex-col gap-6">
        {/* 4단계 계단 */}
        <div className="flex flex-1 items-end gap-5">
          {STAGES.map((s, i) => {
            const on = s.solid || step >= 1;
            const box = (
              <div
                className={`relative flex flex-col rounded-[22px] px-7 pt-6 ${s.solid ? 'bg-white shadow-float ring-2 ring-arena' : 'border-[3px] border-dashed border-line-strong/50 bg-white/50'}`}
                style={{ height: s.h }}
              >
                {i === 0 && (
                  <motion.span
                    className="absolute -top-5 left-6 flex items-center gap-1.5 rounded-full bg-yellow px-4 py-1.5 text-[18px] font-black text-ink shadow-sheet"
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: BASE_DELAY + 0.7, type: 'spring' }}
                  >
                    <MapPin size={17} /> 지금
                  </motion.span>
                )}
                <p className={`flex items-center gap-2 text-[21px] font-extrabold ${s.solid ? 'text-arena' : 'text-muted'}`}>
                  <span className={`grid h-8 w-8 place-items-center rounded-full text-[17px] ${s.solid ? 'bg-arena text-white' : 'bg-canvas-deep text-fg-2'}`}>{s.n}</span>
                  {s.tag}
                </p>
                <p className="mt-3 text-[30px] font-extrabold leading-[1.2] tracking-[-0.025em]">{s.title}</p>
                <p className="mt-2 whitespace-pre-line text-[20px] leading-snug text-fg-2">{s.body}</p>
              </div>
            );
            return s.solid ? (
              <motion.div
                key={s.n}
                className="flex-1"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: BASE_DELAY + i * 0.12, duration: 0.55, ease: EASE }}
              >
                {box}
              </motion.div>
            ) : (
              <Appear key={s.n} on={on} y={30} delay={(i - 2) * 0.14} className="flex-1">
                {box}
              </Appear>
            );
          })}
        </div>

        {/* 대학 예산 일정 */}
        <Appear on={step >= 2} y={18}>
          <div className="rounded-[22px] bg-white px-8 pb-6 pt-5 shadow-sheet">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[24px] font-extrabold">
                대학 예산 일정 <span className="ml-2 text-[20px] font-semibold text-muted">1~3월 사업계획 → 방학·학기 중 캠프 → 11~12월 정산</span>
              </p>
              <p className="rounded-full bg-yellow px-5 py-2 text-[20px] font-extrabold text-ink">다음 해 연간 계약은 4분기~1분기에 제안</p>
            </div>
            <div className="grid grid-cols-12 gap-1.5">
              {MONTHS.map((m) => {
                const k = seg(m);
                const propose = m >= 10 || m <= 3;
                return (
                  <div key={m} className="flex flex-col gap-1.5">
                    <div className={`flex h-[52px] items-center justify-center rounded-lg text-[19px] font-bold ${SEG[k].cls}`}>{m}월</div>
                    <div className={`h-2.5 rounded-full ${propose ? 'bg-yellow' : 'bg-transparent'}`} />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 grid grid-cols-12 gap-1.5 text-[17px] font-semibold text-fg-2">
              <span className="col-span-3">사업계획</span>
              <span className="col-span-7">방학·학기 중 캠프</span>
              <span className="col-span-2">정산</span>
            </div>
          </div>
        </Appear>
      </div>
    </Frame>
  );
}
