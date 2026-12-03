'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bell, Check, Eye, Megaphone, Monitor, Pause, Send, UserPlus, Wifi } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import SlideFrame from '@/components/ui/SlideFrame';
import { Avatar } from '@/components/ui/Avatar';
import { LogoMark } from '@/components/ui/Logo';
import { EASE } from '@/components/ui/motion';
import { STEPS, TEAMS, teamMembers, type CharCode } from '@/lib/data';
import { Points, ShotsProvider, SimControls, useInterval, useTimeline } from './kit';

const DURATIONS = [1200, 3000, 2600, 3300, 3000, 3000, 3800, 1800];

const POINTS = [
  { from: 0, title: '팀별 진행률 한눈에', body: '어느 팀이 어느 칸에서 멈췄는지 표로 보여요. 이번 단계를 확정한 팀 수도 바로 보여요.' },
  { from: 2, title: '타이머·전체 공지 한 번에', body: '+5분, 공지 한 줄이 모든 팀 화면에 동시에 떠요. 마이크를 잡고 돌아다닐 필요가 없어요.' },
  { from: 4, title: '늦게 온 학생 · 화면 관전', body: '대기실 학생을 빈자리 팀에 배정하고, 막힌 팀의 화면을 바로 열어 봐요.' },
  { from: 6, title: 'AI 비용 한도 · 다음 섹션', body: '캠프별 AI 예산 안에서만 쓰고, 모든 팀이 확정하면 다음 섹션을 열어요.' },
];
const BEATS = POINTS.map((p) => p.from);

const SHOTS = [
  { src: '/screens/console.webp', caption: '강사 콘솔 — 캠프 순서, 팀 짜기, 프로젝터·강의안, 시간·운영' },
  { src: '/screens/projector.webp', caption: '프로젝터 강의안 — 지금 단계 할 일과 실전 팁, 팀별 확정 현황' },
];

const ORDER_LIST = ['준비', '팀 만들기', 'S1 팀 만나기', 'S2 관심 분야', 'S3 문제 찾기', 'S4 해결 방법', 'B1 휴식', 'S5 경쟁사 비교', 'S6 고객·시장', 'S7 아이템 고도화', 'S8 사업 모델', 'B3 휴식', 'S9 제품 화면', 'S10 마케팅·영업', 'S11 팀·협력망', '발표', '마무리'];

const BASE_PROGRESS = [6, 4, 7, 2, 5];
const NOTICES = ['10분 뒤 S5를 확정해요', '막히면 AI 코치에게 “아이디어”를 눌러 보세요', '휴식 후 S6을 시작해요'];
const LATE: { name: string; code: CharCode } = { name: '윤가람', code: 'RTCG-X' };

type Log = { id: number; time: string; text: string; tone?: 'blue' | 'green' | 'yellow' };

const fmt = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

