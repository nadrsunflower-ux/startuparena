'use client';

import { createContext, useContext } from 'react';

export type DeckApi = {
  index: number;
  total: number;
  goto: (i: number) => void;
  gotoId: (id: string) => void;
  next: () => void;
  prev: () => void;
};

export const DeckContext = createContext<DeckApi>({
  index: 0,
  total: 1,
  goto: () => {},
  gotoId: () => {},
  next: () => {},
  prev: () => {},
});

export const useDeck = () => useContext(DeckContext);

/* ───────────── 슬라이드 안 단계 (빌드 · 시연 장면) ─────────────
 * → 를 누르면 지금 슬라이드가 먼저 자기 단계를 하나 넘기고(true),
 * 더 넘길 단계가 없을 때(false)만 다음 슬라이드로 갑니다.
 */
export type StepHandler = { next: () => boolean; prev: () => boolean };

/** 이 슬라이드에 어떻게 들어왔는지: 앞에서(→), 뒤에서(←), 바로 가기 */
export type Entry = 'forward' | 'backward' | 'jump';

export type SlideScope = {
  id: string;
  entry: Entry;
  register: (h: StepHandler) => () => void;
  /** 지금 단계 / 마지막 단계 (발표자 화면 표시용) */
  report: (step: number, total: number) => void;
};

export const SlideScopeContext = createContext<SlideScope | null>(null);
export const useSlideScope = () => useContext(SlideScopeContext);

/** 발표자 화면과 메인 덱을 잇는 채널 이름 */
export const CHANNEL = 'startup-arena-ir-deck';

export type DeckMessage =
  | { type: 'hello' }
  | { type: 'state'; index: number; total: number; step: number; steps: number }
  | { type: 'goto'; index: number }
  | { type: 'next' }
  | { type: 'prev' };
