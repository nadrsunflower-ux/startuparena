'use client';

import { animate, AnimatePresence, motion } from 'framer-motion';
import { Check, Crown, MousePointerClick, Timer, Trophy } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import SlideFrame from '@/components/ui/SlideFrame';
import { Avatar } from '@/components/ui/Avatar';
import { Wordmark } from '@/components/ui/Logo';
import { CountUp, EASE } from '@/components/ui/motion';
import { LEADERBOARD, TEAMS, teamMembers } from '@/lib/data';
import { Points, ShotsProvider, SimControls, useTimeline } from './kit';

const DURATIONS = [800, 3700, 3000, 1500, 5400];

const POINTS = [
  { from: 0, title: '발표 순서와 시간 자동', body: '점수가 낮은 팀부터 발표해요. 프로젝터에 지금 팀과 남은 시간이 크게 떠요.' },
  { from: 2, title: '4개 항목 심사 카드', body: '문제 명확성·해결책·근거·전달력, 항목마다 25점. 심사위원 코드로 들어와 채점해요.' },
  { from: 4, title: '리더보드 공개 연출', body: '심사를 마감하면 5위부터 한 팀씩 공개해요. 대상·최우수상·우수상까지 이어져요.' },
  { from: 5, title: '점수가 기록으로 남아요', body: '심사위원 평균 또는 단계 점수를 합친 종합 점수로 순위를 정하고, 기관 실적 증빙으로 남아요.' },
];
const BEATS = POINTS.map((p) => p.from);

const SHOTS = [{ src: '/screens/present.webp', caption: 'S13 발표·리더보드 — 우리 팀 순서, 발표 중인 팀, 리더보드' }];

const CRITERIA = [
  { k: '문제 명확성', d: '누가 왜 곤란한지 분명한가', target: 21 },
  { k: '해결책', d: '문제에 딱 맞는 해법인가', target: 18 },
  { k: '근거', d: '숫자·인터뷰·출처가 있는가', target: 16 },
  { k: '전달력', d: '짧고 또렷하게 전했는가', target: 19 },
];
const OTHER_JUDGES = [74.0, 74.3];
const ORDER = [2, 4, 1, 3, 5]; // 발표 순서 (점수가 낮은 팀부터)
const AWARDS = ['대상', '최우수상', '우수상'];
const ROW_H = 92;

