'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Loader } from 'lucide-react';
import { useMemo } from 'react';
import SlideFrame from '@/components/ui/SlideFrame';
import { Avatar, Character } from '@/components/ui/Avatar';
import { CountUp } from '@/components/ui/motion';
import { AXES, PEOPLE, ROLES, TEAMS, type Person } from '@/lib/data';
import { Phone, Points, ShotsProvider, SimControls, useTimeline } from './kit';

const DURATIONS = [900, 1700, 2100, 3200, 1500, 1500, 1500, 1500, 2700, 4200];

const POINTS = [
  { from: 0, title: '38문항 · 10분 상황 문제', body: '정답 없는 상황에서 고르는 검사예요. 서술형 답은 AI가 해석해 근거로 더해요.' },
  { from: 3, title: '32종 캐릭터 결과 카드', body: '실행·초점·결정·규모 4개 축과 확신형·탐색형으로 내 유형이 나와요. 역할 친화도도 함께 보여 줘요.' },
  { from: 4, title: '자동 팀 편성', body: '같이·따로 → 역할 → 성향 → 관심 순서로 짜서 CEO~CPO 여섯 자리가 팀마다 고루 들어가요.' },
  { from: 9, title: '한 팀이 된 이유까지', body: '프로젝터에서 한 팀씩 공개하고, 팀마다 “우리가 한 팀이 된 이유”를 보여 줘 첫 대화를 열어 줘요.' },
];
const BEATS = POINTS.map((p) => p.from);

const CRITERIA = [
  { k: '같이·따로', d: '혼자 할지, 같이 할지' },
  { k: '역할', d: 'CEO~CPO를 고루' },
  { k: '성향', d: '돌파형·설계형을 섞어' },
  { k: '관심', d: '관심 분야가 겹치게' },
];

const ROLE_COLORS: Record<string, string> = { CEO: '#2b4bff', CTO: '#0d9488', CMO: '#d946ef', COO: '#f97316', CFO: '#65a30d', CPO: '#8b5cf6' };

const SHOTS = [
  { src: '/screens/team-meet.webp', caption: 'S1 우리 팀 만나기 — 매칭이 준 자리, 역할 적합도, 한 팀이 된 이유' },
  { src: '/screens/profile.webp', caption: 'S0 프로필 — 검사가 끝나면 32종 캐릭터 중 하나가 붙어요' },
];

/* 매칭 보드 좌표 (보드 안 캔버스 기준) */
const CANVAS_W = 878;
const POOL_CELL_W = 87.8;
const POOL_CELL_H = 116;
const TEAM_COL_W = CANVAS_W / 5;
const TEAM_ROW_H = 66;

