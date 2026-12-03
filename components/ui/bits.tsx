'use client';

import { ArrowUpRight } from 'lucide-react';
import { useDeck } from '@/components/deck/DeckContext';

/** 해당 시연 슬라이드로 바로 가는 작은 버튼 */
export function SimLink({ id, n, className = '' }: { id: string; n: number | string; className?: string }) {
  const { gotoId } = useDeck();
  return (
    <button
      type="button"
      onClick={() => gotoId(id)}
      title="시연으로 이동"
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-full bg-tint-blue px-2.5 py-[3px] text-[15px] font-bold text-arena transition hover:bg-tint-blue-24 ${className}`}
    >
      시연 {n}
      <ArrowUpRight size={14} strokeWidth={2.6} />
    </button>
  );
}

/** 상태 표시 (운영 중 계약 · 가격 가설 등) */
export function Tag({ children, tone = 'muted', className = '' }: { children: React.ReactNode; tone?: 'muted' | 'green' | 'yellow' | 'blue' | 'ink' | 'line'; className?: string }) {
  const tones = {
    muted: 'bg-surface-strong text-fg-2',
    green: 'bg-tint-success text-success-text',
    yellow: 'bg-tint-yellow text-[#7a5b00]',
    blue: 'bg-tint-blue text-arena',
    ink: 'bg-ink text-white',
    line: 'border-2 border-dashed border-line-strong/60 text-muted',
  };
  return <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[16px] font-bold ${tones[tone]} ${className}`}>{children}</span>;
}
