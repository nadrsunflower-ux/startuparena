'use client';

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SLIDES, slideIndex } from '@/lib/slides';
import { SLIDE_COMPONENTS } from '@/components/slides';
import { CHANNEL, DeckContext, SlideScopeContext, type DeckApi, type DeckMessage, type Entry, type SlideScope, type StepHandler } from './DeckContext';
import Controls from './Controls';
import EdgeNav from './EdgeNav';
import Overview from './Overview';

export const STAGE_W = 1920;
export const STAGE_H = 1080;

const variants = {
  enter: (d: number) => ({ opacity: 0, x: d * 140, scale: 0.985 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (d: number) => ({ opacity: 0, x: d * -140, scale: 0.985 }),
};

const isTypingTarget = (el: EventTarget | null) => {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (el as HTMLInputElement).type;
    return !['checkbox', 'radio', 'button', 'submit', 'reset'].includes(type);
  }
  return false;
};

export default function Deck() {
  const total = SLIDES.length;
  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [scale, setScale] = useState(1);
  const [overview, setOverview] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [idle, setIdle] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const indexRef = useRef(0);
  const chanRef = useRef<BroadcastChannel | null>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  /* 슬라이드 안 단계(빌드 · 시연 장면) */
  const entryRef = useRef<Entry>('jump');
  const handlers = useRef(new Map<string, StepHandler>());
  const [progress, setProgress] = useState<{ id: string; step: number; total: number } | null>(null);

  const go = useCallback(
    (i: number, entry: Entry) => {
      const n = Math.max(0, Math.min(total - 1, i));
      if (n === indexRef.current) return;
      setDir(n > indexRef.current ? 1 : -1);
      entryRef.current = entry;
      indexRef.current = n;
      setIndex(n);
    },
    [total],
  );
  const goto = useCallback((i: number) => go(i, 'jump'), [go]);
  /** → : 슬라이드 안 단계가 남아 있으면 그것부터, 없으면 다음 슬라이드 */
  const next = useCallback(() => {
    const h = handlers.current.get(SLIDES[indexRef.current].id);
    if (h?.next()) return;
    go(indexRef.current + 1, 'forward');
  }, [go]);
  const prev = useCallback(() => {
    const h = handlers.current.get(SLIDES[indexRef.current].id);
    if (h?.prev()) return;
    go(indexRef.current - 1, 'backward');
  }, [go]);
  const gotoId = useCallback((id: string) => goto(slideIndex(id)), [goto]);

  const makeScope = useCallback(
    (id: string, entry: Entry): SlideScope => ({
      id,
      entry,
      register: (h) => {
        handlers.current.set(id, h);
        return () => {
          if (handlers.current.get(id) === h) handlers.current.delete(id);
        };
      },
      report: (step, t) => setProgress((p) => (p && p.id === id && p.step === step && p.total === t ? p : { id, step, total: t })),
    }),
    [],
  );

  /* 첫 진입: #번호 로 시작 슬라이드 복원 */
  useEffect(() => {
    const n = parseInt(window.location.hash.replace('#', ''), 10);
    if (!Number.isNaN(n)) {
      const i = Math.max(0, Math.min(total - 1, n - 1));
      indexRef.current = i;
      setIndex(i);
    }
    setMounted(true);
    const onHash = () => {
      const h = parseInt(window.location.hash.replace('#', ''), 10);
      if (!Number.isNaN(h)) goto(h - 1);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [goto, total]);

  /* 화면 크기에 맞춰 1920×1080 무대를 확대·축소 */
  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  /* 슬라이드가 바뀌면 주소 갱신, 포커스 정리 */
  useEffect(() => {
    if (!mounted) return;
    window.history.replaceState(null, '', `#${index + 1}`);
    const el = document.activeElement;
    if (el instanceof HTMLElement && el !== document.body) el.blur();
  }, [index, mounted]);

  /* 발표자 화면에 지금 슬라이드 · 단계 알림 */
  const cur = progress && progress.id === SLIDES[index].id ? progress : null;
  const curStep = cur?.step ?? 0;
  const curSteps = cur?.total ?? 0;
  const stateRef = useRef({ index, total, step: curStep, steps: curSteps });
  stateRef.current = { index, total, step: curStep, steps: curSteps };
  useEffect(() => {
    if (!mounted) return;
    chanRef.current?.postMessage({ type: 'state', index, total, step: curStep, steps: curSteps } satisfies DeckMessage);
  }, [index, mounted, total, curStep, curSteps]);

  /* 발표자 화면 동기화 */
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(CHANNEL);
    chanRef.current = ch;
    ch.onmessage = (e: MessageEvent<DeckMessage>) => {
      const m = e.data;
      if (m.type === 'hello') ch.postMessage({ type: 'state', ...stateRef.current } satisfies DeckMessage);
      if (m.type === 'goto') goto(m.index);
      if (m.type === 'next') next();
      if (m.type === 'prev') prev();
    };
    return () => {
      ch.close();
      chanRef.current = null;
    };
  }, [goto, next, prev, total]);

  const toggleFullscreen = useCallback(() => {
    const doc = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
    const root = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      if (doc.exitFullscreen) doc.exitFullscreen().catch(() => {});
      else doc.webkitExitFullscreen?.();
    } else if (root.requestFullscreen) {
      root.requestFullscreen().catch(() => {});
    } else {
      root.webkitRequestFullscreen?.();
    }
  }, []);

  useEffect(() => {
    const onFs = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element };
      setFullscreen(!!(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('webkitfullscreenchange', onFs);
    };
  }, []);

  const openPresenter = useCallback(() => {
    window.open('/presenter', 'arena-presenter', 'width=1280,height=800');
  }, []);

  /* 키보드 · 클리커 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // 슬라이드 안의 라이트박스가 열려 있으면 그쪽이 키를 씁니다
      if (document.body.dataset.modal === 'open') return;
      // 클리커(PageUp/PageDown)는 어디에 포커스가 있어도 넘깁니다
      if (e.key === 'PageDown') {
        e.preventDefault();
        next();
        return;
      }
      if (e.key === 'PageUp') {
        e.preventDefault();
        prev();
        return;
      }
      if (isTypingTarget(e.target)) {
        if (e.key === 'Escape') (e.target as HTMLElement).blur();
        return;
      }
      const k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown' || (k === ' ' && !e.shiftKey)) {
        e.preventDefault();
        next();
      } else if (k === 'ArrowLeft' || k === 'ArrowUp' || (k === ' ' && e.shiftKey)) {
        e.preventDefault();
        prev();
      } else if (k === 'Home') {
        e.preventDefault();
        goto(0);
      } else if (k === 'End') {
        e.preventDefault();
        goto(total - 1);
      } else if (k === 'f' || k === 'F') {
        toggleFullscreen();
      } else if (k === 'g' || k === 'G' || k === 'o' || k === 'O') {
        setOverview((v) => !v);
      } else if (k === 'b' || k === 'B' || k === '.') {
        setBlackout((v) => !v);
      } else if (k === 'p' || k === 'P') {
        openPresenter();
      } else if (k === 'Escape') {
        setOverview(false);
        setBlackout(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [goto, next, prev, total, toggleFullscreen, openPresenter]);

  /* 마우스가 멈추면 컨트롤 숨김 */
  const wake = useCallback(() => {
    setIdle(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIdle(true), 2600);
  }, []);
  useEffect(() => {
    wake();
    return () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [wake]);

  const api: DeckApi = useMemo(() => ({ index, total, goto, gotoId, next, prev }), [index, total, goto, gotoId, next, prev]);

  if (!mounted) return <div className="fixed inset-0 bg-[#0b0a08]" />;

  const meta = SLIDES[index];
  const Slide = SLIDE_COMPONENTS[meta.id];

  return (
    <DeckContext.Provider value={api}>
      <MotionConfig reducedMotion="user">
        <div
          className={`fixed inset-0 overflow-hidden bg-[#0b0a08] select-none ${idle && !overview ? 'cursor-none' : ''}`}
          onMouseMove={wake}
          onPointerDown={(e) => {
            if (e.pointerType === 'touch') touchStart.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const s = touchStart.current;
            touchStart.current = null;
            if (!s || e.pointerType !== 'touch') return;
            const dx = e.clientX - s.x;
            const dy = e.clientY - s.y;
            if (Math.abs(dx) > 70 && Math.abs(dy) < 60) (dx < 0 ? next : prev)();
          }}
        >
          <div
            className="absolute left-1/2 top-1/2"
            style={{
              width: STAGE_W,
              height: STAGE_H,
              transform: `translate(-50%, -50%) scale(${scale})`,
              transformOrigin: 'center center',
            }}
          >
            <div className="relative h-full w-full overflow-hidden bg-canvas">
              <AnimatePresence initial={false} custom={dir}>
                <motion.section
                  key={meta.id}
                  custom={dir}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                  aria-label={`${index + 1}. ${meta.label}`}
                >
                  <SlideHost id={meta.id} entry={entryRef.current} makeScope={makeScope}>
                    {Slide ? <Slide /> : null}
                  </SlideHost>
                </motion.section>
              </AnimatePresence>
            </div>
          </div>

          {/* 상단 진행 막대 */}
          <div className="pointer-events-none fixed inset-x-0 top-0 h-[3px] bg-white/5">
            <motion.div
              className="h-full bg-arena"
              initial={false}
              animate={{ width: `${((index + 1) / total) * 100}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {/* 좌우 넘김 블록: 장 안에 남은 내용이 있으면 '다음 내용', 없으면 '다음 장' */}
          <EdgeNav
            visible={!idle && !overview}
            canPrev={index > 0 || curStep > 0}
            canNext={index < total - 1 || curStep < curSteps}
            prevLabel={curStep > 0 ? '이전 내용' : '이전 장'}
            nextLabel={curStep < curSteps ? '다음 내용' : '다음 장'}
            onPrev={prev}
            onNext={next}
          />

          <Controls
            visible={!idle || overview}
            index={index}
            total={total}
            step={curStep}
            steps={curSteps}
            onGoto={goto}
            onPrev={prev}
            onNext={next}
            onOverview={() => setOverview((v) => !v)}
            onPresenter={openPresenter}
            onFullscreen={toggleFullscreen}
            fullscreen={fullscreen}
          />

          <AnimatePresence>
            {overview && (
              <Overview
                index={index}
                onPick={(i) => {
                  goto(i);
                  setOverview(false);
                }}
                onClose={() => setOverview(false)}
              />
            )}
          </AnimatePresence>

          {/* 세로로 긴 작은 화면 안내 */}
          <div className="pointer-events-none fixed inset-x-0 top-3 z-[55] hidden justify-center portrait:max-[820px]:flex">
            <span className="rounded-full bg-white/90 px-4 py-2 text-[13px] font-bold text-ink shadow-float">휴대폰은 가로로 돌리면 크게 보여요 · 좌우로 밀어 넘겨요</span>
          </div>

          <AnimatePresence>
            {blackout && (
              <motion.button
                type="button"
                aria-label="화면 다시 켜기"
                className="fixed inset-0 z-[80] bg-black"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setBlackout(false)}
              />
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </DeckContext.Provider>
  );
}

/** 슬라이드 하나가 화면에 있는 동안 쓰는 단계 연결 고리 (들어올 때 한 번만 만듭니다) */
function SlideHost({ id, entry, makeScope, children }: { id: string; entry: Entry; makeScope: (id: string, entry: Entry) => SlideScope; children: React.ReactNode }) {
  const [scope] = useState(() => makeScope(id, entry));
  return <SlideScopeContext.Provider value={scope}>{children}</SlideScopeContext.Provider>;
}
