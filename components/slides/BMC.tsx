'use client';

import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import Frame from '@/components/ui/Frame';
import { useSteps } from '@/components/ui/build';
import { BASE_DELAY, EASE, Reveal } from '@/components/ui/motion';

type BlockId = 'kp' | 'ka' | 'kr' | 'vp' | 'cr' | 'ch' | 'cs' | 'cost' | 'rev';

/**
 * 항목: 글자만, 또는 위에 작은 꼬리표(tag) · 아래 줄에 작은 글씨 부연 설명(sub)이 붙는 항목.
 * 글자 속 '\n' 은 그 자리에서 줄을 바꾼다.
 */
type ItemObj = { t: string; sub?: string; tag?: string };
type Item = string | ItemObj;

const BLOCKS: Record<BlockId, { title: string; items: Item[] }> = {
  kp: { title: '핵심 파트너', items: [{ t: '파트너사(AI 스타트업)', sub: '개발 총괄 겸임, 강사진' }, '대학 창업지원단,\n캠퍼스타운 사업단', 'LLM API 제공사'] },
  ka: { title: '핵심 활동', items: ['캠프 운영과 단계 콘텐츠 개선', '예산 시기에 맞춘 연간 계약 영업'] },
  kr: { title: '핵심 자원', items: ['개발 완료된\n10단계 워크시트 플랫폼', '대표의 창업 지원\n실무 경험 및 네트워크'] },
  vp: {
    title: '가치 제안',
    items: [
      // 칸이 좁아 저절로 줄이 바뀌면 한 단어만 넘어가므로, 줄바꿈 자리를 정해 둔다
      { tag: '기관', t: 'AI 창업 교육 실적과\n단계별 기록' },
      { tag: '학생', t: '손에 남는 산출물 6종과\nIR 발표 덱' },
      { tag: '강사', t: '적은 인력으로\n모든 팀 동시 운영' },
    ],
  },
  cr: { title: '고객 관계', items: ['결과 리포트로 다음 해 계약 제안', '구독 강사 온보딩·템플릿 공유'] },
  ch: { title: '채널', items: ['창업지원단 실무자 네트워크', '현장 시연 · 운영사 파트너십'] },
  cs: { title: '고객 세그먼트', items: ['① 서울 캠퍼스타운·RISE 수행 대학의 창업지원조직', '② 외부 창업 강사·교육 운영사'] },
  cost: { title: '비용 구조', items: ['인건비(개발·운영·영업) · 캠프 현장 인력비(파트너사 강사료 포함) · AI 토큰 · 서버'] },
  rev: { title: '수익원', items: ['연간 캠프 패키지 4,000만 원 (단건 2,000만 원)', '강사 구독 월 50만 / 100만 원 · AI 토큰 1인당 3,000원'] },
};

const FLOW: { label: string; desc: string; on: BlockId[] }[] = [
  { label: '대학 예산', desc: '창업지원단이 예산 시기에 연간 패키지를 삽니다', on: ['cs', 'ch', 'ka', 'rev'] },
  { label: '캠프', desc: '플랫폼과 파트너 강사진이 하루를 산출물과 기록으로 바꿉니다', on: ['kp', 'ka', 'kr', 'vp', 'cost'] },
  { label: '강사 확산', desc: '같은 시스템을 외부 강사·운영사가 구독해 자기 캠프를 엽니다', on: ['cs', 'cr', 'ch', 'rev'] },
];