export default function MatchSim() {
  const tl = useTimeline(DURATIONS, { beats: BEATS });
  const s = tl.step;
  const me = PEOPLE.find((p) => p.me)!;

  const pool = useMemo(() => {
    // 팀 순서와 섞인 입장 순서
    return [...PEOPLE].sort((a, b) => ((PEOPLE.indexOf(a) * 17) % 30) - ((PEOPLE.indexOf(b) * 17) % 30));
  }, []);

  const teamed = s >= 8;
  const criteriaActive = s >= 4 && s <= 7 ? s - 4 : s > 7 ? 4 : -1;
  const testedBase = 18;
  const tested = s >= 2 ? 30 : testedBase;

  const posOf = (p: Person) => {
    if (!teamed) {
      const i = pool.indexOf(p);
      return { x: (i % 10) * POOL_CELL_W + 12, y: Math.floor(i / 10) * POOL_CELL_H + 6, scale: 1 };
    }
    const members = PEOPLE.filter((m) => m.team === p.team).sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role));
    const r = members.indexOf(p);
    return { x: (p.team - 1) * TEAM_COL_W + 8, y: 50 + r * TEAM_ROW_H, scale: 0.75 };
  };

  return (
    <ShotsProvider>
      <SlideFrame
        compact
        title="38문항 성향 검사로"
        accent="역할과 성향이 섞인 팀을 자동으로 짭니다"
        aside={<SimControls tl={tl} shots={SHOTS} />}
        footnote="실제 제품 흐름을 재현한 시뮬레이션입니다. 검사 문항은 예시이며, 참가자 이름·유형·팀 구성은 시연용 가상 데이터입니다."
      >
        <div className="grid h-full grid-cols-[1fr_390px] gap-8">
          <div className="flex items-center justify-center gap-9">
            {/* 학생 휴대폰 */}
            <Phone width={340} height={720}>
              <AnimatePresence mode="wait">
                {s <= 2 && <QuestionScreen key="q" step={s} />}
                {s === 3 && <ResultScreen key="r" me={me} />}
                {s >= 4 && s <= 7 && <WaitingScreen key="w" me={me} />}
                {s >= 8 && <TeamScreen key="t" />}
              </AnimatePresence>
            </Phone>

            {/* 매칭 보드 */}
            <div className="relative flex h-full max-h-[800px] w-[926px] flex-col rounded-[22px] bg-white p-6 shadow-float">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="rounded-md bg-ink px-2 py-0.5 text-[14px] font-bold text-white">S1</span>
                  <span className="text-[22px] font-extrabold">매칭 보드</span>
                  <span className="text-[16px] text-muted">30명 · 5팀</span>
                </div>
                <span className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[16px] font-bold ${tested === 30 ? 'bg-tint-success text-success-text' : 'bg-tint-yellow text-[#7a5b00]'}`}>
                  {tested === 30 ? <Check size={16} strokeWidth={3} /> : <Loader size={16} className="animate-spin" />}
                  검사 완료 <CountUp to={tested} from={testedBase} duration={1.6} delay={0.1} /> / 30
                </span>
              </div>

              {/* 매칭 기준 */}
              <div className="mt-4 flex items-center gap-2">
                {CRITERIA.map((c, i) => {
                  const on = criteriaActive === i;
                  const done = criteriaActive > i;
                  return (
                    <div key={c.k} className="flex min-w-0 flex-1 items-center gap-2">
                      <motion.div
                        className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 py-2 transition-colors ${on ? 'bg-arena text-white' : done ? 'bg-ink text-white' : 'bg-surface text-muted'}`}
                        animate={{ scale: on ? 1.05 : 1 }}
                      >
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[13px] font-bold ${on ? 'bg-white text-arena' : done ? 'bg-white/20' : 'bg-white'}`}>
                          {done ? <Check size={14} strokeWidth={3} /> : i + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block whitespace-nowrap text-[16px] font-bold leading-tight">{c.k}</span>
                          <span className={`block whitespace-nowrap text-[12px] leading-tight ${on || done ? 'text-white/75' : 'text-faint'}`}>{c.d}</span>
                        </span>
                      </motion.div>
                      {i < CRITERIA.length - 1 && <ArrowRight size={16} className="shrink-0 text-faint" />}
                    </div>
                  );
                })}
              </div>

              {/* 캔버스 */}
              <div className="relative mt-5 h-[452px] w-[878px]">
                {/* 팀 칸 */}
                <AnimatePresence>
                  {teamed &&
                    TEAMS.map((t, c) => (
                      <motion.div
                        key={t.no}
                        className={`absolute top-0 rounded-xl ${t.no === 3 && s >= 9 ? 'bg-tint-blue ring-2 ring-arena' : 'bg-surface'}`}
                        style={{ left: c * TEAM_COL_W + 2, width: TEAM_COL_W - 6, height: 452 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: 0.1 + c * 0.05 }}
                      >
                        <div className="flex items-center gap-2 px-3 pt-2.5">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color }} />
                          <span className="text-[16px] font-extrabold">{t.no}팀</span>
                          {t.no === 3 && s >= 9 && <span className="rounded-full bg-arena px-2 py-0.5 text-[11px] font-bold text-white">우리 팀</span>}
                        </div>
                      </motion.div>
                    ))}
                </AnimatePresence>

                {/* 참가자 */}
                {PEOPLE.map((p, idx) => {
                  const pos = posOf(p);
                  const isTested = s >= 2 || pool.indexOf(p) < testedBase;
                  const order = teamed ? (p.team - 1) * 0.06 + (ROLES.indexOf(p.role) * 0.03) : 0;
                  return (
                    <motion.div
                      key={p.id}
                      className="absolute left-0 top-0 origin-top-left"
                      initial={false}
                      animate={{ x: pos.x, y: pos.y, scale: pos.scale }}
                      transition={{ type: 'spring', stiffness: 90, damping: 16, delay: order }}
                      style={{ zIndex: 10 + idx }}
                    >
                      <div className="relative">
                        <div className={`transition duration-500 ${isTested ? '' : 'opacity-35 grayscale'}`}>
                          <Avatar code={p.code} size={64} ring={p.me ? '#2b4bff' : undefined} />
                        </div>
                        {p.me && <span className="absolute -right-2 -top-1 rounded-full bg-arena px-1.5 text-[11px] font-bold text-white">나</span>}
                        {!teamed && (
                          <div className="absolute left-1/2 top-[70px] w-[86px] -translate-x-1/2 text-center">
                            <AnimatePresence mode="wait">
                              <motion.span
                                key={`${criteriaActive}-${isTested}`}
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ delay: (pool.indexOf(p) % 10) * 0.025 }}
                                className="inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-bold"
                                style={tagStyle(p, criteriaActive, isTested)}
                              >
                                {tagText(p, criteriaActive, isTested)}
                              </motion.span>
                            </AnimatePresence>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {/* 팀 안 이름표 */}
                {teamed &&
                  PEOPLE.map((p) => {
                    const pos = posOf(p);
                    return (
                      <motion.div
                        key={`label-${p.id}`}
                        className="absolute"
                        style={{ left: pos.x + 54, top: pos.y + 6 }}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.1 + (p.team - 1) * 0.08 }}
                      >
                        <p className={`text-[15px] font-bold leading-tight ${p.me ? 'text-arena' : ''}`}>{p.name}</p>
                        <p className="text-[12px] font-bold" style={{ color: ROLE_COLORS[p.role] }}>
                          {p.role}
                        </p>
                      </motion.div>
                    );
                  })}
              </div>

              {/* 하단 상태 */}
              <div className="mt-4 min-h-0 flex-1">
                <AnimatePresence mode="wait">
                  {s >= 9 ? (
                    <motion.div key="why" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-ink p-4 text-white">
                      <p className="mb-2 text-[15px] font-bold text-yellow">3팀 · 우리가 한 팀이 된 이유</p>
                      <div className="grid grid-cols-3 gap-4 text-[14px] leading-snug text-white/85">
                        <p>
                          <b className="text-white">①</b> 밀고 들어가는 사람(도윤·하람)과 조건을 재는 사람(서연·민재)이 반반이라 결정이 빨리 나고 빨리 검증돼요.
                        </p>
                        <p>
                          <b className="text-white">②</b> 역할 친화도가 CEO·CTO·CMO·COO·CFO·CPO로 한 자리씩 흩어져 빈자리 없이 시작해요.
                        </p>
                        <p>
                          <b className="text-white">③</b> 관심 분야가 환경·플랫폼에 몰려 있어 아이템 방향에서 시간을 아낄 수 있어요.
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.p key={`st-${Math.min(s, 8)}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-full items-center justify-center rounded-2xl bg-surface text-[18px] font-semibold text-fg-2">
                      {s < 2 && '참가자들이 휴대폰으로 성향 검사를 하고 있어요'}
                      {s === 2 && '검사 끝! 30명 결과가 다 모였어요'}
                      {s === 3 && '각자 휴대폰에서 내 결과 이야기를 넘겨 봐요'}
                      {s >= 4 && s <= 7 && `매칭 기준 ${criteriaActive + 1}: ${CRITERIA[criteriaActive].k} — ${CRITERIA[criteriaActive].d}`}
                      {s === 8 && '5팀이 짜였어요. 프로젝터에서 한 팀씩 공개해요'}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <Points items={POINTS} active={s} onPick={tl.jumpBeat} />
        </div>
      </SlideFrame>
    </ShotsProvider>
  );
}