export default function JudgeSim() {
  const tl = useTimeline(DURATIONS, { beats: BEATS });
  const s = tl.step;

  const [vals, setVals] = useState([0, 0, 0, 0]);
  const [manual, setManual] = useState(false);
  const [presenting, setPresenting] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const animRef = useRef<ReturnType<typeof animate>[]>([]);

  /* 발표 순서 진행 */
  useEffect(() => {
    if (s === 0) {
      setPresenting(0);
      if (!manual) setVals([0, 0, 0, 0]);
      setRevealed(0);
      return;
    }
    if (s === 1) {
      setPresenting(0);
      const t = setInterval(() => setPresenting((p) => (p >= 3 ? 3 : p + 1)), 900);
      return () => clearInterval(t);
    }
    setPresenting(5);
  }, [s, manual]);

  /* 심사 카드 자동 입력 */
  useEffect(() => {
    if (s !== 2 || manual) return;
    animRef.current.forEach((a) => a.stop());
    animRef.current = CRITERIA.map((c, i) =>
      animate(0, c.target, {
        duration: 1.1,
        delay: i * 0.35,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (v) => setVals((old) => old.map((o, k) => (k === i ? Math.round(v) : o))),
      }),
    );
    return () => animRef.current.forEach((a) => a.stop());
  }, [s, manual]);
  useEffect(() => {
    if (s > 2 && !manual) setVals(CRITERIA.map((c) => c.target));
  }, [s, manual]);

  /* 순위 공개 */
  useEffect(() => {
    if (s < 4) {
      setRevealed(0);
      return;
    }
    if (s > 4) {
      setRevealed(5);
      return;
    }
    setRevealed(0);
    const t = setInterval(() => setRevealed((r) => (r >= 5 ? 5 : r + 1)), 950);
    return () => clearInterval(t);
  }, [s]);

  const total = vals.reduce((a, b) => a + b, 0);
  const team3 = Math.round(((total + OTHER_JUDGES[0] + OTHER_JUDGES[1]) / 3) * 10) / 10;
  const board = useMemo(() => {
    const rows = LEADERBOARD.map((r) => ({ ...r, score: r.team === 3 ? team3 : r.score }));
    return [...rows].sort((a, b) => b.score - a.score);
  }, [team3]);
  const submitted = s >= 3 || (manual && total > 0);
  const revealPhase = s >= 3;

  const onSlide = (i: number, v: number) => {
    if (tl.playing) tl.pause();
    if (!manual) setManual(true);
    animRef.current.forEach((a) => a.stop());
    setVals((old) => old.map((o, k) => (k === i ? v : o)));
    if (s < 4) tl.jump(5);
  };

  const currentTeam = s >= 2 && s < 3 ? 3 : ORDER[Math.min(presenting, 4)];
  const t = TEAMS[currentTeam - 1];

  return (
    <ShotsProvider>
      <SlideFrame
        compact
        title="4개 항목 심사가 끝나면"
        accent="리더보드로 순위를 공개합니다"
        aside={<SimControls tl={tl} shots={SHOTS} />}
        footnote="실제 제품 흐름을 재현한 시뮬레이션입니다. 심사 항목: 문제 명확성·해결책·근거·전달력(각 25점). 팀·점수는 시연용 가상 데이터이며 3팀 점수는 심사위원 3명 평균입니다."
      >
        <div className="grid h-full grid-cols-[1fr_390px] gap-8">
          <div className="flex h-full max-h-[812px] gap-6">
            {/* 심사 카드 */}
            <div className="flex w-[440px] shrink-0 flex-col overflow-hidden rounded-[22px] bg-white shadow-float">
              <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
                <span className="text-[18px] font-extrabold">심사 카드 · 심사위원 1</span>
                <span className="rounded-full bg-white/12 px-3 py-1 text-[13px] font-semibold">발표 끝난 팀 {Math.min(5, s >= 2 ? 4 : presenting)}/5</span>
              </div>
              <div className="border-b border-line px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: TEAMS[2].color }} />
                  <span className="text-[20px] font-extrabold">3팀 이사철 두더지</span>
                </div>
                <p className="mt-1 text-[14px] text-muted">두더지 창고 — 학기마다 버려지는 자취방 가전을 다음 사람에게</p>
                <div className="mt-2.5 flex -space-x-2">
                  {teamMembers(3).map((m) => (
                    <Avatar key={m.id} code={m.code} size={36} />
                  ))}
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-4 px-5 py-4">
                {CRITERIA.map((c, i) => (
                  <div key={c.k}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[17px] font-bold">{c.k}</span>
                      <span className="num text-[22px] font-extrabold text-arena">
                        {vals[i]}
                        <span className="text-[14px] text-faint">/25</span>
                      </span>
                    </div>
                    <p className="mb-1 text-[12.5px] text-muted">{c.d}</p>
                    <input
                      type="range"
                      min={0}
                      max={25}
                      value={vals[i]}
                      aria-label={c.k}
                      onChange={(e) => onSlide(i, Number(e.target.value))}
                      className="arena-range"
                      style={{ ['--fill' as string]: `${(vals[i] / 25) * 100}%` }}
                    />
                  </div>
                ))}
                <div className="mt-auto flex items-center justify-between rounded-xl bg-surface px-4 py-3">
                  <span className="text-[15px] font-bold">합계</span>
                  <span className="num text-[34px] font-extrabold">
                    {total}
                    <span className="text-[16px] text-faint"> / 100</span>
                  </span>
                </div>
                <motion.div
                  className={`flex h-[50px] items-center justify-center gap-2 rounded-xl text-[16px] font-bold ${submitted ? 'bg-tint-success text-success-text' : 'bg-arena text-white'}`}
                  animate={{ scale: s === 2 && total === 74 ? [1, 0.94, 1] : 1 }}
                >
                  {submitted ? (
                    <>
                      <Check size={18} strokeWidth={3} /> 제출했어요 · 심사위원 3명 평균 {team3.toFixed(1)}
                    </>
                  ) : (
                    '심사 카드 제출'
                  )}
                </motion.div>
              </div>
            </div>

            {/* 프로젝터 */}
            <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] bg-ink p-7 text-white shadow-deep">
              <div className="flex items-center justify-between">
                <Wordmark className="text-[16px]" />
                <span className="text-[13px] text-white/45">프로젝터 화면</span>
              </div>
              <AnimatePresence mode="wait">
                {!revealPhase ? (
                  <motion.div key="present" className="mt-6 flex flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="flex items-center gap-2 text-[15px] text-white/60">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-success" /> 발표 중
                        </p>
                        <AnimatePresence mode="wait">
                          <motion.p key={currentTeam} className="mt-2 flex items-center gap-3 text-[40px] font-extrabold" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                            <span className="rounded-xl bg-white/10 px-3 py-1 text-[26px]" style={{ color: t.color }}>
                              {currentTeam}팀
                            </span>
                            {t.name}
                          </motion.p>
                        </AnimatePresence>
                      </div>
                      <div className="text-right">
                        <p className="text-[13px] text-white/50">이 팀 남은 시간</p>
                        <p className="mono mt-1 flex items-center gap-2 rounded-xl bg-white/8 px-4 py-2 text-[44px] font-bold text-yellow">
                          <Timer size={26} className="text-white/50" />
                          {s >= 2 ? '00:12' : `0${3 - (presenting % 3)}:${String(22 + presenting * 7).padStart(2, '0')}`}
                        </p>
                      </div>
                    </div>
                    <p className="mb-3 mt-8 flex items-center justify-between text-[17px] font-bold">
                      발표 순서 <span className="text-[13px] font-medium text-white/50">점수가 낮은 팀부터</span>
                    </p>
                    <div className="space-y-2">
                      {ORDER.map((no, i) => {
                        const tm = TEAMS[no - 1];
                        const status = s >= 2 ? (i < 3 ? '끝' : no === 3 ? '심사 중' : '다음 차례') : i < presenting ? '끝' : i === presenting ? '발표 중' : i === presenting + 1 ? '다음 차례' : '대기';
                        const on = status === '발표 중' || status === '심사 중';
                        return (
                          <div key={no} className={`flex items-center gap-3 rounded-xl px-4 py-3 ${on ? 'bg-white/12 ring-1 ring-white/25' : 'bg-white/[0.04]'}`}>
                            <span className="mono w-5 text-white/50">{i + 1}</span>
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: tm.color }} />
                            <span className="flex-1 text-[18px] font-bold">{tm.name}</span>
                            {no === 3 && <span className="rounded-md bg-white px-2 py-0.5 text-[12px] font-bold text-ink">우리 팀</span>}
                            <span className={`w-[78px] text-right text-[14px] ${on ? 'font-bold text-yellow' : status === '끝' ? 'text-white/40' : 'text-white/60'}`}>{status}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="mt-auto text-center text-[15px] text-white/55">심사 카드 제출 {s >= 2 ? (total === 74 ? 15 : 14) : presenting * 3} / 15</p>
                  </motion.div>
                ) : (
                  <motion.div key="board" className="mt-5 flex flex-1 flex-col" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }}>
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-3 text-[34px] font-extrabold">
                        <Trophy size={30} className="text-yellow" /> 순위 발표
                      </p>
                      <span className="rounded-full bg-white/10 px-3 py-1 text-[13px] text-white/70">심사위원 3명 평균</span>
                    </div>
                    {s === 3 ? (
                      <div className="grid flex-1 place-items-center">
                        <motion.p className="text-[30px] font-extrabold text-white/80" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }}>
                          심사를 마감했어요. 5위부터 공개합니다
                        </motion.p>
                      </div>
                    ) : (
                      <div className="relative mt-5 flex-1">
                        {board.map((row, rank) => {
                          const tm = TEAMS[row.team - 1];
                          const visible = revealed >= 5 - rank;
                          const first = rank === 0;
                          return (
                            <motion.div
                              key={row.team}
                              className={`absolute inset-x-0 flex items-center gap-4 rounded-2xl px-5 ${first ? 'bg-yellow/15 ring-2 ring-yellow/60' : 'bg-white/[0.06]'}`}
                              style={{ height: ROW_H - 12 }}
                              initial={false}
                              animate={{ y: rank * ROW_H, opacity: visible ? 1 : 0, x: visible ? 0 : 40 }}
                              transition={{ type: 'spring', stiffness: 160, damping: 22 }}
                            >
                              <span className="num w-8 text-[30px] font-extrabold">{rank + 1}</span>
                              <span className="h-3 w-3 rounded-full" style={{ background: tm.color }} />
                              <span className="flex-1 text-[22px] font-extrabold">
                                {row.team}팀 <span className="font-semibold text-white/75">{tm.name}</span>
                              </span>
                              {revealed >= 5 && rank < 3 && (
                                <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className={`flex items-center gap-1 rounded-full px-3 py-1 text-[13px] font-bold ${first ? 'bg-yellow text-ink' : 'bg-white/15'}`}>
                                  {first && <Crown size={14} />} {AWARDS[rank]}
                                </motion.span>
                              )}
                              <div className="flex -space-x-2">
                                {teamMembers(row.team).map((m) => (
                                  <Avatar key={m.id} code={m.code} size={34} bg="#2a2721" />
                                ))}
                              </div>
                              <span className={`num w-[96px] rounded-xl py-1 text-center text-[28px] font-extrabold ${first ? 'bg-yellow text-ink' : 'bg-white/10 text-yellow'}`}>
                                {visible ? <CountUp to={row.score} decimals={1} delay={0} duration={0.8} /> : '—'}
                              </span>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                    <AnimatePresence>
                      {s >= 5 && (
                        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: EASE }} className="flex items-center justify-center gap-2 text-[15px] font-semibold text-yellow">
                          <MousePointerClick size={17} /> 왼쪽 심사 카드 슬라이더를 움직이면 3팀 순위가 바로 바뀌어요
                        </motion.p>
                      )}
                    </AnimatePresence>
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
