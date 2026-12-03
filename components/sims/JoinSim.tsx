'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, CircleCheck, Keyboard, RotateCcw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useMemo, useRef, useState } from 'react';
import SlideFrame from '@/components/ui/SlideFrame';
import { Avatar } from '@/components/ui/Avatar';
import { Wordmark } from '@/components/ui/Logo';
import { LINKS, PEOPLE } from '@/lib/data';
import { Phone, Points, ShotsProvider, SimControls, useTimeline, useTyped } from './kit';

const CODE = 'NURI26';
const NICK = '발표자';
const BASE_ARRIVED = 11;
const ALLOWED = /^[A-Z0-9]$/;

const DURATIONS = [800, 1500, 1100, 500, 500, 700, 3200, 5600];

const POINTS = [
  { from: 0, title: '6자리 캠프 코드 + 닉네임', body: '프로젝터에 뜬 대문자·숫자 6자 코드만 넣으면 끝. 회원가입·비밀번호가 없어요.' },
  { from: 3, title: 'AI 사용 동의 절차', body: '이름·검사 응답을 캠프에 쓰는 것, 쓴 내용을 AI 코치가 읽는 것에 입장할 때 동의를 받아요.' },
  { from: 5, title: '입장 현황이 실시간으로', body: '입장·프로필·검사 완료 수가 프로젝터와 강사 콘솔에 바로 쌓여요. 늦게 온 학생은 대기실을 거쳐 팀에 배정돼요.' },
  { from: 7, title: '다시 들어와도 이어서', body: '같은 닉네임과 재입장 PIN으로 다시 들어오면 하던 곳에서 이어서 해요.' },
];
const BEATS = POINTS.map((p) => p.from);

const SHOTS = [
  { src: '/screens/join.webp', caption: '입장 화면 — 오늘의 흐름과 캠프 코드·닉네임·동의' },
  { src: '/screens/profile.webp', caption: '입장 직후 프로필 — 내 캠프 카드가 한 칸씩 채워져요' },
];

