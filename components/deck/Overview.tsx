'use client';

import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SLIDES, chapterOf } from '@/lib/slides';
import { Wordmark } from '@/components/ui/Logo';

const SHORTCUTS = [
  ['← →  Space', '이전 · 다음 (장 안의 단계부터)'],
  ['PageUp/Down', '클리커'],
  ['G', '전체 보기'],
  ['F', '전체 화면'],
  ['P', '발표자 화면'],
  ['B', '화면 끄기'],
];

export default function Overview({ index, onPick, onClose }: { index: number; onPick: (i: number) => void; onClose: () => void }) {
  return (
    <motion.div
      role="dialog"
      aria-label="전체 슬라이드"
      className="fixed inset-0 z-[70] overflow-y-auto bg-[#0b0a08]/92 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <div className="mx-auto max-w-[1500px] px-8 py-10" onClick={(e) => e.stopPropagation()}>
        <div className="mb-8 flex items-center justify-between text-white">
          <div className="flex items-center gap-4">
            <Wordmark className="text-[22px] text-white" />
            <span className="text-[15px] text-white/50">IR Deck · {SLIDES.length}장</span>
          </div>
          <button type="button" onClick={onClose} aria-label="닫기" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
            <X size={20} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
          {SLIDES.map((s, i) => (
            <motion.button
              key={s.id}
              type="button"
              onClick={() => onPick(i)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.018, duration: 0.35 }}
              className={`group relative flex aspect-video flex-col justify-between overflow-hidden rounded-xl p-4 text-left transition ${
                s.dark ? 'bg-ink text-white' : 'bg-canvas text-ink'
              } ${i === index ? 'ring-4 ring-arena' : 'ring-1 ring-white/10 hover:ring-2 hover:ring-white/60'}`}
            >
              <div className="flex items-center justify-between">
                <span className="mono text-[13px] opacity-60">{String(i + 1).padStart(2, '0')}</span>
                <span className={`text-[11px] font-bold ${s.dark ? 'text-yellow' : 'text-arena'}`}>{chapterOf(s.chapter) ? `${chapterOf(s.chapter)!.no} ${chapterOf(s.chapter)!.name}` : ''}</span>
              </div>
              <div>
                <p className="mb-1 text-[12px] font-semibold opacity-60">{s.label}</p>
                <p className="line-clamp-3 text-[15px] font-bold leading-snug">{s.title}</p>
              </div>
            </motion.button>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-white/55">
          {SHORTCUTS.map(([k, v]) => (
            <span key={k}>
              <kbd className="mono mr-2 rounded border border-white/20 bg-white/5 px-1.5 py-0.5 text-white/80">{k}</kbd>
              {v}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
