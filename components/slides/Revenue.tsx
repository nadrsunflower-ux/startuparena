'use client';

import { motion } from 'framer-motion';
import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import Frame from '@/components/ui/Frame';
import { CountUp, EASE, Reveal } from '@/components/ui/motion';
import { PRICE } from '@/lib/data';

/** seat: 구독 강사 1명이 1년 동안 여는 캠프의 참가자 수 */
type V = { schools: number; basic: number; pro: number; seat: number };

/*
 * AI 토큰은 구독 강사·운영사가 여는 캠프의 참가자에게만 붙습니다(대학 연간 패키지는 AI 비용 포함).
 * 2029 SOM의 비율(구독 35명 → 참가자 약 16,700명)과 같게, 강사 1명당 연 480명(월 1회 × 40명)을
 * 2027년부터 똑같이 적용합니다. 운영사 Pro는 동시 캠프 2개라 참가자를 2배로 셉니다.
 */
const SEAT = 480;
const PRO_CAMPS = 2;

const PRESETS: { id: string; label: string; total: string; note: string; v: V }[] = [
  { id: '2027', label: '2027 계획', total: '1.8억', note: '위탁 8회(4개교) + 구독 3명 + AI 토큰', v: { schools: 4, basic: 3, pro: 0, seat: SEAT } },
  { id: '2028', label: '2028 계획', total: '4.3억', note: '위탁 12회(6개교) + 구독 25명 + AI 토큰', v: { schools: 6, basic: 25, pro: 0, seat: SEAT } },
  { id: '2029', label: '2029 SOM', total: '5.4억', note: '위탁 7개교 + 구독 35명 + AI 토큰', v: { schools: 7, basic: 35, pro: 0, seat: SEAT } },
];

const won = (manwon: number) => manwon / 10000; // 만 원 → 억 원