export default function ConsoleSim() {
  const tl = useTimeline(DURATIONS, { beats: BEATS });
  const s = tl.step;

  const [section, setSection] = useState(5); // S5
  const [timer, setTimer] = useState(18 * 60 + 42);
  const [prog, setProg] = useState(BASE_PROGRESS);
  const [confirmed, setConfirmed] = useState<number[]>([]);
  const [notice, setNotice] = useState<{ text: string; key: number } | null>(null);
  const [noticeIdx, setNoticeIdx] = useState(0);
  const [late, setLate] = useState<'waiting' | 'moving' | 'done'>('waiting');
  const [spectate, setSpectate] = useState(3);
  const [ai, setAi] = useState(21);
  const [logs, setLogs] = useState<Log[]>([]);
  const [flash, setFlash] = useState<string | null>(null);
  const clock = useRef(0);
  const logId = useRef(0);

  const log = (text: string, tone?: Log['tone']) => {
    clock.current += 1;
    const m = 18 + clock.current;
    const time = `15:${String(m % 60).padStart(2, '0')}`;
    logId.current += 1;
    const id = logId.current;
    setLogs((l) => [{ id, time, text, tone }, ...l].slice(0, 5));
  };

  const reset = () => {
    setSection(5);
    setTimer(18 * 60 + 42);
    setProg(BASE_PROGRESS);
    setConfirmed([]);
    setNotice(null);
    setLate('waiting');
    setSpectate(3);
    setAi(21);
    setLogs([]);
    clock.current = 0;
  };

  const addTime = (min: number) => {
    setTimer((t) => Math.max(0, t + min * 60));
    setFlash(min > 0 ? `+${min}` : `${min}`);
    setTimeout(() => setFlash(null), 900);
    log(`타이머 ${min > 0 ? '+' : ''}${min}분 · 모든 팀 화면에 반영`, 'yellow');
  };
  const sendNotice = (i = noticeIdx) => {
    setNotice({ text: NOTICES[i], key: Date.now() });
    log(`전체 공지 · “${NOTICES[i]}” → 5팀`, 'blue');
  };
  const assignLate = () => {
    if (late !== 'waiting') return;
    setLate('moving');
    setTimeout(() => setLate('done'), 900);
    log(`늦게 온 학생 ${LATE.name} → 2팀 배정 (빈자리)`, 'green');
  };
  const watch = (team: number) => {
    setSpectate(team);
    log(`${team}팀 화면 관전`);
  };
  const confirmTeam = (team: number) => {
    setConfirmed((c) => (c.includes(team) ? c : [...c, team]));
    setProg((p) => p.map((v, i) => (i === team - 1 ? 10 : v)));
    log(`${team}팀 S${section} 확정`, 'green');
  };
  const nextSection = () => {
    if (confirmed.length < 5) return;
    const nx = section + 1;
    setSection(nx);
    setConfirmed([]);
    setProg([1, 0, 1, 0, 1]);
    setTimer(30 * 60);
    log(`다음 섹션 · S${nx} ${STEPS[nx - 2].name} 시작`, 'blue');
  };

  /* 장면 스크립트 */
  useEffect(() => {
    if (s === 0) {
      reset();
      return;
    }
    if (s === 2) addTime(5);
    if (s === 3) sendNotice(0);
    if (s === 4) assignLate();
    if (s === 5) {
      watch(4);
      confirmTeam(3);
    }
    if (s === 6) {
      const order = [1, 5, 2, 4];
      let k = 0;
      const t = setInterval(() => {
        const team = order[k];
        if (team) confirmTeam(team);
        k += 1;
        if (k >= order.length) clearInterval(t);
      }, 800);
      return () => clearInterval(t);
    }
    if (s === 7) nextSection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s]);

  /* 시계 · 진행 */
  useInterval(
    () => {
      setTimer((t) => Math.max(0, t - 1));
      setProg((p) => p.map((v, i) => (confirmed.includes(i + 1) ? v : Math.min(9, v + ((i * 7 + timer) % 3 === 0 ? 1 : 0)))));
      setAi((a) => Math.min(38, a + 0.35));
    },
    s >= 1 ? 1000 : null,
  );

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(t);
  }, [notice]);

  const allConfirmed = confirmed.length === 5;
  const sectionName = STEPS[section - 2]?.name ?? '';

  return (
    <ShotsProvider>
      <SlideFrame
        compact
        title="강사 한 명이 콘솔 하나로"
        accent="모든 팀을 동시에 운영합니다"
        aside={<SimControls tl={tl} shots={SHOTS} />}
        footnote="실제 제품 흐름을 재현한 시뮬레이션입니다. 버튼(+분, 공지, 배정, 관전, 다음 섹션)을 직접 눌러 볼 수 있어요. 팀·이름·수치는 시연용 가상 데이터입니다."
      >
        <div className="grid h-full grid-cols-[1fr_390px] gap-8">
          <div className="flex h-full max-h-[812px] flex-col overflow-hidden rounded-[20px] bg-canvas-deep shadow-float ring-1 ring-black/5">
            {/* 상단 바 */}
            <div className="flex h-[70px] shrink-0 items-center justify-between gap-3 bg-white px-5">
              <div className="flex items-center gap-3">
                <LogoMark size={30} />
                <span className="text-[16px] font-extrabold leading-tight">누리대학교 2026 가을 창업캠프</span>
                <span className="flex items-center gap-1.5 rounded-full bg-tint-success px-2.5 py-0.5 text-[12.5px] font-bold text-success-text">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" /> 정상
                </span>
                <span className="mono rounded-md bg-surface-strong px-2 py-0.5 text-[13px] font-bold">NURI26</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex items-center gap-2 rounded-xl bg-ink px-4 py-1.5">
                  <span className="text-[12px] font-semibold text-white/60">S{section}</span>
                  <span className="mono text-[28px] font-bold text-yellow">{fmt(timer)}</span>
                  <AnimatePresence>
                    {flash && (
                      <motion.span className="absolute -right-3 -top-3 rounded-full bg-yellow px-2 text-[13px] font-black text-ink" initial={{ scale: 0, y: 6 }} animate={{ scale: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        {flash}분
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="flex overflow-hidden rounded-lg border border-line">
                  <button type="button" onClick={() => tl.pause()} className="grid h-9 w-9 place-items-center text-fg-2 hover:bg-surface" title="일시정지" aria-label="일시정지">
                    <Pause size={15} />
                  </button>
                  {[1, 5, -1, -5].map((m) => (
                    <motion.button
                      key={m}
                      type="button"
                      onClick={() => {
                        tl.pause();
                        addTime(m);
                      }}
                      className={`h-9 border-l border-line px-2.5 text-[13.5px] font-bold hover:bg-surface ${s === 2 && m === 5 ? 'bg-arena text-white' : 'text-fg-2'}`}
                      animate={{ scale: s === 2 && m === 5 ? [1, 0.9, 1] : 1 }}
                    >
                      {m > 0 ? `+${m}` : `−${Math.abs(m)}`}
                    </motion.button>
                  ))}
                </div>
              </div>
              <span className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[13px] font-bold text-fg-2">
                <Monitor size={15} /> 프로젝터
              </span>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-[210px_1fr_330px] gap-3 p-3">
              {/* 캠프 순서 */}
              <div className="flex min-h-0 flex-col rounded-[14px] bg-white p-3 shadow-sheet">
                <p className="mb-2 text-[13px] font-bold text-muted">캠프 순서</p>
                <div className="flex min-h-0 flex-1 flex-col justify-between">
                  {ORDER_LIST.map((o) => {
                    const m = /^S(\d+)/.exec(o);
                    const n = m ? Number(m[1]) : null;
                    const idx = ORDER_LIST.indexOf(o);
                    const curIdx = ORDER_LIST.findIndex((x) => x.startsWith(`S${section} `));
                    const done = idx < curIdx;
                    const now = idx === curIdx;
                    return (
                      <div key={o} className={`flex items-center gap-2 rounded-md px-2 py-[3px] text-[13px] ${now ? 'bg-tint-blue font-bold text-arena' : done ? 'text-fg-2' : 'text-faint'}`}>
                        <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${done ? 'border-success bg-success text-white' : now ? 'border-arena' : 'border-line-strong/40'}`}>
                          {done && <Check size={10} strokeWidth={4} />}
                          {now && <span className="h-1.5 w-1.5 rounded-full bg-arena" />}
                        </span>
                        <span className="truncate">{o}</span>
                        {n === section && <span className="ml-auto text-[10px]">진행 중</span>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 진행률 표 */}
              <div className="flex min-h-0 flex-col gap-3">
                <div className="rounded-[14px] bg-white p-4 shadow-sheet">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[17px] font-extrabold">
                      팀별 진행률 <span className="ml-1 text-[14px] font-semibold text-muted">S{section} {sectionName}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${allConfirmed ? 'bg-tint-success text-success-text' : 'bg-surface-strong text-fg-2'}`}>
                        확정 {confirmed.length}/5팀
                      </span>
                      <motion.button
                        type="button"
                        onClick={() => {
                          tl.pause();
                          nextSection();
                        }}
                        disabled={!allConfirmed}
                        className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-bold ${allConfirmed ? 'bg-arena text-white' : 'bg-surface-strong text-faint'}`}
                        animate={{ scale: allConfirmed ? [1, 1.06, 1] : 1 }}
                        transition={{ repeat: allConfirmed ? Infinity : 0, duration: 1.2 }}
                      >
                        다음 섹션 <ArrowRight size={14} />
                      </motion.button>
                    </div>
                  </div>
                  <div className="grid grid-cols-[150px_repeat(10,minmax(0,1fr))_64px] items-center gap-x-1 gap-y-1.5 text-[11px]">
                    <span />
                    {STEPS.map((st) => (
                      <span key={st.code} className={`mono text-center font-semibold ${Number(st.code.slice(1)) === section ? 'text-arena' : 'text-faint'}`}>
                        {st.code}
                      </span>
                    ))}
                    <span className="text-center font-semibold text-faint">관전</span>
                    {TEAMS.map((t, ti) => {
                      const members = teamMembers(t.no).length + (t.no === 2 && late === 'done' ? 1 : 0);
                      const online = t.no === 2 && late !== 'done' ? members : members;
                      const isConfirmed = confirmed.includes(t.no);
                      const watching = spectate === t.no;
                      return (
                        <div key={t.no} className="contents">
                          <div className={`flex h-[58px] items-center gap-2 rounded-l-lg pl-2 ${watching ? 'bg-tint-blue' : ''}`}>
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color }} />
                            <span className="min-w-0">
                              <span className="block truncate text-[14px] font-bold">
                                {t.no}팀 {t.name}
                              </span>
                              <span className="flex items-center gap-1 text-[11px] text-muted">
                                <Wifi size={11} className="text-success" /> {online}명 접속
                                {t.no === 4 && section === 5 && !isConfirmed && prog[ti] < 5 && <span className="ml-1 rounded bg-tint-danger px-1 font-bold text-danger-text">막힘</span>}
                              </span>
                            </span>
                          </div>
                          {STEPS.map((st) => {
                            const n = Number(st.code.slice(1));
                            const done = n < section || (n === section && isConfirmed);
                            const now = n === section && !isConfirmed;
                            return (
                              <div key={st.code} className={`flex h-[58px] items-center justify-center ${watching ? 'bg-tint-blue' : ''}`}>
                                {done ? (
                                  <motion.span initial={n === section ? { scale: 0 } : false} animate={{ scale: 1 }} className="grid h-7 w-7 place-items-center rounded-md bg-success text-white">
                                    <Check size={14} strokeWidth={3.5} />
                                  </motion.span>
                                ) : now ? (
                                  <span className="relative grid h-7 w-7 place-items-center overflow-hidden rounded-md bg-tint-blue-24">
                                    <motion.span className="absolute inset-x-0 bottom-0 bg-arena" animate={{ height: `${(prog[ti] / 10) * 100}%` }} transition={{ duration: 0.6 }} />
                                    <span className={`mono relative text-[11px] font-bold ${prog[ti] >= 5 ? 'text-white' : 'text-arena'}`}>{prog[ti]}</span>
                                  </span>
                                ) : (
                                  <span className="h-7 w-7 rounded-md bg-surface-strong" />
                                )}
                              </div>
                            );
                          })}
                          <div className={`flex h-[58px] items-center justify-center rounded-r-lg ${watching ? 'bg-tint-blue' : ''}`}>
                            <button
                              type="button"
                              onClick={() => {
                                tl.pause();
                                watch(t.no);
                              }}
                              className={`grid h-8 w-8 place-items-center rounded-lg ${watching ? 'bg-arena text-white' : 'border border-line text-fg-2 hover:bg-surface'}`}
                              aria-label={`${t.no}팀 화면 관전`}
                            >
                              <Eye size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 기록 */}
                <div className="flex min-h-0 flex-1 flex-col rounded-[14px] bg-white p-4 shadow-sheet">
                  <p className="mb-2 text-[14px] font-bold text-muted">운영 기록 · 단계별로 남아요</p>
                  <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden">
                    <AnimatePresence initial={false}>
                      {logs.map((l) => (
                        <motion.div key={l.id} className="flex items-center gap-3 text-[13.5px]" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                          <span className="mono text-faint">{l.time}</span>
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${l.tone === 'green' ? 'bg-success' : l.tone === 'blue' ? 'bg-arena' : l.tone === 'yellow' ? 'bg-yellow' : 'bg-line-strong'}`}
                          />
                          <span className="truncate font-semibold text-fg-2">{l.text}</span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {logs.length === 0 && <p className="text-[13px] text-faint">아직 기록이 없어요</p>}
                  </div>
                </div>
              </div>

              {/* 오른쪽: 관전 · 공지 · 운영 */}
              <div className="flex min-h-0 flex-col gap-3">
                <div className="rounded-[14px] bg-white p-3 shadow-sheet">
                  <p className="mb-2 flex items-center justify-between text-[14px] font-bold">
                    <span className="flex items-center gap-1.5">
                      <Eye size={15} className="text-arena" /> 화면 관전 · {spectate}팀
                    </span>
                    <span className="text-[11px] font-semibold text-success-text">실시간</span>
                  </p>
                  <Spectate team={spectate} section={section} progress={prog[spectate - 1]} notice={notice} />
                </div>

                <div className="rounded-[14px] bg-white p-3 shadow-sheet">
                  <p className="mb-2 flex items-center gap-1.5 text-[14px] font-bold">
                    <Megaphone size={15} className="text-arena" /> 전체 공지
                  </p>
                  <div className="space-y-1.5">
                    {NOTICES.map((n, i) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setNoticeIdx(i)}
                        className={`block w-full truncate rounded-lg border px-2.5 py-1.5 text-left text-[12.5px] font-semibold ${i === noticeIdx ? 'border-arena bg-tint-blue text-arena' : 'border-line text-fg-2'}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <motion.button
                    type="button"
                    onClick={() => {
                      tl.pause();
                      sendNotice();
                    }}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-arena py-2 text-[13.5px] font-bold text-white"
                    animate={{ scale: s === 3 && notice ? [1, 0.93, 1] : 1 }}
                  >
                    <Send size={14} /> 5팀 모두에게 보내기
                  </motion.button>
                </div>

                <div className="flex min-h-0 flex-1 flex-col rounded-[14px] bg-white p-3 shadow-sheet">
                  <p className="mb-2 text-[14px] font-bold">운영</p>
                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div className="rounded-lg bg-surface px-2.5 py-2">
                      <p className="text-muted">접속 중</p>
                      <p className="num text-[22px] font-extrabold">{late === 'done' ? 31 : 30}명</p>
                    </div>
                    <div className="relative rounded-lg bg-surface px-2.5 py-2">
                      <p className="text-muted">대기실</p>
                      <div className="flex items-center gap-2">
                        <p className="num text-[22px] font-extrabold">{late === 'waiting' ? 1 : 0}명</p>
                        <AnimatePresence>
                          {late !== 'done' && (
                            <motion.span exit={{ x: -160, y: -260, scale: 0.4, opacity: 0 }} transition={{ duration: 0.8, ease: EASE }}>
                              <Avatar code={LATE.code} size={30} bg="#fff" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      tl.pause();
                      assignLate();
                    }}
                    disabled={late !== 'waiting'}
                    className={`mt-2 flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-bold ${late === 'waiting' ? 'border border-arena text-arena' : 'bg-tint-success text-success-text'}`}
                  >
                    {late === 'waiting' ? (
                      <>
                        <UserPlus size={14} /> {LATE.name} → 빈자리 팀에 배정
                      </>
                    ) : (
                      <>
                        <Check size={14} strokeWidth={3} /> 2팀에 배정했어요
                      </>
                    )}
                  </button>
                  <div className="mt-auto rounded-lg bg-surface px-2.5 py-2">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-bold">AI 예산</span>
                      <span className="mono font-semibold">{ai.toFixed(0)}% 사용</span>
                    </div>
                    <div className="relative mt-1.5 h-2.5 rounded-full bg-white">
                      <motion.div className="h-2.5 rounded-full bg-arena" animate={{ width: `${ai}%` }} />
                      <span className="absolute -top-0.5 right-0 h-3.5 w-[3px] rounded bg-danger" />
                    </div>
                    <p className="mt-1 text-[11px] text-muted">캠프별 한도 안에서만 AI 코치가 답해요</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Points items={POINTS} active={s} onPick={tl.jumpBeat} />
        </div>
      </SlideFrame>
    </ShotsProvider>
  );
}

function Spectate({ team, section, progress, notice }: { team: number; section: number; progress: number; notice: { text: string; key: number } | null }) {
  const t = TEAMS[team - 1];
  const st = STEPS[section - 2];
  return (
    <div className="relative h-[176px] overflow-hidden rounded-lg bg-canvas ring-1 ring-line">
      <AnimatePresence mode="wait">
        <motion.div key={`${team}-${section}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
          <div className="flex items-center justify-between bg-white px-2.5 py-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-bold">
              <span className="grid h-4 w-4 place-items-center rounded bg-ink text-[9px] text-white">{team}</span>
              {t.name}
            </span>
            <span className="rounded-full bg-arena px-1.5 text-[9px] font-bold text-white">{st?.code}</span>
          </div>
          <div className="p-2.5">
            <p className="text-[10px] text-muted">
              {st?.code} · {Math.max(1, progress)} / 10
            </p>
            <p className="text-[12.5px] font-extrabold leading-snug">{st?.name}</p>
            <div className="mt-2 space-y-1.5 rounded-md bg-white p-2">
              <div className="h-2 w-[85%] rounded bg-surface-strong" />
              <div className="h-2 w-[70%] rounded bg-surface-strong" />
              <div className="flex items-center gap-1">
                <div className="h-2 rounded bg-tint-blue-24" style={{ width: `${20 + progress * 6}%` }} />
                <span className="caret h-2.5 text-arena" />
              </div>
            </div>
            <div className="mt-2 flex -space-x-1.5">
              {teamMembers(team).map((m) => (
                <Avatar key={m.id} code={m.code} size={22} bg="#fff" />
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {notice && (
          <motion.div
            key={notice.key}
            className="absolute inset-x-2 top-8 flex items-center gap-1.5 rounded-lg bg-ink px-2.5 py-2 text-[11.5px] font-bold text-white shadow-float"
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          >
            <Bell size={13} className="shrink-0 text-yellow" /> 공지 · {notice.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
