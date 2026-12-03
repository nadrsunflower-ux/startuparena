'use client';

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

type Props = {
  /** 마우스를 움직이는 동안만 보임 (발표 중 청중 화면에는 안 보이게) */
  visible: boolean;
  canPrev: boolean;
  canNext: boolean;
  prevLabel: string;
  nextLabel: string;
  onPrev: () => void;
  onNext: () => void;
};

/** 화면 좌우 가장자리의 넘김 블록. 누르면 ← / → 와 똑같이 장 안에 남은 내용부터 넘깁니다. */
export default function EdgeNav(p: Props) {
  return (
    <>
      <EdgeBlock side="left" visible={p.visible} enabled={p.canPrev} label={p.prevLabel} onClick={p.onPrev} />
      <EdgeBlock side="right" visible={p.visible} enabled={p.canNext} label={p.nextLabel} onClick={p.onNext} />
    </>
  );
}

function EdgeBlock({ side, visible, enabled, label, onClick }: { side: 'left' | 'right'; visible: boolean; enabled: boolean; label: string; onClick: () => void }) {
  const [hover, setHover] = useState(false);
  const show = (visible || hover) && enabled;
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={`${label} (${side === 'left' ? '←' : '→'})`}
      tabIndex={-1}
      onClick={(e) => {
        e.currentTarget.blur();
        onClick();
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`group fixed top-1/2 z-[58] flex h-[min(46vh,400px)] w-[clamp(44px,4.2vw,72px)] -translate-y-1/2 flex-col items-center justify-center gap-2.5 rounded-[18px] border border-white/10 bg-[#17150f]/45 text-white shadow-deep backdrop-blur-md transition-colors hover:bg-[#17150f]/80 ${side === 'left' ? 'left-3' : 'right-3'}`}
      initial={false}
      animate={{ opacity: show ? 1 : 0, x: show ? 0 : side === 'left' ? -14 : 14 }}
      transition={{ duration: 0.25 }}
      style={{ pointerEvents: show ? 'auto' : 'none' }}
    >
      <Icon size={30} strokeWidth={2.4} className={`transition-transform duration-200 ${side === 'left' ? 'group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'}`} />
      <span className="whitespace-nowrap text-[12px] font-bold text-white/80">{label}</span>
    </motion.button>
  );
}
