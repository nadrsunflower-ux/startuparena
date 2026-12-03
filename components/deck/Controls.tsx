'use client';

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LayoutGrid, Maximize, Minimize, MonitorPlay } from 'lucide-react';
import { useState } from 'react';
import { SLIDES, chapterOf } from '@/lib/slides';
import { LogoMark } from '@/components/ui/Logo';

type Props = {
  visible: boolean;
  index: number;
  total: number;
  /** 슬라이드 안 단계 */
  step: number;
  steps: number;
  fullscreen: boolean;
  onGoto: (i: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onOverview: () => void;
  onPresenter: () => void;
  onFullscreen: () => void;
};

export default function Controls(p: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState(false);
  const show = p.visible || pinned;
  const meta = SLIDES[p.index];
  const ch = chapterOf(meta.chapter);

  return (
    <motion.nav
      aria-label="슬라이드 이동"
      className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2"
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 16 }}
      transition={{ duration: 0.25 }}
      style={{ pointerEvents: show ? 'auto' : 'none' }}
      onMouseEnter={() => setPinned(true)}
      onMouseLeave={() => {
        setPinned(false);
        setHover(null);
      }}
    >
      <div className="flex items-center gap-3 rounded-full border border-white/10 bg-[#17150f]/80 py-2 pl-3 pr-2 text-white shadow-deep backdrop-blur-md">
        <div className="flex items-center gap-2 pr-1">
          <LogoMark size={22} />
          <span className="hidden whitespace-nowrap text-[12px] font-semibold text-white/65 sm:inline">
            {ch ? `${ch.no} ${ch.name}` : meta.label}
          </span>
        </div>

        <div className="relative flex items-center gap-[3px]">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`${i + 1}. ${s.label}`}
              onClick={() => p.onGoto(i)}
              onMouseEnter={() => setHover(i)}
              className="group flex h-6 items-center"
            >
              <span
                className={`block h-[6px] rounded-full transition-all duration-300 ${
                  i === p.index ? 'w-6 bg-arena' : i < p.index ? 'w-3 bg-white/55' : 'w-3 bg-white/18 group-hover:bg-white/40'
                }`}
              />
            </button>
          ))}
          {hover !== null && (
            <div
              className="pointer-events-none absolute bottom-9 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-3 py-1.5 text-[12px] font-semibold text-ink shadow-float"
              style={{ left: `${((hover + 0.5) / SLIDES.length) * 100}%` }}
            >
              <span className="mono mr-1.5 text-muted">{String(hover + 1).padStart(2, '0')}</span>
              {SLIDES[hover].label}
            </div>
          )}
        </div>

        <span className="mono min-w-[64px] text-center text-[13px] text-white/75">
          {String(p.index + 1).padStart(2, '0')} / {String(p.total).padStart(2, '0')}
        </span>
        {p.steps > 0 && (
          <span className="flex items-center gap-1" title="이 슬라이드 안의 단계 (→ 로 넘김)">
            {Array.from({ length: p.steps + 1 }, (_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i <= p.step ? 'bg-yellow' : 'bg-white/25'}`} />
            ))}
          </span>
        )}

        <div className="flex items-center gap-1">
          <IconBtn label="이전 (←)" onClick={p.onPrev} disabled={p.index === 0}>
            <ChevronLeft size={18} />
          </IconBtn>
          <IconBtn label="다음 (→)" onClick={p.onNext} disabled={p.index === p.total - 1 && p.step >= p.steps}>
            <ChevronRight size={18} />
          </IconBtn>
          <span className="mx-1 h-5 w-px bg-white/15" />
          <IconBtn label="전체 보기 (G)" onClick={p.onOverview}>
            <LayoutGrid size={16} />
          </IconBtn>
          <IconBtn label="발표자 화면 (P)" onClick={p.onPresenter}>
            <MonitorPlay size={16} />
          </IconBtn>
          <IconBtn label="전체 화면 (F)" onClick={p.onFullscreen}>
            {p.fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
          </IconBtn>
        </div>
      </div>
    </motion.nav>
  );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid h-8 w-8 place-items-center rounded-full text-white/80 transition hover:bg-white/12 hover:text-white disabled:opacity-30"
    >
      {children}
    </button>
  );
}
