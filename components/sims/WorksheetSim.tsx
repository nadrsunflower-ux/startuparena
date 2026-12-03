'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Brain, Check, Lightbulb, Lock, MessageSquare, Pencil, Sparkles, Timer, WandSparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDeck } from '@/components/deck/DeckContext';
import SlideFrame from '@/components/ui/SlideFrame';
import { Initial } from '@/components/ui/Avatar';
import { CountUp, EASE } from '@/components/ui/motion';
import { STEPS } from '@/lib/data';
import { Points, ShotsProvider, SimControls, useTimeline, useTyped } from './kit';

const DURATIONS = [1300, 1500, 3800, 5800, 1500, 3400, 1900, 4800];

const POINTS = [
  { from: 0, title: '10단계 워크시트', body: 'S2 아이템 카테고리부터 S11 팀·협력망까지. 단계마다 팀원과 몇 분 이야기하고 팀장이 적어요.' },
  { from: 1, title: 'AI 코치가 채점하고 질문', body: '기준 점수에 못 미치면 약한 축을 짚고 질문해요. 답을 대신 써 주지 않아요.' },
  { from: 6, title: '기준을 넘어야 확정', body: '기준을 넘으면 팀이 ‘확정’을 눌러요. 확정 시각과 점수가 단계별 기록으로 남아요.' },
  { from: 7, title: '확정할 때마다 산출물 누적', body: '10단계가 끝나면 문제 정의·경쟁표·페르소나·BM까지 사업계획의 뼈대가 모여 있어요.' },
];
const BEATS = POINTS.map((p) => p.from);

const SHOTS = [
  { src: '/screens/ws-s3.webp', caption: 'S3 문제 탐색 — 주제 정하기와 AI 코치(우리 팀 답을 기억)' },
  { src: '/screens/ws-s5.webp', caption: 'S5 경쟁사 리서치 — 고객이 지금 버티는 법을 경쟁사로' },
  { src: '/screens/ws-s6.webp', caption: 'S6 목표 고객 — 해결책 카드를 골라 고객 이야기를 시작' },
  { src: '/screens/ws-s8.webp', caption: 'S8 비즈니스 모델 — 돈 내는 사람 고르기' },
  { src: '/screens/ws-s9.webp', caption: 'S9 제품 구현 시각화 — 제품 모양 고르기(AI 추천)' },
  { src: '/screens/ws-s10.webp', caption: 'S10 마케팅·영업 — AI가 찾은 채널' },
];

const FIELDS = [
  { label: '누가', v1: '자취생', v2: '졸업·교환학생으로 방을 빼는 4학년 자취생', who: '박서연', color: '#06b6d4' },
  { label: '언제·어디서', v1: '이사할 때', v2: '2월·8월 셋째 주, 계약 만료 3~5일 전 원룸', who: '강도윤', color: '#d946ef' },
  { label: '무엇이 곤란한가요', v1: '가전 버리기가 귀찮음', v2: '냉장고·전자레인지·행거를 처분해야 하는데 무료나눔에 올려도 가져갈 사람이 안 와요', who: '이하람', color: '#8b5cf6' },
  { label: '지금은 어떻게 버티고, 무엇을 잃나요', v1: '', v2: '당근 무료나눔 → 안 되면 스티커 붙여 골목에 내놓음 · 사흘 연락 대기, 스티커 값, 혼자 냉장고 옮기는 위험', who: '정민재', color: '#22a34a' },
];

const AXES = [
  { name: '고객 특정', v1: 7, v2: 18 },
  { name: '시점·상황', v1: 6, v2: 17 },
  { name: '곤란함의 구체성', v1: 13, v2: 17 },
  { name: '지금 대안', v1: 9, v2: 16 },
  { name: '잃는 것', v1: 7, v2: 16 },
];
const PASS = 70;

const MEMBERS = [
  { name: '발표자', color: '#f97316' },
  { name: '강도윤', color: '#d946ef' },
  { name: '박서연', color: '#06b6d4' },
  { name: '이하람', color: '#8b5cf6' },
  { name: '정민재', color: '#22a34a' },
  { name: '오유진', color: '#ec4899' },
];

