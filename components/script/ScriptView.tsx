'use client';

import { Info, KeyRound, Lock, Minus, MonitorUp, Plus, Radio } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHANNEL, type DeckMessage } from '@/components/deck/DeckContext';
import { LogoMark } from '@/components/ui/Logo';
import { SCRIPT_CIPHER } from '@/lib/script.enc';
import { SLIDES } from '@/lib/slides';

/* ───────── 잠금 풀기: 암호 → PBKDF2 → AES-GCM 복호화 (모두 이 브라우저 안에서) ───────── */

const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function unlock(password: string): Promise<string> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: fromB64(SCRIPT_CIPHER.salt), iterations: SCRIPT_CIPHER.iter, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(SCRIPT_CIPHER.iv) }, key, fromB64(SCRIPT_CIPHER.data));
  return new TextDecoder().decode(plain);
}

/* ───────── 대본 표기 읽기 ─────────
 * # 제목 · > 안내(첫 장 앞) · ## NN 장 이름 | m:ss · [→] 누르는 자리 · > 참고 · **강조** */

type Line = { kind: 'say' | 'cue' | 'note'; text: string };
type Section = { no: number; label: string; secs: number; start: number; lines: Line[] };
type Script = { title: string; meta: string[]; sections: Section[]; total: number };

const toSecs = (t: string) => {
  const [m, s] = t.split(':').map(Number);
  return (m || 0) * 60 + (s || 0);
};
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function parse(md: string): Script {
  const out: Script = { title: '', meta: [], sections: [], total: 0 };
  let cur: Section | null = null;
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      const m = line.slice(3).match(/^(\d+)\s+(.+?)\s*\|\s*(\d+:\d{2})$/);
      const secs = m ? toSecs(m[3]) : 0;
      cur = { no: m ? Number(m[1]) : out.sections.length + 1, label: m ? m[2] : line.slice(3), secs, start: out.total, lines: [] };
      out.total += secs;
      out.sections.push(cur);
    } else if (line.startsWith('# ')) {
      out.title = line.slice(2);
    } else if (line.startsWith('> ')) {
      if (cur) cur.lines.push({ kind: 'note', text: line.slice(2) });
      else out.meta.push(line.slice(2));
    } else if (cur) {
      cur.lines.push(line.startsWith('[→]') ? { kind: 'cue', text: line.slice(3).trim() } : { kind: 'say', text: line });
    }
  }
  return out;
}

/** **굵게** 를 강조로, [→] 를 키 모양으로 */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|\[→\])/g).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={i} className="font-extrabold text-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part === '[→]') return <Key key={i} small />;
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function Key({ small = false }: { small?: boolean }) {
  return (
    <span
      aria-label="여기서 → 누르기"
      className={`mono inline-grid shrink-0 place-items-center rounded-md border-b-[3px] border-[#b38f00] bg-yellow font-bold text-ink ${small ? 'h-[1.3em] min-w-[1.6em] px-1 text-[0.7em]' : 'mt-[0.2em] h-[1.5em] min-w-[2em] px-1.5 text-[0.8em]'}`}
    >
      →
    </span>
  );
}

/* ───────── 화면 ───────── */

const SIZES = [17, 20, 23];