export default function Revenue() {
  const [v, setV] = useState<V>(PRESETS[2].v);
  const [preset, setPreset] = useState<string | null>('2029');

  const consign = won(v.schools * PRICE.annualPackage);
  const sub = won(v.basic * PRICE.basic * 12) + won(v.pro * PRICE.pro * 12);
  const people = (v.basic + v.pro * PRO_CAMPS) * v.seat; // 구독 캠프 참가자 = AI 토큰 쓰는 사람
  const token = won((people * PRICE.token) / 10000);
  const total = consign + sub + token;
  const license = total > 0 ? ((sub + token) / total) * 100 : 0;
  const gp = consign * PRICE.marginConsign + sub * PRICE.marginSub;

  const set = (k: keyof V, n: number) => {
    setPreset(null);
    setV((o) => ({ ...o, [k]: n }));
  };

  const sliders: { k: keyof V; label: string; min: number; max: number; step: number; show: string; sub: string }[] = [
    { k: 'schools', label: '연간 패키지 대학', min: 0, max: 20, step: 1, show: `${v.schools}개교`, sub: `× 4,000만 원 · 캠프 ${v.schools * 2}회` },
    { k: 'basic', label: '구독 강사 Basic', min: 0, max: 80, step: 1, show: `${v.basic}명`, sub: '× 월 50만 원 × 12개월' },
    { k: 'pro', label: '구독 운영사 Pro', min: 0, max: 20, step: 1, show: `${v.pro}곳`, sub: '× 월 100만 원 × 12개월' },
    {
      k: 'seat',
      label: '구독 캠프 참가자',
      min: 0,
      max: 1200,
      step: 40,
      show: `강사당 연 ${v.seat}명`,
      sub: `AI 토큰: 구독 캠프 참가자 ${people.toLocaleString('ko-KR')}명 × 1인당 3,000원`,
    },
  ];

  const segs = [
    { label: '위탁 (연간 패키지)', value: consign, color: '#2b4bff', text: '#fff' },
    { label: '강사 구독', value: sub, color: '#ffffff', text: '#17150f' },
    { label: 'AI 토큰 (구독 캠프)', value: token, color: '#ffd400', text: '#17150f' },
  ];

  return (
    <Frame
      chapter="market"
      source="가격은 앞 장(비즈니스 모델)과 같은 값이며, 2027·2028 계획과 2029 SOM은 계획 가정입니다. AI 토큰은 구독 강사·운영사 캠프 참가자에게만 붙습니다(대학 패키지는 AI 비용 포함). 강사 1명당 연 480명(월 1회 × 40명), 운영사는 동시 캠프 2개로 2배 가정. 매출총이익은 위탁 55%·구독 80% 가정이며 AI 토큰은 넣지 않았습니다."
      bodyClassName="pt-6 pb-6"
    >
      {/* 제목 없이 장 표시줄 바로 아래부터 프리셋 · 결과 · 조작을 크게 채운다 */}
      <div className="flex h-full flex-col gap-7">
        {/* 프리셋 */}
        <Reveal y={10} className="grid grid-cols-3 gap-5">
          {PRESETS.map((p) => {
            const on = preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreset(p.id);
                  setV(p.v);
                }}
                className={`flex items-center justify-between rounded-[20px] border-[3px] px-8 py-6 text-left transition ${on ? 'border-arena bg-white shadow-float' : 'border-transparent bg-white/60 hover:bg-white'}`}
              >
                <span>
                  <span className={`block text-[30px] font-extrabold ${on ? 'text-arena' : 'text-ink'}`}>{p.label}</span>
                  <span className="mt-1 block text-[19px] text-muted">{p.note}</span>
                </span>
                <span className={`num text-[50px] font-extrabold ${on ? 'text-arena' : 'text-fg-2'}`}>{p.total}</span>
              </button>
            );
          })}
        </Reveal>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_640px] gap-7">
          {/* 결과 */}
          <Reveal delay={0.1} className="flex flex-col rounded-[28px] bg-ink px-12 py-11 text-white shadow-float">
            <div className="flex items-end justify-between gap-8">
              <div>
                <p className="text-[25px] font-bold text-white/60">연 매출</p>
                <p className="mt-2 flex items-baseline gap-3 text-yellow">
                  <span className="num text-[190px] font-extrabold leading-[0.9] tracking-[-0.04em]">
                    <CountUp to={total} decimals={1} duration={0.9} delay={0.3} />
                  </span>
                  <span className="text-[62px] font-extrabold text-white">억 원</span>
                </p>
              </div>
              <div className="pb-4 text-right">
                <p className="text-[21px] text-white/55">매출총이익 (가정)</p>
                <p className="text-[48px] font-extrabold">
                  약 <CountUp to={gp} decimals={1} duration={0.9} delay={0.4} />억
                </p>
              </div>
            </div>

            <div className="mt-10 flex h-[80px] overflow-hidden rounded-2xl bg-white/10">
              {segs.map((sg) => (
                <motion.div
                  key={sg.label}
                  className="flex items-center justify-center overflow-hidden whitespace-nowrap text-[23px] font-bold"
                  style={{ background: sg.color, color: sg.text }}
                  animate={{ width: total > 0 ? `${(sg.value / total) * 100}%` : '0%' }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  {sg.value / Math.max(total, 0.01) > 0.1 && `${sg.value.toFixed(1)}억`}
                </motion.div>
              ))}
            </div>
            <div className="mt-4 flex gap-8 text-[21px] text-white/75">
              {segs.map((sg) => (
                <span key={sg.label} className="flex items-center gap-2.5">
                  <span className="h-4 w-4 rounded-sm" style={{ background: sg.color }} />
                  {sg.label} {sg.value.toFixed(2)}억
                </span>
              ))}
            </div>

            <div className="mt-auto flex items-end gap-10 border-t border-white/12 pt-8">
              <div>
                <p className="text-[23px] font-bold text-white/60">라이선스 매출 비중</p>
                <p className={`num mt-1 text-[88px] font-extrabold leading-none ${license >= 30 ? 'text-yellow' : 'text-white'}`}>
                  <CountUp to={license} duration={0.8} delay={0.35} />%
                </p>
              </div>
              <div className="flex-1 pb-3">
                <div className="relative h-5 rounded-full bg-white/12">
                  <motion.div className="h-5 rounded-full bg-yellow" animate={{ width: `${Math.min(100, license)}%` }} transition={{ duration: 0.5 }} />
                  <span className="absolute -top-2 h-9 w-[3px] rounded bg-white" style={{ left: '30%' }} />
                </div>
                <p className="mt-4 text-[20px] font-semibold text-white/70">
                  <span className="text-white">▲ 30%</span> 넘으면 Phase 3 완료 — 강사 구독 모델이 본격적으로 작동
                </p>
              </div>
            </div>
          </Reveal>

          {/* 조작 */}
          <Reveal delay={0.2} className="flex flex-col rounded-[28px] bg-white px-10 py-9 shadow-sheet">
            <p className="flex items-center gap-2 text-[22px] font-bold text-muted">
              <SlidersHorizontal size={22} /> 움직여 보기 {preset === null && <span className="ml-auto rounded-full bg-tint-yellow px-3 py-0.5 text-[16px] text-[#7a5b00]">직접 조정한 값</span>}
            </p>
            <div className="mt-5 flex flex-1 flex-col justify-between">
              {sliders.map((sl) => {
                const val = v[sl.k];
                return (
                  <div key={sl.k}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[27px] font-extrabold">{sl.label}</span>
                      <span className="num text-[30px] font-extrabold text-arena">{sl.show}</span>
                    </div>
                    <p className="mb-2 text-[18px] text-muted">{sl.sub}</p>
                    <input
                      type="range"
                      className="arena-range"
                      min={sl.min}
                      max={sl.max}
                      step={sl.step}
                      value={val}
                      aria-label={sl.label}
                      onChange={(e) => set(sl.k, Number(e.target.value))}
                      style={{ ['--fill' as string]: `${((val - sl.min) / (sl.max - sl.min)) * 100}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </Frame>
  );
}
