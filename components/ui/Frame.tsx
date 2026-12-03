'use client';

import { useDeck } from '@/components/deck/DeckContext';
import { CHAPTERS, type ChapterId } from '@/lib/slides';
import { LogoMark } from './Logo';
import { Reveal } from './motion';

/** 제목 속 핵심 단어 형광펜 (어두운 슬라이드에서는 노란 글자) */
export function Hl({ children }: { children: React.ReactNode }) {
  return <span className="hl">{children}</span>;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** 맨 위 장(章) 표시줄: 지금 어느 이야기를 하는지 */
function ChapterBar({ chapter, dark, compact }: { chapter?: ChapterId | null; dark?: boolean; compact?: boolean }) {
  const { index, total } = useDeck();
  const ci = CHAPTERS.findIndex((c) => c.id === chapter);
  return (
    <div className={`flex shrink-0 items-center justify-between px-[120px] ${compact ? 'h-[84px]' : 'h-[100px]'}`}>
      <div className="flex items-center gap-10">
        <LogoMark size={30} />
        <ol className="flex items-center gap-8">
          {CHAPTERS.map((c, i) => {
            const cur = i === ci;
            const tone = cur
              ? dark
                ? 'font-bold text-white'
                : 'font-bold text-ink'
              : i < ci
                ? dark
                  ? 'text-white/55'
                  : 'text-fg-2/75'
                : dark
                  ? 'text-white/28'
                  : 'text-faint/75';
            return (
              <li key={c.id} className={`relative flex items-baseline gap-2 text-[18px] ${tone}`}>
                <span className="mono text-[13px]">{c.no}</span>
                {c.name}
                {cur && <span className={`absolute -bottom-[10px] left-0 right-0 h-[3px] rounded-full ${dark ? 'bg-yellow' : 'bg-arena'}`} />}
              </li>
            );
          })}
        </ol>
      </div>
      <span className={`mono text-[17px] ${dark ? 'text-white/70' : 'text-fg-2'}`}>
        {pad(index + 1)}
        <span className="opacity-45"> / {pad(total)}</span>
      </span>
    </div>
  );
}

type FrameProps = {
  chapter?: ChapterId | null;
  title?: React.ReactNode;
  /** 제목 아래 한 줄 설명 */
  sub?: React.ReactNode;
  /** 제목 크기: lg(기본) · md(시연처럼 본문이 큰 장) */
  size?: 'lg' | 'md';
  dark?: boolean;
  /** 제목 오른쪽 (예: 시연 컨트롤) */
  aside?: React.ReactNode;
  /** 맨 아래 출처·각주 */
  source?: React.ReactNode;
  bodyClassName?: string;
  children: React.ReactNode;
};

export default function Frame({ chapter, title, sub, size = 'lg', dark, aside, source, bodyClassName, children }: FrameProps) {
  const md = size === 'md';
  return (
    <div className={`absolute inset-0 flex flex-col ${dark ? 'on-dark bg-ink text-white' : 'bg-canvas text-fg'}`}>
      <ChapterBar chapter={chapter} dark={dark} compact={md} />
      {title && (
        <header className={`flex shrink-0 items-end justify-between gap-12 px-[120px] ${md ? 'pt-4' : 'pt-10'}`}>
          <div className="min-w-0">
            {title && (
              <Reveal delay={0.05} y={18}>
                <h2 className={`font-extrabold tracking-[-0.032em] ${md ? 'text-[50px] leading-[1.2]' : 'text-[70px] leading-[1.17]'}`}>{title}</h2>
              </Reveal>
            )}
            {sub && (
              <Reveal delay={0.12} y={12}>
                <p className={`mt-5 text-[28px] font-medium leading-snug ${dark ? 'text-white/70' : 'text-fg-2'}`}>{sub}</p>
              </Reveal>
            )}
          </div>
          {aside && <div className="shrink-0 pb-1.5">{aside}</div>}
        </header>
      )}
      <main className={`relative min-h-0 flex-1 px-[120px] ${bodyClassName ?? (md ? 'pb-3 pt-6' : source ? 'pb-6 pt-12' : 'pb-16 pt-12')}`}>{children}</main>
      {source && <footer className={`shrink-0 px-[120px] pb-8 text-[16px] leading-snug ${dark ? 'text-white/45' : 'text-muted'}`}>{source}</footer>}
    </div>
  );
}
