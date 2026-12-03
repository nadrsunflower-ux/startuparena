'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Check, ChevronRight, MonitorCog } from 'lucide-react';
import { useDeck } from '@/components/deck/DeckContext';
import Frame, { Hl } from '@/components/ui/Frame';
import { BASE_DELAY, EASE, Reveal } from '@/components/ui/motion';

const JOURNEY = [
  { n: 1, name: '입장', desc: '코드와 닉네임만으로 입장', shot: 'join', sim: 'sim-join' },
  { n: 2, name: '진단·팀 매칭', desc: '38문항 검사 후 자동 팀 편성', shot: 'profile', sim: 'sim-match' },
  { n: 3, name: '워크시트 10단계', desc: 'AI 코치 질문에 답하고 팀이 확정', shot: 'ws-s3', sim: 'sim-worksheet' },
  { n: 4, name: '발표 덱', desc: '확정 내용이 슬라이드에 자동 입력', shot: 'deck-editor', sim: 'sim-deck' },
  { n: 5, name: '발표·심사', desc: '4개 항목 심사 후 리더보드 공개', shot: 'projector', sim: 'sim-judge' },
];

const CONSOLE = ['시간표 자동', '타이머 조정', '전체 공지', '팀별 진행률', '화면 관전', '늦게 온 학생 배정', '재입장 PIN', 'AI 비용 한도'];

export default function Product() {
  const { gotoId } = useDeck();
  return (
    <Frame
      chapter="product"
      title={
        <>
          입장부터 리더보드까지
          <br />
          창업 전 과정을 <Hl>시뮬레이션</Hl>합니다.
        </>
      }
      aside={
        <Reveal delay={0.3} y={8}>
          <span className="flex items-center gap-2.5 rounded-full bg-success px-6 py-3 text-[22px] font-bold text-white shadow-sheet">
            <Check size={22} strokeWidth={3} /> 전 기능 개발 완료
          </span>
        </Reveal>
      }
      source="화면: 데모 사이트(startup-arena-demo.vercel.app) 캡처. 화면 속 대학명·참가자 이름·점수는 시연용 가상 데이터입니다."
      bodyClassName="pt-10 pb-4"
    >
      <div className="flex h-full flex-col justify-center gap-7">
        {/* 학생의 하루 */}
        <div className="grid grid-cols-5 gap-10">
          {JOURNEY.map((j, i) => (
            <div key={j.n} className="relative flex">
              <motion.button
                type="button"
                onClick={() => gotoId(j.sim)}
                className="group flex h-full flex-1 flex-col overflow-hidden rounded-[22px] bg-white text-left shadow-sheet transition hover:-translate-y-1 hover:shadow-float"
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: BASE_DELAY + 0.1 + i * 0.09, duration: 0.55, ease: EASE }}
              >
                <div className="relative overflow-hidden bg-canvas-deep">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/screens/${j.shot}.webp`} alt={`${j.name} 실제 화면`} className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
                  <span className="absolute left-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-arena text-[21px] font-extrabold text-white shadow-float">{j.n}</span>
                </div>
                <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
                  <p className="text-[29px] font-extrabold leading-tight tracking-[-0.02em]">{j.name}</p>
                  <p className="mt-2 flex-1 text-[20px] leading-snug text-fg-2">{j.desc}</p>
                  <p className="mt-3 flex items-center gap-1 text-[17px] font-bold text-arena">
                    시연 {j.n} 보기 <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                  </p>
                </div>
              </motion.button>
              {i < JOURNEY.length - 1 && <ChevronRight size={26} className="absolute -right-[33px] top-1/2 -translate-y-1/2 text-faint" />}
            </div>
          ))}
        </div>

        {/* 강사 콘솔: 전 과정을 받침 */}
        <motion.button
          type="button"
          onClick={() => gotoId('sim-console')}
          className="group flex items-center gap-8 rounded-[22px] bg-ink px-8 py-6 text-left text-white shadow-float"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: BASE_DELAY + 0.6, duration: 0.55, ease: EASE }}
        >
          <div className="flex shrink-0 items-center gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-yellow text-ink">
              <MonitorCog size={32} />
            </span>
            <div>
              <p className="text-[30px] font-extrabold leading-tight">강사 콘솔</p>
              <p className="text-[18px] font-semibold text-white/60">1~5 전 과정을 한 화면에서</p>
            </div>
          </div>
          <div className="flex flex-1 flex-wrap gap-2.5">
            {CONSOLE.map((c) => (
              <span key={c} className="rounded-full bg-white/10 px-4 py-1.5 text-[19px] font-semibold">
                {c}
              </span>
            ))}
          </div>
          <span className="flex shrink-0 items-center gap-1 text-[18px] font-bold text-yellow">
            시연 6 보기 <ArrowRight size={17} className="transition group-hover:translate-x-1" />
          </span>
        </motion.button>
      </div>
    </Frame>
  );
}