function Block({ id, lit, focus, className = '', dark = false, delay = 0 }: { id: BlockId; lit: boolean; focus: boolean; className?: string; dark?: boolean; delay?: number }) {
  const b = BLOCKS[id];
  const tagged = b.items.some((it) => typeof it !== 'string' && !!it.tag);
  return (
    <motion.div
      className={`relative rounded-[18px] px-6 py-5 ${dark ? 'bg-ink text-white' : 'bg-white'} ${className}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{
        opacity: lit ? 1 : 0.3,
        y: 0,
        boxShadow: focus ? '0 0 0 3px #2b4bff, 0 14px 30px -12px rgba(43,75,255,.45)' : '0 0 0 1px rgba(23,21,15,.06)',
      }}
      transition={{ opacity: { duration: 0.45 }, boxShadow: { duration: 0.45 }, y: { delay: BASE_DELAY + delay, duration: 0.5, ease: EASE } }}
    >
      <p className={`mb-2.5 text-[20px] font-extrabold ${dark ? 'text-yellow' : 'text-arena'}`}>{b.title}</p>
      <ul className={tagged ? 'space-y-5' : 'space-y-2'}>
        {b.items.map((it) => {
          const o: ItemObj = typeof it === 'string' ? { t: it } : it;
          return (
            <li key={o.t} className={`whitespace-pre-line leading-snug ${dark ? 'text-[23px] font-bold' : 'text-[20px] font-medium text-fg-2'}`}>
              {o.tag && (
                <span className={`mb-2 inline-block rounded-[8px] px-3 py-1.5 text-[16px] font-extrabold leading-none ${dark ? 'bg-arena text-white' : 'bg-tint-blue text-arena'}`}>
                  {o.tag}
                </span>
              )}
              <span className="block">{o.t}</span>
              {o.sub && <span className={`mt-0.5 block text-[17px] font-medium ${dark ? 'text-white/60' : 'text-muted'}`}>{o.sub}</span>}
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}

export default function BMC() {
  const { step, set } = useSteps(3);
  const flow = step > 0 ? FLOW[step - 1] : null;
  const on = new Set<BlockId>(flow ? flow.on : (Object.keys(BLOCKS) as BlockId[]));
  const lit = (id: BlockId) => on.has(id);
  const focus = (id: BlockId) => !!flow && on.has(id);

  return (
    <Frame
      chapter="market"
      title="STARTUP ARENA 비즈니스모델 캔버스"
      aside={
        <Reveal delay={0.2} y={8} className="flex items-center gap-2">
          {FLOW.map((fl, i) => (
            <div key={fl.label} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => set(step === i + 1 ? 0 : i + 1)}
                className={`rounded-full px-4 py-2 text-[18px] font-bold transition ${step === i + 1 ? 'bg-arena text-white shadow-float' : 'bg-white text-fg-2 shadow-sheet hover:text-ink'}`}
              >
                {i + 1} {fl.label}
              </button>
              {i < FLOW.length - 1 && <ChevronRight size={18} className="text-faint" />}
            </div>
          ))}
        </Reveal>
      }
      source="가격과 고객 정의는 비즈니스 모델 장과 같은 값입니다. 파트너사 강사료와 개발 총괄 보수는 계약으로 확정할 예정입니다."
      bodyClassName="pt-9 pb-4"
    >
      <div className="flex h-full flex-col gap-4">
        <div className="grid min-h-0 flex-1 grid-cols-5 grid-rows-2 gap-4">
          <Block id="kp" lit={lit('kp')} focus={focus('kp')} className="row-span-2" delay={0} />
          <Block id="ka" lit={lit('ka')} focus={focus('ka')} delay={0.05} />
          <Block id="vp" lit={lit('vp')} focus={focus('vp')} className="row-span-2" dark delay={0.1} />
          <Block id="cr" lit={lit('cr')} focus={focus('cr')} delay={0.15} />
          <Block id="cs" lit={lit('cs')} focus={focus('cs')} className="row-span-2" delay={0.2} />
          <Block id="kr" lit={lit('kr')} focus={focus('kr')} delay={0.1} />
          <Block id="ch" lit={lit('ch')} focus={focus('ch')} delay={0.2} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Block id="cost" lit={lit('cost')} focus={focus('cost')} delay={0.25} />
          <Block id="rev" lit={lit('rev')} focus={focus('rev')} delay={0.3} />
        </div>
        <div className="h-[64px]">
          {flow && (
            <motion.p
              key={step}
              className="flex h-full items-center justify-center gap-3 rounded-[16px] bg-ink px-6 text-[25px] font-bold text-white"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="rounded-full bg-yellow px-3 py-0.5 text-[19px] font-extrabold text-ink">
                {step}. {flow.label}
              </span>
              {flow.desc}
            </motion.p>
          )}
        </div>
      </div>
    </Frame>
  );
}