export default function WorksheetSim() {
  const tl = useTimeline(DURATIONS, { beats: BEATS });
  const s = tl.step;
  const { gotoId } = useDeck();

  const scored1 = s >= 2;
  const revising = s === 3;
  const revised = s >= 4;
  const scoring = s === 1 || s === 4;
  const scored2 = s >= 5;
  const confirmed = s >= 6;
  const score = scored2 ? 84 : scored1 ? 42 : null;

  /* S4~S11 빨리 감기 */
  const [ff, setFf] = useState(0); // 추가로 확정된 단계 수 (0~8)
  useEffect(() => {
    if (s < 7) {
      setFf(0);
      return;
    }
    if (s > 7) {
      setFf(8);
      return;
    }
    setFf(0);
    const t = setInterval(() => setFf((v) => (v >= 8 ? v : v + 1)), 520);
    return () => clearInterval(t);
  }, [s]);

  const confirmedCount = 1 + (confirmed ? 1 : 0) + ff; // S2는 이미 확정
  const currentIdx = Math.min(9, confirmedCount); // 지금 진행 중인 단계 인덱스
  const cur = STEPS[confirmed && s >= 7 ? currentIdx : 1];
  const allDone = confirmedCount >= 10;
  const memory = 3 + (confirmed ? 2 : 0) + ff * 2;
  const timer = s >= 7 ? `${String(Math.max(2, 21 - ff * 2)).padStart(2, '0')}:14` : `34:${String(24 - Math.min(s * 3, 20)).padStart(2, '0')}`;

  return (
    <ShotsProvider>
      <SlideFrame
        compact
        title="AI 코치가 묻고 채점하고"
        accent="팀이 확정해야 다음 단계로 갑니다"
        aside={<SimControls tl={tl} shots={SHOTS} />}
        footnote="실제 제품 흐름을 재현한 시뮬레이션입니다. 팀·아이템(두더지 창고)·문장은 데모 캠프의 시연용 가상 데이터이며, 점수 축과 기준 점수는 예시입니다."
      >
        <div className="grid h-full grid-cols-[1fr_390px] gap-8">
          <div className="flex h-full max-h-[812px] flex-col overflow-hidden rounded-[20px] bg-canvas-deep shadow-float ring-1 ring-black/5">
            {/* 팀 헤더 */}
            <div className="flex h-[68px] shrink-0 items-center justify-between bg-white px-5">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink text-[17px] font-bold text-white">3</span>
                <span className="text-[21px] font-extrabold">이사철 두더지</span>
              </div>
              <div className="flex items-center gap-3">
                <AnimatePresence mode="wait">
                  <motion.span key={cur.code} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="flex items-center gap-2.5">
                    <span className="rounded-full bg-arena px-2.5 py-0.5 text-[15px] font-bold text-white">{allDone ? 'S11' : cur.code}</span>
                    <span className="w-[230px] truncate text-[18px] font-bold">{allDone ? '10단계 확정 완료' : cur.name}</span>
                  </motion.span>
                </AnimatePresence>
                <div className="flex items-center gap-1.5">
                  {STEPS.map((st, i) => {
                    const done = i < confirmedCount;
                    const now = i === currentIdx && !allDone && (i !== 1 || !confirmed || s >= 7);
                    return (
                      <motion.span
                        key={st.code}
                        className={`grid h-[22px] w-[22px] place-items-center rounded-full border-2 ${done ? 'border-success bg-tint-success text-success' : now ? 'border-arena bg-arena' : 'border-line bg-white'}`}
                        animate={{ scale: done && i === confirmedCount - 1 ? [1, 1.35, 1] : 1 }}
                        transition={{ duration: 0.4 }}
                      >
                        {done && <Check size={12} strokeWidth={3.5} />}
                      </motion.span>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-1.5">
                  {MEMBERS.map((m) => (
                    <Initial key={m.name} name={m.name} color={m.color} size={32} />
                  ))}
                </div>
                <span className="mono flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1 text-[20px] font-semibold text-yellow">
                  <Timer size={17} className="text-white/70" />
                  {timer}
                </span>
              </div>
            </div>

            {/* 본문 */}
            <div className="grid min-h-0 flex-1 grid-cols-[1fr_440px] gap-4 p-4">
              {/* 워크시트 카드 */}
              <div className="relative flex min-h-0 flex-col rounded-[14px] bg-white p-5 shadow-sheet">
                <AnimatePresence mode="wait">
                  {s < 7 ? (
                    <motion.div key="s3" className="flex min-h-0 flex-1 flex-col" exit={{ opacity: 0, y: -10 }}>
                      <div className="flex items-center gap-2 text-[14px] text-muted">
                        <span className="rounded-md bg-arena px-2 py-0.5 text-[13px] font-bold text-white">S3</span>
                        <span className="mono">8 / 11</span>
                        <span>|</span>
                        <span className="font-semibold text-fg-2">문제 정의 카드</span>
                      </div>
                      <p className="mt-2 text-[23px] font-extrabold tracking-[-0.01em]">누가, 언제, 무엇 때문에 곤란한가요?</p>
                      <p className="mt-2 inline-flex w-fit items-center gap-2 rounded-lg bg-tint-yellow px-3 py-1.5 text-[13.5px] text-fg-2">
                        <MessageSquare size={15} /> <b>팀원과 3분 이야기하고 팀장이 적어요</b> · 한 사람이 한 칸씩 맡아요
                      </p>
                      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2.5">
                        {FIELDS.map((f, i) => (
                          <Field key={f.label} f={f} revising={revising} revised={revised} index={i} weak={scored1 && !revised && [0, 1, 3].includes(i)} />
                        ))}
                      </div>
                      {/* 점수 줄 */}
                      <div className="mt-3 rounded-xl bg-surface px-4 py-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[15px] font-bold">문제 정의 점수</span>
                          <span className="flex items-center gap-2">
                            {score !== null ? (
                              <>
                                <span className={`num text-[26px] font-extrabold ${scored2 ? 'text-success' : 'text-danger'}`}>
                                  <CountUp key={score} to={score} from={scored2 ? 42 : 0} duration={1} delay={0.1} />
                                </span>
                                <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-bold ${scored2 ? 'bg-tint-success text-success-text' : 'bg-tint-danger text-danger-text'}`}>
                                  {scored2 ? '통과' : '보류'}
                                </span>
                              </>
                            ) : (
                              <span className="text-[14px] text-muted">채점 전 · 기준 {PASS}</span>
                            )}
                          </span>
                        </div>
                        <div className="relative mt-2 h-3 rounded-full bg-white">
                          <motion.div
                            className={`h-3 rounded-full ${scored2 ? 'bg-success' : 'bg-danger'}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${score ?? 0}%` }}
                            transition={{ duration: 1, ease: EASE }}
                          />
                          <span className="absolute -top-1 h-5 w-[3px] rounded bg-ink" style={{ left: `${PASS}%` }} />
                          <span className="absolute -top-6 -translate-x-1/2 text-[11px] font-bold text-ink" style={{ left: `${PASS}%` }}>
                            기준 {PASS}
                          </span>
                        </div>
                      </div>
                      {/* 확정 도장 */}
                      <AnimatePresence>
                        {confirmed && (
                          <motion.div
                            className="pointer-events-none absolute right-8 top-16 rotate-[-12deg] rounded-xl border-[5px] border-arena px-5 py-1.5 text-[38px] font-black tracking-[0.1em] text-arena"
                            initial={{ scale: 2.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 0.92 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                          >
                            확정
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ) : (
                    <FastForward key="ff" ff={ff} />
                  )}
                </AnimatePresence>
              </div>

              {/* AI 코치 */}
              <div className="flex min-h-0 flex-col rounded-[14px] bg-white p-4 shadow-sheet">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[20px] font-extrabold">
                    <Sparkles size={20} className="text-arena" /> AI 코치
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full bg-tint-blue px-3 py-1 text-[13px] font-bold text-arena">
                    <Brain size={14} /> 우리 팀 답 {memory}개를 기억해요
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  {[
                    { t: '초안 써 줘', I: Pencil },
                    { t: '다듬어 줘', I: WandSparkles },
                    { t: '아이디어', I: Lightbulb },
                  ].map(({ t, I }) => (
                    <span key={t} className="flex items-center justify-center gap-1 rounded-lg border border-line py-2 text-[13px] font-semibold text-fg-2">
                      <I size={14} /> {t}
                    </span>
                  ))}
                  <motion.span
                    className={`flex items-center justify-center rounded-lg py-2 text-[13px] font-bold text-white ${scoring ? 'bg-arena-press' : 'bg-arena'}`}
                    animate={{ scale: scoring ? [1, 0.92, 1] : 1 }}
                    transition={{ duration: 0.35 }}
                  >
                    채점 받기
                  </motion.span>
                </div>
                <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
                  <AnimatePresence initial={false}>
                    {s < 7 && scoring && (
                      <Bubble key={`scoring-${s}`}>
                        <span className="flex items-center gap-2 text-[14px] text-muted">
                          <span className="flex gap-1">
                            {[0, 1, 2].map((d) => (
                              <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-arena" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }} />
                            ))}
                          </span>
                          채점하고 있어요
                        </span>
                      </Bubble>
                    )}
                    {s < 7 && scored1 && !scored2 && s !== 4 && (
                      <motion.div key="v1" className="flex flex-col gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                        <AxisCard v={1} />
                        <Bubble delay={0.5}>
                          <b className="text-danger-text">판정</b> ‘자취생’은 너무 넓어요. 누가, 언제 가장 곤란한지가 안 보여요.
                        </Bubble>
                        <Bubble delay={0.9} tone="blue">
                          <b>질문</b> 자취생 중 가장 급한 사람은 누구예요? 방을 빼는 사람인가요, 들어오는 사람인가요?
                        </Bubble>
                        <Bubble delay={1.3}>
                          <b>이렇게 고쳐요</b> 학년·시기·물건을 넣어 ‘누가’를 한 문장으로 좁히고, 지금 버티는 법도 적어요.
                        </Bubble>
                      </motion.div>
                    )}
                    {s < 7 && scored2 && (
                      <motion.div key="v2" className="flex flex-col gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <AxisCard v={2} />
                        <Bubble delay={0.5} tone="green">
                          <b>통과</b> 누가·언제·무엇이 한 문장에 다 들어갔어요. 이제 팀이 확정할 수 있어요.
                        </Bubble>
                        <Bubble delay={0.9} tone="blue">
                          <b>비교 기준 제안</b> S5 경쟁사 비교에서 ‘예약한 날 확실히 가져가는가 · 처분 비용 · 옮기는 수고’로 견줘 보세요.
                        </Bubble>
                      </motion.div>
                    )}
                    {s < 1 && (
                      <Bubble key="hello">
                        안녕하세요, 이 캠프의 코치예요. 팀이 적은 문제 정의 카드를 <b>채점</b>하고, 약한 곳을 <b>질문</b>으로 짚어 드릴게요.
                      </Bubble>
                    )}
                    {s >= 7 && (
                      <Bubble key="ff">
                        S4부터는 같은 방식으로 진행돼요. 단계마다 질문하고 채점하고, 팀이 확정해요.
                      </Bubble>
                    )}
                    {s >= 7 &&
                      STEPS.slice(2, 2 + ff).map((st) => (
                        <motion.div
                          key={`ffl-${st.code}`}
                          className="flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-[13px]"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                        >
                          <span className="mono rounded bg-ink px-1.5 text-[11px] font-bold text-yellow">{st.code}</span>
                          <span className="flex-1 truncate font-semibold">질문 → 채점 → 팀 확정</span>
                          <span className="truncate text-[12px] text-muted">{st.artifact}</span>
                          <Check size={14} className="shrink-0 text-success" strokeWidth={3} />
                        </motion.div>
                      ))}
                  </AnimatePresence>
                </div>
                <p className="mt-2 rounded-lg bg-ink px-3 py-2 text-center text-[12.5px] font-semibold text-white">AI는 답을 대신 쓰지 않아요 · 질문하고, 채점하고, 비교 기준을 제안해요</p>
              </div>
            </div>

            {/* 하단: 산출물 + 확정 */}
            <div className="relative flex h-[84px] shrink-0 items-center gap-4 bg-white px-5">
              <span className="text-[14px] font-bold text-muted">산출물</span>
              <div className="flex flex-1 gap-1.5">
                {STEPS.map((st, i) => {
                  const done = i < confirmedCount;
                  return (
                    <motion.div
                      key={st.code}
                      className={`flex h-[52px] min-w-0 flex-1 flex-col justify-center rounded-lg px-2 ${done ? 'bg-ink text-white' : 'border border-dashed border-line-strong/40 text-faint'}`}
                      animate={{ scale: done && i === confirmedCount - 1 ? [1, 1.12, 1] : 1 }}
                      transition={{ duration: 0.45 }}
                    >
                      <span className={`mono text-[11px] font-semibold ${done ? 'text-yellow' : ''}`}>{st.code}</span>
                      <span className="truncate text-[12px] font-bold">{done ? st.artifact : '—'}</span>
                    </motion.div>
                  );
                })}
              </div>
              <span className="w-[118px] text-center text-[14px] font-bold">
                확정 <span className="num text-[22px] text-arena">{confirmedCount}</span>/10
              </span>
              {allDone ? (
                <button type="button" onClick={() => gotoId('sim-deck')} className="flex h-[52px] items-center gap-2 rounded-xl bg-arena px-5 text-[16px] font-bold text-white">
                  발표 덱으로 <ArrowRight size={18} />
                </button>
              ) : (
                <motion.button
                  type="button"
                  onClick={() => scored2 && !confirmed && tl.jump(6)}
                  className={`flex h-[52px] items-center gap-2 rounded-xl px-6 text-[17px] font-bold ${
                    scored2 && !confirmed ? 'bg-arena text-white' : confirmed ? 'bg-success text-white' : 'bg-surface-strong text-faint'
                  }`}
                  animate={{ scale: s === 6 ? [1, 0.9, 1.06, 1] : 1 }}
                  transition={{ duration: 0.5 }}
                >
                  {confirmed ? <Check size={18} strokeWidth={3} /> : scored2 ? null : <Lock size={16} />}
                  {confirmed ? '확정됨' : '확정'}
                </motion.button>
              )}
              {/* 날아가는 산출물 */}
              <AnimatePresence>
                {s === 6 && (
                  <motion.div
                    className="pointer-events-none absolute top-[16px] rounded-lg bg-arena px-3 py-2 text-[13px] font-bold text-white shadow-float"
                    initial={{ left: 1080, opacity: 1, scale: 1 }}
                    animate={{ left: 150, opacity: [1, 1, 0], scale: 0.85 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
                  >
                    문제 정의서
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <Points items={POINTS} active={s} onPick={tl.jumpBeat} />
        </div>
      </SlideFrame>
    </ShotsProvider>
  );
}

function Field({ f, revising, revised, index, weak }: { f: (typeof FIELDS)[number]; revising: boolean; revised: boolean; index: number; weak: boolean }) {
  const typed = useTyped(f.v2, revising, { cps: f.v2.length / 4.2, done: revised });
  const text = revising || revised ? typed.text : f.v1;
  const active = revising && !typed.complete;
  return (
    <div className="flex min-h-0 gap-3">
      <span className={`w-[118px] shrink-0 pt-2.5 text-[13.5px] font-bold leading-tight ${weak ? 'text-danger-text' : 'text-fg-2'}`}>{f.label}</span>
      <div
        className={`relative flex min-h-[50px] flex-1 items-center rounded-lg border-2 px-3 py-2 text-[15.5px] leading-snug transition-colors ${
          active ? 'border-arena bg-white' : weak ? 'border-danger/50 bg-tint-danger/40' : 'border-line bg-surface'
        }`}
      >
        {text ? <span className={revised || revising ? 'text-ink' : 'text-fg-2'}>{text}</span> : <span className="text-faint">비어 있어요</span>}
        {active && <span className="caret text-arena" />}
        <AnimatePresence>
          {active && (
            <motion.span
              className="absolute -top-3 right-3 rounded-md px-2 py-0.5 text-[11px] font-bold text-white"
              style={{ background: f.color }}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {f.who} 입력 중
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Bubble({ children, delay = 0, tone = 'plain' }: { children: React.ReactNode; delay?: number; tone?: 'plain' | 'blue' | 'green' }) {
  const tones = { plain: 'bg-surface text-fg-2', blue: 'bg-tint-blue text-ink', green: 'bg-tint-success text-ink' };
  return (
    <motion.div
      className={`rounded-xl px-3.5 py-2.5 text-[14px] leading-snug ${tones[tone]}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ delay, duration: 0.35, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function AxisCard({ v }: { v: 1 | 2 }) {
  const total = AXES.reduce((a, x) => a + (v === 1 ? x.v1 : x.v2), 0);
  return (
    <motion.div className="rounded-xl border border-line p-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mb-2 flex items-center justify-between text-[13px]">
        <span className="font-bold">축별 점수</span>
        <span className={`font-bold ${v === 2 ? 'text-success-text' : 'text-danger-text'}`}>
          {total}점 · {v === 2 ? '통과' : '보류'}
        </span>
      </div>
      <div className="space-y-1.5">
        {AXES.map((a, i) => {
          const val = v === 1 ? a.v1 : a.v2;
          const weak = v === 1 && val < 10;
          return (
            <div key={a.name} className="flex items-center gap-2 text-[12px]">
              <span className={`w-[92px] shrink-0 font-semibold ${weak ? 'text-danger-text' : 'text-fg-2'}`}>{a.name}</span>
              <div className="h-2 flex-1 rounded-full bg-surface-strong">
                <motion.div
                  className={`h-2 rounded-full ${weak ? 'bg-danger' : v === 2 ? 'bg-success' : 'bg-arena'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(val / 20) * 100}%` }}
                  transition={{ delay: 0.15 + i * 0.07, duration: 0.6 }}
                />
              </div>
              <span className="mono w-[34px] text-right">{val}/20</span>
              {weak && <span className="rounded bg-tint-danger px-1 text-[10px] font-bold text-danger-text">약점</span>}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

function FastForward({ ff }: { ff: number }) {
  const rest = STEPS.slice(2);
  return (
    <motion.div className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <p className="flex items-center gap-2 text-[14px] font-bold text-arena">
        <span className="mono rounded bg-arena px-1.5 text-white">8×</span> 남은 단계를 빠르게 보여 드려요
      </p>
      <p className="mt-1 text-[22px] font-extrabold">S4 → S11, 확정할 때마다 산출물이 쌓여요</p>
      <div className="mt-4 grid flex-1 grid-cols-2 gap-2.5">
        {rest.map((st, i) => {
          const done = i < ff;
          const now = i === ff;
          return (
            <motion.div
              key={st.code}
              className={`flex items-center gap-3 rounded-xl border-2 px-4 py-2 ${done ? 'border-transparent bg-ink text-white' : now ? 'border-arena bg-tint-blue' : 'border-line bg-surface text-faint'}`}
              animate={{ scale: now ? 1.02 : 1 }}
            >
              <span className={`mono rounded px-1.5 text-[13px] font-bold ${done ? 'bg-yellow text-ink' : now ? 'bg-arena text-white' : 'bg-white'}`}>{st.code}</span>
              <span className="flex-1">
                <span className="block text-[15px] font-bold">{st.name}</span>
                <span className={`block text-[12.5px] ${done ? 'text-white/70' : 'text-muted'}`}>{done ? `산출물 · ${st.artifact}` : now ? 'AI 코치 채점 중…' : '대기'}</span>
              </span>
              {done && <Check size={18} className="text-yellow" strokeWidth={3} />}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
