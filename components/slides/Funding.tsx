'use client';

import { motion } from 'framer-motion';
import Frame, { Hl } from '@/components/ui/Frame';
import { Appear, useSteps } from '@/components/ui/build';
import { BASE_DELAY, CountUp, EASE, Reveal } from '@/components/ui/motion';
import { FUNDING } from '@/lib/data';

const H = 196; // 폭포 그래프 높이(px) = 2.85억
const px = (v: number) => (v / FUNDING.opex) * H;

const BARS = [
  { label: '18개월 운영비', v: FUNDING.opex, from: 0, color: '#17150f', text: '2.85억' },
  { label: '매출총이익', sub: '운영비의 약 77%', v: FUNDING.grossProfit, from: FUNDING.opex - FUNDING.grossProfit, color: '#8093ff', text: '−2.2억' },
  { label: '정산 지연 대비', sub: '여유분', v: FUNDING.buffer, from: FUNDING.opex - FUNDING.grossProfit, color: '#ffd400', text: '+0.5억' },
  { label: '외부 자금', v: FUNDING.opex - FUNDING.grossProfit + FUNDING.buffer, from: 0, color: '#2b4bff', text: '약 1.2억' },
];

const STAGES = [
  { n: '①', name: '비희석', when: '2027 상반기', src: '모두의 창업 프로젝트 등 정부 창업지원사업 + 캠프 매출', next: '유료 캠프 누적 4회 · 법인 설립과 코드 귀속 · C대 신규 법인 계약' },
  { n: '②', name: '프리시드', when: '2027 하반기', src: '엔젤·액셀러레이터 (①에서 못 채운 금액)', next: '연간 계약 4곳 · 갱신 2곳 · 유료 구독 10명' },
  { n: '③', name: '시드', when: '2028 하반기', src: 'TIPS 연계 등', next: '활성 대학 6곳 · 라이선스 매출 비중 30% 이상' },
];

export default function Funding() {
  const { step } = useSteps(1);
  return (
    <Frame
      chapter="team"
      title={
        <>
          외부 자금 <Hl>약 1.2억 원</Hl>으로,
          <br />
          재계약과 라이선스 확산을 증명합니다
        </>
      }
      source="급여·채용 시점·마진·매출은 모두 계획 가정입니다. 정부 지원금은 선정 결과에 따라 달라집니다. 기업가치와 지분율은 정하지 않았으며 투자자와 협의합니다."
    >
      <div className="grid h-full grid-cols-[780px_1fr] gap-14">
        {/* 얼마가, 왜 */}
        <div className="flex flex-col">
          <Reveal y={10} className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[24px] font-bold text-muted">18개월 동안 필요한 외부 자금</p>
              <p className="mt-1 flex items-baseline gap-3 text-arena">
                <span className="text-[56px] font-extrabold">약</span>
                <span className="num text-[132px] font-extrabold leading-[0.95] tracking-[-0.04em]">
                  <CountUp to={FUNDING.need} decimals={1} duration={1.2} delay={0.4} />
                </span>
                <span className="text-[56px] font-extrabold">억 원</span>
              </p>
            </div>
            <p className="max-w-[300px] pb-3 text-[20px] font-semibold leading-snug text-fg-2">첫 채용(전담 개발자)을 앞당기고 정산 공백을 메우는 데 씁니다</p>
          </Reveal>

          {/* 폭포 그래프 */}
          <div className="mt-6 grid flex-1 grid-cols-4 items-end gap-5">
            {BARS.map((b, i) => (
              <div key={b.label} className="flex flex-col items-center">
                <div className="relative w-full" style={{ height: H }}>
                  <motion.div
                    className="absolute inset-x-3 rounded-[10px]"
                    style={{ background: b.color, bottom: px(b.from), originY: 1 }}
                    initial={{ height: 0 }}
                    animate={{ height: px(b.v) }}
                    transition={{ delay: BASE_DELAY + 0.3 + i * 0.25, duration: 0.6, ease: EASE }}
                  />
                  <motion.span
                    className={`absolute inset-x-0 text-center text-[24px] font-extrabold ${i === 3 ? 'text-arena' : ''}`}
                    style={{ bottom: px(b.from + b.v) + 8 }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: BASE_DELAY + 0.6 + i * 0.25 }}
                  >
                    {b.text}
                  </motion.span>
                </div>
                <p className={`mt-3 text-center text-[19px] font-bold leading-tight ${i === 3 ? 'text-arena' : ''}`}>{b.label}</p>
                <p className="h-[22px] text-center text-[16px] text-muted">{b.sub ?? ''}</p>
              </div>
            ))}
          </div>

          {/* 운영비 구성 */}
          <Reveal delay={0.9} y={8} className="mt-5">
            <p className="mb-2 text-[18px] font-bold text-muted">18개월 운영비 2.85억 원의 구성</p>
            <div className="flex h-[38px] overflow-hidden rounded-xl">
              {FUNDING.opexMix.map((o) => (
                <div
                  key={o.label}
                  className="flex items-center justify-center whitespace-nowrap px-2 text-[16px] font-bold"
                  style={{ width: `${o.pct}%`, background: o.color, color: o.color === '#ffd400' ? '#17150f' : '#fff' }}
                >
                  {o.pct >= 20 ? `${o.label} ${o.value}억 (${o.pct}%)` : ''}
                </div>
              ))}
            </div>
            <p className="mt-1.5 flex justify-end gap-4 text-[16px] text-muted">
              {FUNDING.opexMix
                .filter((o) => o.pct < 20)
                .map((o) => (
                  <span key={o.label} className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm" style={{ background: o.color }} />
                    {o.label} {o.value}억 ({o.pct}%)
                  </span>
                ))}
            </p>
          </Reveal>
        </div>

        {/* 어떻게 채우고, 다음으로 */}
        <div className="flex flex-col">
          <Appear on={step >= 1} y={10}>
            <p className="mb-4 text-[24px] font-bold text-muted">어떻게 채우고, 언제 다음 단계로 가는가</p>
          </Appear>
          <div className="flex flex-1 flex-col gap-4">
            {STAGES.map((s, i) => (
              <Appear key={s.name} on={step >= 1} x={26} y={0} delay={i * 0.12} className="flex flex-1">
                <div className={`flex flex-1 flex-col justify-center rounded-[22px] px-8 py-5 ${i < 2 ? 'bg-white shadow-sheet' : 'bg-white/55 ring-2 ring-line-strong/25'}`}>
                  <div className="flex items-baseline gap-3">
                    <span className="text-[30px] font-extrabold text-arena">{s.n}</span>
                    <span className="text-[32px] font-extrabold tracking-[-0.02em]">{s.name}</span>
                    <span className="mono text-[19px] font-bold text-muted">{s.when}</span>
                  </div>
                  <p className="mt-1 text-[20px] text-fg-2">{s.src}</p>
                  <p className="mt-2.5 flex gap-2 text-[19px] font-bold leading-snug">
                    <span className="shrink-0 text-arena">다음 조건</span>
                    {s.next}
                  </p>
                </div>
              </Appear>
            ))}
          </div>
          <Appear on={step >= 1} y={10} delay={0.4} className="mt-4">
            <p className="rounded-[16px] bg-ink px-6 py-3.5 text-[21px] font-bold text-white">
              <span className="text-yellow">①과 ②</span>를 합쳐 약 1.2억 원을 채웁니다
            </p>
          </Appear>
        </div>
      </div>
    </Frame>
  );
}