/* ───────── 휴대폰 화면들 ───────── */

function QuestionScreen({ step }: { step: number }) {
  const answered = step >= 1;
  const qn = step >= 2 ? 38 : 12;
  return (
    <motion.div className="px-5 pt-3" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
      <div className="flex items-center justify-between text-[13px] font-bold">
        <span>창업 성향 검사</span>
        <span className="mono text-muted">
          <CountUp key={qn} to={qn} from={step >= 2 ? 12 : 12} duration={step >= 2 ? 1.5 : 0.01} delay={0} /> / 38
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-strong">
        <motion.div className="h-full rounded-full bg-arena" initial={{ width: `${(11 / 38) * 100}%` }} animate={{ width: `${(qn / 38) * 100}%` }} transition={{ duration: step >= 2 ? 1.5 : 0.4 }} />
      </div>
      {step < 2 ? (
        <>
          <p className="mt-6 text-[12px] font-bold tracking-[0.1em] text-arena">상황 문제 · 예시</p>
          <p className="mt-2 text-[20px] font-extrabold leading-snug">출시를 일주일 앞뒀어요. 이번 주에 가장 먼저 할 일은?</p>
          <div className="mt-5 space-y-2.5">
            {['일단 내보내고 손님 반응부터 본다', '테스트·확인을 끝내고 완성도를 올린다', '팀원 모두와 회의해서 함께 정한다', '출시 범위를 줄여 확실한 것만 낸다'].map((o, i) => {
              const picked = answered && i === 1;
              return (
                <motion.div
                  key={o}
                  className={`flex items-center gap-3 rounded-xl border-2 p-3 text-[14.5px] font-semibold leading-snug ${picked ? 'border-arena bg-tint-blue text-arena' : 'border-line bg-white'}`}
                  animate={{ scale: picked ? 1.02 : 1 }}
                >
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${picked ? 'border-arena bg-arena text-white' : 'border-line-strong/50'}`}>
                    {picked && <Check size={13} strokeWidth={3.5} />}
                  </span>
                  {o}
                </motion.div>
              );
            })}
          </div>
          <p className="mt-5 text-center text-[12px] text-muted">정답은 없어요. 지금의 나에 가까운 쪽을 골라요</p>
        </>
      ) : (
        <div className="mt-24 flex flex-col items-center text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2, type: 'spring' }} className="grid h-20 w-20 place-items-center rounded-full bg-tint-success text-success">
            <Check size={42} strokeWidth={3} />
          </motion.div>
          <p className="mt-5 text-[22px] font-extrabold">검사를 마쳤어요</p>
          <p className="mt-2 text-[14px] text-muted">내 캐릭터를 만나러 가요</p>
        </div>
      )}
    </motion.div>
  );
}

function ResultScreen({ me }: { me: Person }) {
  const axes = [62, 57, 71, 64];
  const sides = ['plus', 'minus', 'plus', 'minus'] as const;
  return (
    <motion.div className="px-5 pt-2" initial={{ opacity: 0, rotateY: 70 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.6 }}>
      <p className="text-center text-[12px] font-bold tracking-[0.12em] text-muted">나의 창업가 유형</p>
      <div className="relative mx-auto mt-1 grid h-[190px] w-[190px] place-items-center rounded-[28px] bg-gradient-to-b from-tint-blue to-white">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <Character code={me.code} size={176} alt="기러기 캐릭터" />
        </motion.div>
      </div>
      <p className="mt-2 text-center text-[13px] font-semibold text-arena">기러기 · 탐색형</p>
      <p className="text-center text-[25px] font-extrabold">연합 사령관</p>
      <p className="mt-1 text-center text-[13px] text-fg-2">“누구와 편대를 짤지 맞춰 보는 중이에요”</p>
      <div className="mt-4 space-y-2.5 rounded-2xl bg-surface p-3.5">
        {AXES.map((a, i) => {
          const pct = axes[i];
          const right = sides[i] === 'plus';
          return (
            <div key={a.key}>
              <div className="mb-1 flex justify-between text-[11.5px] font-semibold">
                <span className={right ? 'text-faint' : 'text-arena'}>{a.minus}</span>
                <span className="text-muted">{a.title}</span>
                <span className={right ? 'text-arena' : 'text-faint'}>{a.plus}</span>
              </div>
              <div className="relative h-2 rounded-full bg-white">
                <span className="absolute left-1/2 top-0 h-2 w-px bg-line-strong/50" />
                <motion.div
                  className="absolute top-0 h-2 rounded-full bg-arena"
                  style={right ? { left: '50%' } : { right: '50%' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct - 50}%` }}
                  transition={{ delay: 0.5 + i * 0.12, duration: 0.6 }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl bg-ink px-3.5 py-2.5 text-white">
        <span className="text-[12px] text-white/70">역할 친화도 1·2위</span>
        <span className="flex gap-1.5">
          {['CEO', 'COO'].map((r) => (
            <span key={r} className="rounded-md bg-arena px-2 py-0.5 text-[12px] font-bold">
              {r}
            </span>
          ))}
        </span>
      </div>
    </motion.div>
  );
}

function WaitingScreen({ me }: { me: Person }) {
  return (
    <motion.div className="flex h-[620px] flex-col items-center justify-center px-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="relative h-[120px] w-[120px]">
        <motion.div className="absolute inset-0 rounded-full border-4 border-tint-blue-24 border-t-arena" animate={{ rotate: 360 }} transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }} />
        <div className="absolute inset-3 grid place-items-center rounded-full bg-tint-blue">
          <Character code={me.code} size={84} />
        </div>
      </div>
      <p className="mt-6 text-[21px] font-extrabold">팀을 짜고 있어요</p>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">관리자가 팀 짜기를 시작하면 팀 발표 화면으로 저절로 넘어가요</p>
    </motion.div>
  );
}

function TeamScreen() {
  const mates = PEOPLE.filter((p) => p.team === 3).sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role));
  return (
    <motion.div className="px-5 pt-3" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-[15px] font-bold text-white">3</span>
        <span className="text-[13px] font-bold text-muted">팀이 정해졌어요</span>
      </div>
      <p className="mt-3 text-[24px] font-extrabold leading-tight">반가워요! 우리 팀원을 만나 볼까요?</p>
      <div className="mt-4 space-y-2">
        {mates.map((m, i) => (
          <motion.div key={m.id} className={`flex items-center gap-3 rounded-xl p-2 ${m.me ? 'bg-tint-blue ring-2 ring-arena' : 'bg-surface'}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }}>
            <Avatar code={m.code} size={46} bg="#fff" />
            <div className="flex-1">
              <p className="text-[15px] font-bold">
                {m.name} {m.me && <span className="text-[11px] text-arena">나</span>}
              </p>
              <p className="text-[11.5px] text-muted">매칭이 준 자리</p>
            </div>
            <span className="rounded-md px-2 py-0.5 text-[12px] font-bold text-white" style={{ background: ROLE_COLORS[m.role] }}>
              {m.role}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function tagText(p: Person, criteria: number, tested: boolean) {
  if (!tested) return '검사 중';
  if (criteria === 0) return '같이';
  if (criteria === 1) return p.role;
  if (criteria === 2) return p.code.slice(0, 4);
  if (criteria === 3) return p.interest;
  return p.name;
}

function tagStyle(p: Person, criteria: number, tested: boolean): React.CSSProperties {
  if (!tested) return { background: '#fff6cc', color: '#7a5b00' };
  if (criteria === 0) return { background: '#e3f6ed', color: '#0e7a47' };
  if (criteria === 1) return { background: ROLE_COLORS[p.role], color: '#fff' };
  if (criteria === 2) return { background: p.code.startsWith('R') ? '#ffedd5' : '#eef1ff', color: p.code.startsWith('R') ? '#c2410c' : '#2b4bff' };
  if (criteria === 3) return { background: '#17150f', color: '#fff' };
  return { background: 'transparent', color: '#48443c' };
}
