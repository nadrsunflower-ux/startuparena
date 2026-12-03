'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Pause, Play, RotateCcw, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSlideScope } from '@/components/deck/DeckContext';

/* ───────────────────────── 타임라인 ─────────────────────────
 * durations[k] = k번째 장면에 머무는 시간(ms). step 은 지금 장면 번호.
 * step === durations.length 이면 끝난 상태입니다.
 *
 * beats = 이야기 단위(오른쪽 포인트 카드)가 시작하는 장면 번호. 예: [0, 3, 6, 7]
 * 발표할 때는 한 이야기 단위를 재생한 뒤 멈추고, → (클리커)를 누르면 다음 단위를 재생합니다.
 * 마지막 단위까지 끝난 뒤에 → 를 누르면 다음 슬라이드로 갑니다.
 * 컨트롤의 ▶ 는 멈추지 않고 끝까지 이어서 재생합니다.
 */
export type Timeline = {
  step: number;
  playing: boolean;
  done: boolean;
  speed: number;
  /** 지금 이야기 단위 번호 (0부터) */
  beat: number;
  beats: number[];
  play: () => void;
  pause: () => void;
  toggle: () => void;
  restart: () => void;
  next: () => void;
  prev: () => void;
  jump: (s: number) => void;
  /** 해당 장면으로 가서 그 이야기 단위를 재생 */
  jumpBeat: (s: number) => void;
  nextBeat: () => boolean;
  prevBeat: () => boolean;
  setSpeed: (s: number) => void;
};

export function useTimeline(
  durations: number[],
  { autoPlay = true, startDelay = 700, beats }: { autoPlay?: boolean; startDelay?: number; beats?: number[] } = {},
): Timeline {
  const scope = useSlideScope();
  const last = durations.length;
  // 시연은 장면마다 상태를 차례로 쌓기 때문에, 뒤에서 들어와도 처음 장면부터 재생합니다
  const [step, setStepState] = useState(0);
  const [playing, setPlaying] = useState(false);
  /** beat: 이야기 단위 끝에서 멈춤 · all: 끝까지 이어서 */
  const [mode, setMode] = useState<'beat' | 'all'>('beat');
  const [speed, setSpeed] = useState(1);
  const stepRef = useRef(step);
  const durRef = useRef(durations);
  durRef.current = durations;

  const beatKey = (beats ?? [0]).join(',');
  const B = useMemo(() => {
    const arr = Array.from(new Set([0, ...(beats ?? [])])).filter((b) => b >= 0 && b <= last);
    return arr.sort((a, b) => a - b);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beatKey, last]);

  const setStep = useCallback((n: number) => {
    stepRef.current = n;
    setStepState(n);
  }, []);

  const beatOf = useCallback(
    (st: number) => {
      let k = 0;
      B.forEach((b, i) => {
        if (b <= st) k = i;
      });
      return k;
    },
    [B],
  );

  useEffect(() => {
    if (!autoPlay) return;
    const t = setTimeout(() => setPlaying(true), startDelay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => {
      const n = step + 1;
      // 발표 모드: 다음 이야기 단위의 첫 장면 앞에서 멈춰 → 를 기다립니다
      if (mode === 'beat' && B.includes(n)) {
        setPlaying(false);
        return;
      }
      setStep(n);
    }, durRef.current[step] / speed);
    return () => clearTimeout(t);
  }, [playing, step, last, speed, mode, B, setStep]);

  const play = useCallback(() => {
    if (stepRef.current >= last) setStep(0);
    setMode('all');
    setPlaying(true);
  }, [last, setStep]);
  const pause = useCallback(() => setPlaying(false), []);
  const restart = useCallback(() => {
    setStep(0);
    setMode('beat');
    setPlaying(true);
  }, [setStep]);
  const next = useCallback(() => {
    setPlaying(false);
    setStep(Math.min(last, stepRef.current + 1));
  }, [last, setStep]);
  const prev = useCallback(() => {
    setPlaying(false);
    setStep(Math.max(0, stepRef.current - 1));
  }, [setStep]);
  const jump = useCallback(
    (s: number) => {
      setPlaying(false);
      setStep(Math.max(0, Math.min(last, s)));
    },
    [last, setStep],
  );
  const jumpBeat = useCallback(
    (s: number) => {
      setStep(Math.max(0, Math.min(last, s)));
      setMode('beat');
      setPlaying(true);
    },
    [last, setStep],
  );
  const nextBeat = useCallback((): boolean => {
    const st = stepRef.current;
    if (st >= last) return false;
    const nb = B.find((b) => b > st);
    if (nb !== undefined) {
      setStep(nb);
      setMode('beat');
      setPlaying(true);
      return true;
    }
    // 마지막 이야기 단위: 남은 장면을 건너뛰고 끝 상태로
    setPlaying(false);
    setStep(last);
    return true;
  }, [B, last, setStep]);
  const prevBeat = useCallback((): boolean => {
    const k = beatOf(stepRef.current);
    if (k === 0) return false;
    setPlaying(false);
    setStep(B[k] - 1);
    return true;
  }, [B, beatOf, setStep]);
  const toggle = useCallback(() => {
    if (playing) setPlaying(false);
    else play();
  }, [playing, play]);

  /* 덱의 → / ← (클리커)와 연결 */
  const nbRef = useRef(nextBeat);
  const pbRef = useRef(prevBeat);
  nbRef.current = nextBeat;
  pbRef.current = prevBeat;
  useEffect(() => {
    if (!scope) return;
    return scope.register({ next: () => nbRef.current(), prev: () => pbRef.current() });
  }, [scope]);

  const beat = beatOf(step);
  useEffect(() => {
    scope?.report(beat, B.length - 1);
  }, [scope, beat, B.length]);

  return { step, playing, done: step >= last, speed, beat, beats: B, play, pause, toggle, restart, next, prev, jump, jumpBeat, nextBeat, prevBeat, setSpeed };
}

