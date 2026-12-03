'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Download, FileDown, FileText, Layers, Palette, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import SlideFrame from '@/components/ui/SlideFrame';
import { EASE } from '@/components/ui/motion';
import { DECK, MiniSlide, THEMES } from './MiniSlide';
import { Points, ShotsProvider, SimControls, useTimeline } from './kit';

const DURATIONS = [1100, 4600, 5600, 2900];

const POINTS = [
  { from: 0, title: '확정한 내용이 그대로 재료', body: '10단계에서 확정한 산출물이 발표 덱의 재료가 돼요. 새로 옮겨 적을 필요가 없어요.' },
  { from: 1, title: '워크시트 내용 넣기 한 번', body: '버튼 한 번에 표지·문제·해법·시장·경쟁표·BM까지 10장이 채워져요.' },
  { from: 2, title: '디자인 6종, 내용은 그대로', body: '아레나·신문·스크랩·레트로·숲길·팝. 디자인을 바꿔도 칸 내용은 그대로 옮겨 가요.' },
  { from: 3, title: '편집 가능한 PPTX·PDF', body: '캠프가 끝나도 학생 손에 남아요. PPTX는 그대로 열어 고칠 수 있어요.' },
];
const BEATS = POINTS.map((p) => p.from);

const SHOTS = [{ src: '/screens/deck-editor.webp', caption: 'S12 슬라이드 편집 — 워크시트 내용 넣기 · AI로 빈칸 채우기 · 디자인 바꾸기 · 내보내기' }];

const ARTIFACTS = [
  { code: 'S3', name: '문제 정의서', text: '방을 빼는 4학년 자취생, 계약 만료 3~5일 전', to: [1] },
  { code: 'S4', name: '해결책 카드', text: '학기 세트 대여 · 수거 예약', to: [2] },
  { code: 'S5', name: '차별성 표', text: '당근 무료나눔 · 가전 렌탈과 비교', to: [5] },
  { code: 'S6', name: '페르소나·시장', text: '3월 입주 신입생(결제는 부모)', to: [4] },
  { code: 'S7', name: '고도화 문장', text: '학기 단위 자동 갱신 구독으로…', to: [0, 9] },
  { code: 'S8', name: 'BM 도식', text: '부모 → 두더지 창고 → 신입생', to: [6] },
  { code: 'S9', name: '제품 화면', text: '수거 예약 · 세트 고르기 · 설치 예약', to: [3] },
  { code: 'S10', name: '채널 플레이북', text: '당근 · 학부모 커뮤니티 · 릴스', to: [7] },
  { code: 'S11', name: '팀 프로필', text: '6명 · 역할 · 협력망', to: [0, 8] },
];