export default function ScriptView() {
  const [script, setScript] = useState<Script | null>(null);
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'busy' | 'wrong' | 'nocrypto'>('idle');
  const [size, setSize] = useState(1);
  const [follow, setFollow] = useState(true);
  const [live, setLive] = useState<number | null>(null);
  const [connected, setConnected] = useState(false);
  const chan = useRef<BroadcastChannel | null>(null);

  // http(로컬호스트 제외)에서는 브라우저가 암호 기능을 막습니다
  useEffect(() => {
    if (!window.isSecureContext || !window.crypto?.subtle) setStatus('nocrypto');
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || status === 'busy' || status === 'nocrypto') return;
    setStatus('busy');
    try {
      setScript(parse(await unlock(password)));
      setPassword('');
      setStatus('idle');
    } catch {
      setStatus('wrong');
    }
  };

  const lock = () => {
    setScript(null);
    setLive(null);
    setConnected(false);
    setStatus('idle');
  };

  /* 덱 창과 연결: 지금 장을 받아 그 대본으로 따라가고, 원하면 덱을 그 장으로 보냄 */
  useEffect(() => {
    if (!script || typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(CHANNEL);
    chan.current = ch;
    ch.onmessage = (e: MessageEvent<DeckMessage>) => {
      if (e.data.type === 'state') {
        setLive(e.data.index + 1);
        setConnected(true);
      }
    };
    ch.postMessage({ type: 'hello' } satisfies DeckMessage);
    return () => {
      ch.close();
      chan.current = null;
    };
  }, [script]);

  useEffect(() => {
    if (!follow || live === null) return;
    document.getElementById(`s${live}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [live, follow]);

  const showOnDeck = useCallback((no: number) => {
    chan.current?.postMessage({ type: 'goto', index: no - 1 } satisfies DeckMessage);
  }, []);

  const toc = useMemo(() => script?.sections ?? [], [script]);

  if (!script) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-6 text-white">
        <form onSubmit={submit} className="w-full max-w-[420px] rounded-[24px] bg-white p-9 text-ink shadow-deep">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-yellow">
            <Lock size={26} />
          </span>
          <h1 className="mt-6 text-[26px] font-extrabold tracking-[-0.02em]">발표 대본</h1>
          <p className="mt-1.5 text-[15px] leading-snug text-fg-2">암호를 넣으면 이 브라우저 안에서만 풀립니다. 대본은 잠긴 상태로 저장되어 있습니다.</p>
          <label className="mt-7 block text-[13px] font-bold text-muted" htmlFor="script-password">
            암호
          </label>
          <input
            id="script-password"
            type="password"
            autoFocus
            autoComplete="off"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (status === 'wrong') setStatus('idle');
            }}
            disabled={status === 'nocrypto'}
            className={`mt-2 w-full rounded-xl border-2 bg-canvas px-4 py-3 text-[17px] outline-none transition focus:border-arena ${status === 'wrong' ? 'border-danger-text' : 'border-transparent'}`}
          />
          <p className="mt-2 min-h-[20px] text-[14px] font-semibold text-danger-text" role="alert">
            {status === 'wrong' && '암호가 맞지 않습니다.'}
            {status === 'nocrypto' && '이 주소(http)에서는 잠금을 풀 수 없습니다. localhost 또는 https 주소로 열어 주세요.'}
          </p>
          <button
            type="submit"
            disabled={!password || status === 'busy' || status === 'nocrypto'}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-arena py-3.5 text-[17px] font-bold text-white transition hover:brightness-110 disabled:opacity-40"
          >
            <KeyRound size={18} />
            {status === 'busy' ? '푸는 중…' : '열기'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-fg">
      <header className="sticky top-0 z-10 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[980px] flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex items-center gap-3">
            <LogoMark size={26} />
            <span className="text-[17px] font-extrabold">발표 대본</span>
            <span className="mono rounded-md bg-white px-2 py-0.5 text-[13px] text-fg-2 shadow-sheet">
              약 {clock(script.total)} · {script.sections.length}장
            </span>
          </div>
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${connected ? 'bg-success/15 text-[#0b7a47]' : 'bg-white text-muted'}`}>
              <Radio size={14} />
              {connected && live !== null ? `덱과 연결됨 · 지금 ${String(live).padStart(2, '0')}장` : '덱 창을 열면 따라갑니다'}
            </span>
            <button
              type="button"
              onClick={() => setFollow((f) => !f)}
              className={`rounded-full px-3 py-1.5 transition ${follow ? 'bg-ink text-white' : 'bg-white text-fg-2'}`}
              title="덱이 넘어가면 그 장 대본으로 자동 이동"
            >
              따라가기 {follow ? '켬' : '끔'}
            </button>
            <span className="flex items-center rounded-full bg-white">
              <button type="button" aria-label="글자 작게" onClick={() => setSize((s) => Math.max(0, s - 1))} disabled={size === 0} className="grid h-8 w-8 place-items-center rounded-full disabled:opacity-30">
                <Minus size={15} />
              </button>
              <span className="w-6 text-center text-[12px] text-muted">가</span>
              <button type="button" aria-label="글자 크게" onClick={() => setSize((s) => Math.min(SIZES.length - 1, s + 1))} disabled={size === SIZES.length - 1} className="grid h-8 w-8 place-items-center rounded-full disabled:opacity-30">
                <Plus size={15} />
              </button>
            </span>
            <button type="button" onClick={lock} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-fg-2 transition hover:text-ink">
              <Lock size={14} /> 잠그기
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[980px] px-6 pb-28 pt-8" style={{ fontSize: SIZES[size] }}>
        <h1 className="text-[1.7em] font-extrabold leading-tight tracking-[-0.03em]">{script.title}</h1>
        {script.meta.length > 0 && (
          <ul className="mt-5 space-y-1.5 rounded-2xl bg-white px-5 py-4 text-[0.8em] leading-relaxed text-fg-2 shadow-sheet">
            {script.meta.map((m) => (
              <li key={m} className="flex gap-2.5">
                <Info size={16} className="mt-[0.3em] shrink-0 text-arena" />
                <span>
                  <Inline text={m} />
                </span>
              </li>
            ))}
          </ul>
        )}

        {/* 차례 */}
        <nav aria-label="차례" className="mt-6 grid grid-cols-2 gap-1.5 text-[0.72em] sm:grid-cols-3 lg:grid-cols-4">
          {toc.map((s) => (
            <a
              key={s.no}
              href={`#s${s.no}`}
              className={`flex items-baseline gap-2 rounded-lg px-3 py-2 transition hover:bg-white ${live === s.no ? 'bg-white font-bold text-arena shadow-sheet' : 'text-fg-2'}`}
            >
              <span className="mono text-[0.9em] text-muted">{String(s.no).padStart(2, '0')}</span>
              <span className="flex-1 truncate">{s.label}</span>
              <span className="mono text-[0.85em] text-muted">{clock(s.start)}</span>
            </a>
          ))}
        </nav>

        <div className="mt-8 space-y-5">
          {script.sections.map((s, i) => {
            const on = live === s.no;
            const slide = SLIDES[s.no - 1];
            return (
              <section
                key={s.no}
                id={`s${s.no}`}
                className={`scroll-mt-24 rounded-[22px] bg-white px-7 py-6 shadow-sheet ring-2 transition-shadow ${on ? 'ring-arena' : 'ring-transparent'}`}
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className={`mono rounded-lg px-2.5 py-1 text-[0.75em] font-bold text-white ${on ? 'bg-arena' : 'bg-ink'}`}>{String(s.no).padStart(2, '0')}</span>
                  <h2 className="text-[1.15em] font-extrabold tracking-[-0.02em]">{s.label}</h2>
                  <span className="mono rounded-md bg-canvas px-2 py-0.5 text-[0.65em] text-fg-2">
                    {clock(s.secs)} · 누적 {clock(s.start + s.secs)}
                  </span>
                  {connected && (
                    <button
                      type="button"
                      onClick={() => showOnDeck(s.no)}
                      className="ml-auto flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 text-[0.65em] font-semibold text-fg-2 transition hover:bg-tint-blue hover:text-arena"
                    >
                      <MonitorUp size={14} /> 덱에 띄우기
                    </button>
                  )}
                </div>
                {slide && <p className="mt-1.5 text-[0.68em] text-muted">화면 제목 · {slide.title}</p>}

                <div className="mt-4 space-y-3 leading-[1.85] text-fg-2">
                  {s.lines.map((l, k) =>
                    l.kind === 'note' ? (
                      <p key={k} className="flex gap-2 rounded-xl bg-tint-yellow px-4 py-2.5 text-[0.82em] leading-relaxed text-[#5c4500]">
                        <span className="shrink-0 font-bold">참고</span>
                        <span>
                          <Inline text={l.text} />
                        </span>
                      </p>
                    ) : l.kind === 'cue' ? (
                      <p key={k} className="flex gap-3">
                        <Key />
                        <span>
                          <Inline text={l.text} />
                        </span>
                      </p>
                    ) : (
                      <p key={k}>
                        <Inline text={l.text} />
                      </p>
                    ),
                  )}
                </div>

                {i < script.sections.length - 1 && (
                  <p className="mt-4 flex items-center justify-end gap-2 text-[0.65em] font-semibold text-muted">
                    <Key small /> 다음 장
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
