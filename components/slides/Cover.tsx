'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check, Radio } from 'lucide-react';
import { Wordmark } from '@/components/ui/Logo';
import { EASE, Reveal } from '@/components/ui/motion';

/* 오른쪽에 흐르는 실제 제품 화면 (데모 사이트 캡처) */
const COL_A = ['join', 'profile', 'ws-s3', 'deck-editor', 'projector', 'ws-s6'];
const COL_B = ['team-meet', 'console', 'ws-s5', 'present', 'ws-s8', 'ws-s10'];

function ScreenColumn({ shots, dir, dur }: { shots: string[]; dir: 'up' | 'down'; dur: number }) {
  const list = [...shots, ...shots];
  return (
    <div className="w-[440px] shrink-0">
      <div className={dir === 'up' ? 'marquee-up' : 'marquee-down'} style={{ ['--dur' as string]: `${dur}s` }}>
        {list.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={`${s}-${i}`} src={`/screens/${s}.webp`} alt="" className="mb-7 block w-full rounded-[16px] shadow-deep ring-1 ring-white/10" />
        ))}
      </div>
    </div>
  );
}

const STATUS = [
  { icon: Check, text: '전 기능 개발 완료', tone: 'bg-success text-white' },
  { icon: Radio, text: '서울 캠퍼스타운 대학에서 연 2회 캠프 운영 중', tone: 'bg-yellow text-ink' },
  { icon: ArrowRight, text: '2027년 신규 대학 도입 준비', tone: 'bg-white/15 text-white' },
];

export default function Cover() {
  return (
    <div className="on-dark absolute inset-0 overflow-hidden bg-ink text-white">
      {/* 제품 화면 흐름 */}
      <motion.div
        className="absolute -right-[150px] -top-[260px] flex h-[1600px] gap-7"
        style={{ rotate: -9 }}
        initial={{ opacity: 0, x: 80 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.15 }}
      >
        <ScreenColumn shots={COL_A} dir="up" dur={70} />
        <ScreenColumn shots={COL_B} dir="down" dur={80} />
      </motion.div>
      {/* 글자를 읽기 쉽게 왼쪽을 덮는 그라데이션 */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#17150f_0%,#17150f_46%,rgba(23,21,15,0.82)_60%,rgba(23,21,15,0.15)_82%,rgba(23,21,15,0)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[220px] bg-gradient-to-t from-ink to-transparent" />
      <div className="pointer-events-none absolute -left-[200px] top-[180px] h-[700px] w-[900px] rounded-full bg-arena/25 blur-[140px]" />

      <div className="relative flex h-full w-[1120px] flex-col px-[120px] pb-[84px] pt-[88px]">
        <Reveal y={10}>
          <Wordmark className="text-[30px] text-white" />
        </Reveal>

        <div className="my-auto">
          <Reveal delay={0.05} y={12}>
            <p className="mb-7 text-[26px] font-semibold text-white/65">대학 창업캠프 운영 플랫폼</p>
          </Reveal>
          <Reveal delay={0.12} y={24}>
            <h1 className="text-[116px] font-extrabold leading-[1.08] tracking-[-0.045em]">
              창업캠프의 하루를
              <br />
              <span className="text-yellow">진짜 사업계획</span>으로
            </h1>
          </Reveal>
          <Reveal delay={0.24} y={16}>
            <p className="mt-9 text-[31px] font-medium leading-[1.5] text-white/75">
              모든 팀이 문제 정의부터 발표 덱까지
              <br />
              완성하게 하는 캠프 운영 플랫폼
            </p>
          </Reveal>
          <div className="mt-12 flex flex-col items-start gap-3.5">
            {STATUS.map((s, i) => (
              <Reveal key={s.text} delay={0.4 + i * 0.1} y={10}>
                <p className="flex items-center gap-4 text-[25px] font-bold">
                  <span className={`grid h-9 w-9 place-items-center rounded-full ${s.tone}`}>
                    <s.icon size={19} strokeWidth={3} />
                  </span>
                  {s.text}
                </p>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={0.7} y={8}>
          <p className="whitespace-nowrap text-[21px] text-white/60">IR Deck · 2026. 12 · 고려대학교 일반대학원 첨단기술비즈니스학과 유선화, 이학준</p>
        </Reveal>
      </div>
    </div>
  );
}