export default function DeckSim() {
  const tl = useTimeline(DURATIONS, { beats: BEATS });
  const s = tl.step;

  const [filled, setFilled] = useState(0);
  const [themeIdx, setThemeIdx] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [exportState, setExportState] = useState<'idle' | 'running' | 'done'>('idle');

  // 장면에 맞춰 상태 갱신
  useEffect(() => {
    if (s === 0) {
      setFilled(0);
      setThemeIdx(0);
      setPick(null);
      setExportState('idle');
      return;
    }
    if (s === 1) {
      setFilled(0);
      const t = setInterval(() => setFilled((f) => (f >= 10 ? f : f + 1)), 410);
      return () => clearInterval(t);
    }
    setFilled(10);
    if (s === 2) {
      setPick(0);
      const order = [1, 2, 3, 4, 5, 0];
      let k = 0;
      const t = setInterval(() => {
        setThemeIdx(order[k] ?? 0);
        k += 1;
        if (k >= order.length) clearInterval(t);
      }, 860);
      return () => clearInterval(t);
    }
    if (s === 3) {
      setThemeIdx(0);
      setExportState('running');
      const t = setTimeout(() => setExportState('done'), 1900);
      return () => clearTimeout(t);
    }
    if (s >= 4) setExportState('done');
  }, [s]);

  const theme = THEMES[themeIdx];
  const current = pick ?? Math.max(0, filled - 1);
  const activeArtifact = s === 1 ? ARTIFACTS.findIndex((a) => a.to.includes(filled - 1)) : -1;

  const choose = (i: number) => {
    tl.pause();
    setPick(i);
  };
  const chooseTheme = (i: number) => {
    tl.pause();
    if (filled < 10) setFilled(10);
    setThemeIdx(i);
  };
  const runExport = () => {
    tl.pause();
    if (filled < 10) setFilled(10);
    setExportState('running');
    setTimeout(() => setExportState('done'), 1900);
  };
  const fillNow = () => {
    if (s === 0) tl.next();
  };

  return (
    <ShotsProvider>
      <SlideFrame
        compact
        title="확정하면 슬라이드가 채워지고"
        accent="PPTX로 가져갑니다"
        aside={<SimControls tl={tl} shots={SHOTS} />}
        footnote="실제 제품 흐름을 재현한 시뮬레이션입니다. 슬라이드 내용은 데모 캠프 3팀(두더지 창고)의 시연용 가상 데이터입니다."
      >
        <div className="grid h-full grid-cols-[1fr_390px] gap-8">
          <div className="grid h-full max-h-[812px] grid-cols-[300px_1fr_250px] gap-5 overflow-hidden rounded-[20px] bg-canvas-deep p-5 shadow-float ring-1 ring-black/5">
            {/* 산출물 */}
            <div className="flex min-h-0 flex-col rounded-[14px] bg-white p-4 shadow-sheet">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-[17px] font-extrabold">
                  <Layers size={18} className="text-arena" /> 확정한 산출물
                </span>
                <span className="rounded-full bg-tint-success px-2.5 py-0.5 text-[12px] font-bold text-success-text">확정 10/10</span>
              </div>
              <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden">
                {ARTIFACTS.map((a, i) => {
                  const on = i === activeArtifact;
                  const used = filled >= 10 || a.to.some((x) => x < filled);
                  return (
                    <motion.div
                      key={a.code}
                      className={`rounded-lg border-2 px-3 py-2 transition-colors ${on ? 'border-arena bg-tint-blue' : used ? 'border-transparent bg-surface' : 'border-transparent bg-surface/60'}`}
                      animate={{ x: on ? 6 : 0 }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="mono rounded bg-ink px-1.5 text-[11px] font-bold text-yellow">{a.code}</span>
                        <span className="text-[14px] font-bold">{a.name}</span>
                        {used && <Check size={14} className="ml-auto text-success" strokeWidth={3} />}
                      </div>
                      <p className="mt-0.5 truncate text-[12px] text-muted">{a.text}</p>
                    </motion.div>
                  );
                })}
              </div>
              <p className="mt-2 rounded-lg bg-ink px-3 py-2 text-center text-[12.5px] font-semibold text-white">단계별 확정 기록이 그대로 발표 덱의 재료가 돼요</p>
            </div>

            {/* 미리보기 + 필름 */}
            <div className="flex min-h-0 flex-col gap-4">
              <div className="relative overflow-hidden rounded-[12px] shadow-float ring-1 ring-black/10" style={{ width: 672, height: 378 }}>
                <AnimatePresence initial={false}>
                  <motion.div key={`${current}-${theme.id}-${filled > current}`} className="absolute inset-0" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                    <MiniSlide kind={DECK[current].id} theme={theme} filled={filled > current} scale={0.7} />
                  </motion.div>
                </AnimatePresence>
                <span className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-[12px] font-bold text-white backdrop-blur">
                  {current + 1} / 10 · {DECK[current].label} · 재료 {DECK[current].from}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2.5">
                {DECK.map((d, i) => {
                  const ok = i < filled;
                  const sel = i === current;
                  return (
                    <button key={d.id} type="button" onClick={() => choose(i)} className="text-left">
                      <motion.div
                        className={`overflow-hidden rounded-md ring-2 transition ${sel ? 'ring-arena' : 'ring-transparent'}`}
                        animate={{ scale: ok && i === filled - 1 && s === 1 ? [1, 1.08, 1] : 1 }}
                        transition={{ duration: 0.4 }}
                      >
                        <MiniSlide kind={d.id} theme={theme} filled={ok} scale={0.132} />
                      </motion.div>
                      <span className={`mt-1 block truncate text-[11.5px] font-semibold ${sel ? 'text-arena' : 'text-fg-2'}`}>
                        {i + 1}. {d.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 도구 */}
            <div className="flex min-h-0 flex-col gap-3">
              <div className="rounded-[14px] bg-white p-4 shadow-sheet">
                <motion.button
                  type="button"
                  onClick={fillNow}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-bold text-white ${s === 1 ? 'bg-arena-press' : 'bg-arena'}`}
                  animate={{ scale: s === 1 && filled < 2 ? [1, 0.94, 1] : 1 }}
                >
                  <FileText size={17} /> 워크시트 내용 넣기
                </motion.button>
                <div className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-[14px] font-semibold text-fg-2">
                  <Sparkles size={15} className="text-arena" /> AI로 빈칸 채우기
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-strong">
                  <motion.div className="h-full bg-arena" animate={{ width: `${filled * 10}%` }} transition={{ duration: 0.35 }} />
                </div>
                <p className="mt-1.5 text-[12px] font-semibold text-muted">슬라이드 {filled}/10 채움</p>
              </div>

              <div className="rounded-[14px] bg-white p-4 shadow-sheet">
                <p className="mb-2.5 flex items-center gap-2 text-[15px] font-extrabold">
                  <Palette size={16} className="text-arena" /> 디자인 바꾸기
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {THEMES.map((th, i) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => chooseTheme(i)}
                      className={`rounded-lg border-2 px-2 py-2 text-left transition ${i === themeIdx ? 'border-arena bg-tint-blue' : 'border-line hover:border-line-strong/50'}`}
                    >
                      <span className="flex gap-1">
                        {th.swatch.map((c) => (
                          <span key={c} className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: c }} />
                        ))}
                      </span>
                      <span className={`mt-1 flex items-center gap-1 text-[13px] font-bold ${i === themeIdx ? 'text-arena' : 'text-fg-2'}`}>
                        {i === themeIdx && <Check size={12} strokeWidth={3} />}
                        {th.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex min-h-0 flex-1 flex-col rounded-[14px] bg-white p-4 shadow-sheet">
                <p className="mb-2.5 flex items-center gap-2 text-[15px] font-extrabold">
                  <Download size={16} className="text-arena" /> 내보내기
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={runExport} className={`rounded-lg py-2.5 text-[14px] font-bold ${exportState === 'running' ? 'bg-arena-press text-white' : 'bg-ink text-white'}`}>
                    PPTX
                  </button>
                  <button type="button" onClick={runExport} className="rounded-lg border border-line py-2.5 text-[14px] font-bold text-fg-2">
                    PDF
                  </button>
                </div>
                <div className="mt-3">
                  <AnimatePresence mode="wait">
                    {exportState === 'running' && (
                      <motion.div key="run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <div className="h-2 overflow-hidden rounded-full bg-surface-strong">
                          <motion.div className="h-full bg-arena" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.8, ease: 'easeInOut' }} />
                        </div>
                        <p className="mt-1.5 text-[12px] text-muted">10장을 PPTX로 만드는 중…</p>
                      </motion.div>
                    )}
                    {exportState === 'done' && (
                      <motion.div key="done" className="space-y-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ease: EASE }}>
                        {[
                          ['3팀_두더지창고.pptx', '편집 가능 · 10장'],
                          ['3팀_두더지창고.pdf', '인쇄·제출용'],
                        ].map(([n, d], i) => (
                          <motion.div key={n} className="flex items-center gap-2 rounded-lg bg-tint-success px-2.5 py-2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }}>
                            <FileDown size={18} className="shrink-0 text-success-text" />
                            <span className="min-w-0">
                              <span className="block truncate text-[12.5px] font-bold">{n}</span>
                              <span className="block text-[11px] text-success-text">{d}</span>
                            </span>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          <Points items={POINTS} active={s} onPick={tl.jumpBeat} />
        </div>
      </SlideFrame>
    </ShotsProvider>
  );
}