export default function JoinSim() {
  const tl = useTimeline(DURATIONS, { beats: BEATS });
  const s = tl.step;

  /* 직접 해보기 모드 */
  const [manual, setManual] = useState(false);
  const [mCode, setMCode] = useState('');
  const [mNick, setMNick] = useState('');
  const [mAgree, setMAgree] = useState([false, false]);
  const [mJoined, setMJoined] = useState(false);
  const [mError, setMError] = useState('');
  const codeRef = useRef<HTMLInputElement>(null);

  const startManual = () => {
    if (manual) return;
    tl.pause();
    setManual(true);
    setMCode('');
    setMNick('');
    setMAgree([false, false]);
    setMJoined(false);
    setMError('');
  };
  const resetAll = () => {
    setManual(false);
    tl.restart();
  };

  const typedCode = useTyped(CODE, s === 1, { cps: 5.2, done: s > 1 });
  const typedNick = useTyped(NICK, s === 2, { cps: 3.6, done: s > 2 });

  const code = manual ? mCode : typedCode.text;
  const nick = manual ? mNick : typedNick.text;
  const agree = manual ? mAgree : [s >= 4, s >= 5];
  const pressing = !manual && s === 5;
  const joined = manual ? mJoined : s >= 6;

  /* 다른 참가자 입장 */
  const [others, setOthers] = useState(0);
  useEffect(() => {
    if (manual) return;
    if (s < 7) {
      setOthers(0);
      return;
    }
    const t = setInterval(() => setOthers((o) => (o >= 18 ? o : o + 1)), 280);
    return () => clearInterval(t);
  }, [s, manual]);

  const arrived = BASE_ARRIVED + (joined ? 1 : 0) + others;
  const profiled = Math.max(4, Math.round(arrived * 0.78) - 3);
  const tested = Math.max(0, Math.round((arrived - 12) * 0.9));

  const roster = useMemo(() => {
    const others = PEOPLE.filter((p) => !p.me);
    const me = PEOPLE.find((p) => p.me)!;
    return [...others.slice(0, BASE_ARRIVED), me, ...others.slice(BASE_ARRIVED)];
  }, []);

  const submitManual = () => {
    if (mCode !== CODE) return setMError(mCode.length < 6 ? '캠프 코드 6자를 넣어 주세요' : '없는 캠프 코드예요. 프로젝터 화면을 다시 봐 주세요');
    const n = mNick.trim();
    if (n.length < 2 || n.length > 12) return setMError('닉네임은 2~12자로 지어요');
    if (!mAgree[0] || !mAgree[1]) return setMError('두 가지 동의를 체크해 주세요');
    setMError('');
    setMJoined(true);
  };

  return (
    <ShotsProvider>
      <SlideFrame
        compact
        title="코드와 닉네임만으로"
        accent="가입 없이 바로 입장합니다"
        aside={<SimControls tl={tl} shots={SHOTS} />}
        footnote="실제 제품 흐름을 재현한 시뮬레이션입니다. 캠프 코드 NURI26 · 시연용 가상 데이터. 휴대폰 화면을 누르면 직접 입력해 볼 수 있어요."
      >
        <div className="grid h-full grid-cols-[1fr_390px] gap-8">
          <div className="flex items-center justify-center gap-10">
            {/* 프로젝터 */}
            <div className="relative flex h-full max-h-[800px] w-[850px] flex-col rounded-[22px] bg-ink p-8 text-white shadow-deep">
              <div className="flex items-center justify-between">
                <Wordmark className="text-[18px]" />
                <span className="text-[14px] text-white/50">F 키를 누르면 전체 화면이 돼요</span>
              </div>
              <p className="mt-6 text-[17px] font-semibold text-white/60">누리대학교 2026 가을 창업캠프 · 캠프 코드</p>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex gap-3">
                  {Array.from(CODE).map((ch, i) => (
                    <motion.div
                      key={i}
                      className="grid h-[124px] w-[92px] place-items-center rounded-[14px] bg-white text-[78px] font-extrabold text-ink"
                      style={{ fontFamily: 'var(--font-archivo)' }}
                      initial={{ rotateX: -90, opacity: 0 }}
                      animate={{ rotateX: 0, opacity: 1 }}
                      transition={{ delay: 0.35 + i * 0.07, type: 'spring', stiffness: 220, damping: 18 }}
                    >
                      {ch}
                    </motion.div>
                  ))}
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="rounded-xl bg-white p-2.5">
                    <QRCodeSVG value={LINKS.demo} size={112} fgColor="#17150f" level="M" />
                  </div>
                  <span className="text-[12px] text-white/50">휴대폰으로 찍어도 돼요</span>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-4 gap-3">
                <Counter label="입장" value={arrived} accent />
                <Counter label="프로필 완료" value={profiled} />
                <Counter label="검사 완료" value={tested} />
                <Counter label="정원" value={30} dim />
              </div>

              <p className="mb-3 mt-7 flex items-center justify-between text-[15px] font-semibold text-white/60">
                <span>들어온 사람</span>
                <span className="mono text-white/40">{arrived} / 30</span>
              </p>
              <div className="grid flex-1 grid-cols-10 content-start gap-x-2 gap-y-3">
                {roster.map((p, i) => {
                  const isMe = !!p.me;
                  const visible = isMe ? joined : i < BASE_ARRIVED || i - 1 < BASE_ARRIVED + others;
                  return (
                    <div key={p.id} className="flex flex-col items-center gap-1">
                      <AnimatePresence>
                        {visible ? (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                            className="relative"
                          >
                            <Avatar code={p.code} size={60} bg="#2a2721" ring={isMe ? '#2b4bff' : undefined} />
                            {isMe && <span className="absolute -right-1 -top-1 rounded-full bg-arena px-1.5 text-[11px] font-bold">나</span>}
                          </motion.div>
                        ) : (
                          <div className="h-[60px] w-[60px] rounded-full border-2 border-dashed border-white/12" />
                        )}
                      </AnimatePresence>
                      <span className={`h-[16px] text-[12px] ${visible ? (isMe ? 'font-bold text-white' : 'text-white/60') : 'text-transparent'}`}>
                        {isMe && manual ? mNick || NICK : p.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 학생 휴대폰 */}
            <div className="relative">
              <Phone>
                <AnimatePresence mode="wait">
                  {!joined ? (
                    <motion.div key="form" className="px-6 pt-4" exit={{ opacity: 0, x: -30 }} onPointerDown={startManual}>
                      <div className="mb-1 flex items-center gap-2">
                        <span className="grid h-6 w-6 place-items-center rounded-md bg-arena text-[11px] font-black text-white">A</span>
                        <span className="text-[12px] font-bold tracking-[0.12em] text-muted">NURI26</span>
                      </div>
                      <p className="mt-3 text-[24px] font-extrabold">캠프에 들어가요</p>
                      <p className="mb-2 mt-5 text-[14px] font-bold">캠프 코드</p>
                      <div className="relative" onClick={() => codeRef.current?.focus()}>
                        <div className="flex gap-1.5">
                          {Array.from({ length: 6 }).map((_, i) => {
                            const ch = code[i];
                            const focus = (manual ? mCode.length : typedCode.text.length) === i && (manual || s === 1);
                            return (
                              <div
                                key={i}
                                className={`grid h-[50px] w-[45px] place-items-center rounded-lg border-2 text-[24px] font-extrabold transition ${
                                  focus ? 'border-arena bg-tint-blue' : ch ? 'border-ink/70 bg-white' : 'border-line bg-surface'
                                }`}
                              >
                                <AnimatePresence>
                                  {ch && (
                                    <motion.span initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                                      {ch}
                                    </motion.span>
                                  )}
                                </AnimatePresence>
                              </div>
                            );
                          })}
                        </div>
                        {manual && (
                          <input
                            ref={codeRef}
                            aria-label="캠프 코드"
                            value={mCode}
                            autoFocus
                            maxLength={6}
                            onChange={(e) => {
                              const v = Array.from(e.target.value.toUpperCase()).filter((c) => ALLOWED.test(c)).join('').slice(0, 6);
                              setMCode(v);
                              setMError('');
                            }}
                            className="absolute inset-0 opacity-0"
                          />
                        )}
                      </div>
                      <p className="mt-1.5 text-[11px] text-muted">대문자와 숫자 6자예요. 프로젝터 화면에 떠 있어요</p>

                      <p className="mb-2 mt-4 text-[14px] font-bold">닉네임</p>
                      {manual ? (
                        <input
                          aria-label="닉네임"
                          value={mNick}
                          maxLength={12}
                          onChange={(e) => {
                            setMNick(e.target.value);
                            setMError('');
                          }}
                          placeholder="2~12자"
                          className="h-[48px] w-full rounded-lg border-2 border-line bg-white px-3 text-[18px] font-semibold outline-none focus:border-arena"
                        />
                      ) : (
                        <div className={`flex h-[48px] items-center rounded-lg border-2 px-3 text-[18px] font-semibold ${s === 2 ? 'border-arena' : 'border-line'}`}>
                          {nick}
                          {s === 2 && <span className="caret text-arena" />}
                        </div>
                      )}
                      <p className="mt-1.5 text-[11px] text-muted">팀원 화면에 이 이름이 보여요 · 다시 들어올 때도 같은 닉네임</p>

                      <div className="mt-4 space-y-2.5 rounded-xl bg-surface p-3">
                        {['이름과 검사 응답을 캠프 진행에 쓰는 데 동의해요', '쓴 내용을 AI 코치가 읽고 답하는 데 동의해요'].map((t, i) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => manual && setMAgree((a) => a.map((v, k) => (k === i ? !v : v)))}
                            className="flex w-full items-start gap-2 text-left text-[12.5px] leading-snug text-fg-2"
                          >
                            <span className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border-2 transition ${agree[i] ? 'border-arena bg-arena text-white' : 'border-line-strong/60 bg-white'}`}>
                              {agree[i] && <Check size={12} strokeWidth={3.5} />}
                            </span>
                            {t}
                          </button>
                        ))}
                      </div>
                      <motion.button
                        type="button"
                        onClick={() => manual && submitManual()}
                        animate={{ scale: pressing ? 0.95 : 1 }}
                        className={`mt-4 h-[50px] w-full rounded-xl text-[18px] font-bold text-white transition ${pressing ? 'bg-arena-press' : 'bg-arena'}`}
                      >
                        입장
                      </motion.button>
                      {mError && <p className="mt-2 text-center text-[12px] font-semibold text-danger">{mError}</p>}
                    </motion.div>
                  ) : (
                    <motion.div key="joined" className="px-6 pt-8" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}>
                        <CircleCheck size={58} className="text-success" />
                      </motion.div>
                      <p className="mt-4 text-[26px] font-extrabold leading-tight">
                        {manual ? mNick : NICK}님,
                        <br />
                        입장했어요!
                      </p>
                      <p className="mt-2 text-[14px] text-muted">입장하면 이렇게 진행돼요</p>
                      <ol className="mt-4 space-y-2.5">
                        {[
                          ['프로필', '2분 · 관심 분야 · 맡고 싶은 자리'],
                          ['창업 성향 검사', '38문항 · 10분 · 정답 없는 상황 문제'],
                          ['내 결과 이야기', '내 캐릭터와 결과를 넘겨 봐요'],
                          ['팀 발표', '역할·성향·관심을 섞어 팀을 짜요'],
                        ].map(([t, d], i) => (
                          <motion.li
                            key={t}
                            className={`flex gap-3 rounded-xl p-3 ${i === 0 ? 'bg-tint-blue ring-2 ring-arena' : 'bg-surface'}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 + i * 0.1 }}
                          >
                            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-bold ${i === 0 ? 'bg-arena text-white' : 'bg-white text-muted'}`}>{i + 1}</span>
                            <span>
                              <span className="block text-[15px] font-bold">{t}</span>
                              <span className="block text-[12px] text-muted">{d}</span>
                            </span>
                          </motion.li>
                        ))}
                      </ol>
                      <div className="mt-4 flex h-[46px] items-center justify-center rounded-xl bg-arena text-[16px] font-bold text-white">프로필 쓰러 가기 →</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Phone>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <Points items={POINTS} active={manual ? (mJoined ? 6 : 3) : s} onPick={tl.jumpBeat} />
            {manual ? (
              <button type="button" onClick={resetAll} className="flex items-center justify-center gap-2 rounded-[16px] bg-white px-5 py-4 text-[19px] font-bold text-fg-2 shadow-sheet hover:text-ink">
                <RotateCcw size={18} /> 자동 시연으로 돌아가기
              </button>
            ) : (
              <button
                type="button"
                onClick={startManual}
                className="flex items-center justify-center gap-2 rounded-[16px] border-2 border-dashed border-arena/50 bg-white/70 px-5 py-4 text-[19px] font-bold text-arena hover:bg-white"
              >
                <Keyboard size={20} /> 직접 입력해 보기 · 코드 NURI26
              </button>
            )}
          </div>
        </div>
      </SlideFrame>
    </ShotsProvider>
  );
}

function Counter({ label, value, accent, dim }: { label: string; value: number; accent?: boolean; dim?: boolean }) {
  return (
    <div className="rounded-[14px] bg-white/6 px-4 py-3">
      <motion.p key={value} initial={{ y: -6, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className={`num text-[46px] font-extrabold leading-none ${accent ? 'text-yellow' : dim ? 'text-white/45' : 'text-white'}`}>
        {value}
      </motion.p>
      <p className="mt-1.5 text-[15px] text-white/60">{label}</p>
    </div>
  );
}