/** 글자가 하나씩 쳐지는 효과. active 가 false 면 빈 문자열, done 이면 전체 문자열 */
export function useTyped(text: string, active: boolean, { cps = 26, done = false }: { cps?: number; done?: boolean } = {}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (done) {
      setN(text.length);
      return;
    }
    if (!active) {
      setN(0);
      return;
    }
    setN(0);
    const chars = Array.from(text);
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= chars.length) clearInterval(t);
    }, 1000 / cps);
    return () => clearInterval(t);
  }, [text, active, cps, done]);
  const chars = Array.from(text);
  return { text: chars.slice(0, n).join(''), typing: active && !done && n < chars.length, complete: n >= chars.length };
}

/** 일정 간격으로 실행 (멈춤 가능) */
export function useInterval(fn: () => void, ms: number | null) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (ms === null) return;
    const t = setInterval(() => ref.current(), ms);
    return () => clearInterval(t);
  }, [ms]);
}

/* ───────────────────────── 실제 화면 라이트박스 ───────────────────────── */

export type Shot = { src: string; caption: string };

const ShotsContext = createContext<(shots: Shot[], start?: number) => void>(() => {});
export const useShots = () => useContext(ShotsContext);

export function ShotsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ shots: Shot[]; i: number } | null>(null);
  const open = useCallback((shots: Shot[], start = 0) => setState({ shots, i: start }), []);
  const isOpen = state !== null;
  useEffect(() => {
    if (!isOpen) return;
    // 덱의 키보드 이동을 잠시 멈추게 하는 표시
    document.body.dataset.modal = 'open';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setState(null);
      if (e.key === 'ArrowRight') setState((s) => s && { ...s, i: (s.i + 1) % s.shots.length });
      if (e.key === 'ArrowLeft') setState((s) => s && { ...s, i: (s.i - 1 + s.shots.length) % s.shots.length });
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      delete document.body.dataset.modal;
    };
  }, [isOpen]);
  return (
    <ShotsContext.Provider value={open}>
      {children}
      <AnimatePresence>
        {state && (
          <motion.div
            className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-[#0b0a08]/90 p-12 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setState(null)}
          >
            <div className="flex w-[1560px] items-center justify-between text-white" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-success/20 px-3 py-1 text-[15px] font-bold text-[#5fe3a1]">실제 제품 화면</span>
                <span className="text-[20px] font-semibold">{state.shots[state.i].caption}</span>
              </div>
              <button type="button" aria-label="닫기" onClick={() => setState(null)} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                <X size={22} />
              </button>
            </div>
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait">
                <motion.img
                  key={state.shots[state.i].src}
                  src={state.shots[state.i].src}
                  alt={state.shots[state.i].caption}
                  className="h-[780px] w-auto rounded-xl shadow-deep ring-1 ring-white/10"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                />
              </AnimatePresence>
              {state.shots.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="이전 화면"
                    onClick={() => setState((s) => s && { ...s, i: (s.i - 1 + s.shots.length) % s.shots.length })}
                    className="absolute -left-16 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    type="button"
                    aria-label="다음 화면"
                    onClick={() => setState((s) => s && { ...s, i: (s.i + 1) % s.shots.length })}
                    className="absolute -right-16 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
                  >
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>
            {state.shots.length > 1 && (
              <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
                {state.shots.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setState((st) => st && { ...st, i })}
                    className={`overflow-hidden rounded-md ring-2 transition ${i === state.i ? 'ring-yellow' : 'ring-transparent opacity-60 hover:opacity-100'}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.src} alt="" className="h-[60px] w-auto" />
                  </button>
                ))}
              </div>
            )}
            <p className="text-[15px] text-white/50">데모 사이트({'startup-arena-demo.vercel.app'}) 캡처 · 화면 속 대학명·참가자 이름·점수는 시연용 가상 데이터입니다</p>
          </motion.div>
        )}
      </AnimatePresence>
    </ShotsContext.Provider>
  );
}

/* ───────────────────────── 시뮬레이션 컨트롤 ───────────────────────── */

export function SimControls({ tl, shots }: { tl: Timeline; shots?: Shot[] }) {
  const openShots = useShots();
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 rounded-full bg-ink p-1 pl-3 text-white shadow-float">
        <span className="mr-1 flex items-center gap-2 text-[14px] font-bold">
          <span className={`h-2 w-2 rounded-full ${tl.playing ? 'animate-pulse bg-[#ff4d4d]' : 'bg-white/40'}`} />
          <span className="mono tracking-[0.04em]">
            장면 {Math.min(tl.beat + 1, tl.beats.length)}/{tl.beats.length}
          </span>
        </span>
        <CtrlBtn label="이전 장면" onClick={() => tl.prevBeat() || tl.jumpBeat(0)}>
          <ChevronLeft size={17} />
        </CtrlBtn>
        <CtrlBtn label={tl.playing ? '일시정지' : '끝까지 이어서 재생'} onClick={tl.toggle} primary>
          {tl.playing ? <Pause size={16} /> : <Play size={16} className="translate-x-[1px]" />}
        </CtrlBtn>
        <CtrlBtn label="다음 장면" onClick={() => tl.nextBeat()}>
          <ChevronRight size={17} />
        </CtrlBtn>
        <CtrlBtn label="처음부터" onClick={tl.restart}>
          <RotateCcw size={15} />
        </CtrlBtn>
        <button
          type="button"
          onClick={() => tl.setSpeed(tl.speed === 1 ? 2 : 1)}
          className="mono ml-0.5 h-8 rounded-full px-2.5 text-[13px] font-semibold text-white/75 hover:bg-white/10"
          title="재생 속도"
        >
          {tl.speed}×
        </button>
      </div>
      {shots && shots.length > 0 && (
        <button
          type="button"
          onClick={() => openShots(shots)}
          className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-bold text-ink shadow-sheet transition hover:bg-surface"
        >
          <ImageIcon size={16} className="text-arena" />
          실제 화면
        </button>
      )}
    </div>
  );
}

function CtrlBtn({ label, onClick, children, primary }: { label: string; onClick: () => void; children: React.ReactNode; primary?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-full transition ${primary ? 'bg-arena text-white hover:bg-arena-hover' : 'text-white/80 hover:bg-white/12'}`}
    >
      {children}
    </button>
  );
}

/* ───────────────────────── 기능 포인트 (장면과 함께 켜짐) ───────────────────────── */

export function Points({ items, active, onPick }: { items: { title: string; body: string; from: number }[]; active: number; onPick?: (step: number) => void }) {
  let current = 0;
  items.forEach((it, i) => {
    if (active >= it.from) current = i;
  });
  return (
    <ol className="flex flex-col gap-3">
      {items.map((it, i) => {
        const on = i === current;
        const past = i < current;
        return (
          <li key={it.title}>
            <button
              type="button"
              onClick={() => onPick?.(it.from)}
              className={`w-full rounded-[16px] border-2 px-5 py-[18px] text-left transition-all duration-300 ${
                on ? 'border-arena bg-white shadow-float' : past ? 'border-transparent bg-white/70' : 'border-transparent bg-white/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[17px] font-bold transition ${
                    on ? 'bg-arena text-white' : past ? 'bg-ink text-white' : 'bg-canvas-deep text-muted'
                  }`}
                >
                  {i + 1}
                </span>
                <span className={`text-[23px] font-extrabold leading-snug tracking-[-0.01em] ${on || past ? 'text-ink' : 'text-muted'}`}>{it.title}</span>
              </div>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden pl-12 text-[18.5px] leading-[1.55] text-fg-2"
                  >
                    <span className="block pt-2">{it.body}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* ───────────────────────── 휴대폰 프레임 ───────────────────────── */

export function Phone({ children, className = '', width = 360, height = 740 }: { children: React.ReactNode; className?: string; width?: number; height?: number }) {
  return (
    <div
      className={`relative shrink-0 rounded-[48px] bg-ink p-[11px] shadow-deep ${className}`}
      style={{ width, height }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-white">
        <div className="absolute left-1/2 top-2.5 z-20 h-[26px] w-[104px] -translate-x-1/2 rounded-full bg-ink" />
        <div className="flex h-9 items-center justify-between px-7 pt-1 text-[12px] font-semibold text-ink">
          <span className="mono">14:06</span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-[2px] bg-ink" />
            <span className="h-2.5 w-5 rounded-[3px] border-2 border-ink" />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** 작은 상태 칩 */
export function Chip({ children, tone = 'muted', className = '' }: { children: React.ReactNode; tone?: 'muted' | 'blue' | 'yellow' | 'green' | 'ink' | 'red'; className?: string }) {
  const tones = {
    muted: 'bg-surface-strong text-fg-2',
    blue: 'bg-tint-blue text-arena',
    yellow: 'bg-tint-yellow text-[#7a5b00]',
    green: 'bg-tint-success text-success-text',
    ink: 'bg-ink text-white',
    red: 'bg-tint-danger text-danger-text',
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[14px] font-semibold ${tones[tone]} ${className}`}>{children}</span>;
}
