'use client';

import { animate, motion, type HTMLMotionProps } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export const EASE = [0.22, 1, 0.36, 1] as const;
/** 슬라이드 전환이 끝날 즈음 안쪽 요소가 들어오도록 기본 지연 */
export const BASE_DELAY = 0.18;

type RevealProps = HTMLMotionProps<'div'> & { delay?: number; y?: number; x?: number };

export function Reveal({ delay = 0, y = 22, x = 0, children, ...rest }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.6, delay: BASE_DELAY + delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function Pop({ delay = 0, children, ...rest }: HTMLMotionProps<'div'> & { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: BASE_DELAY + delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

type CountUpProps = {
  to: number;
  from?: number;
  duration?: number;
  delay?: number;
  decimals?: number;
  locale?: boolean;
  className?: string;
};

/** 숫자가 0에서 목표값까지 올라가는 표시. to 가 바뀌면 현재 값에서 새 값으로 이어서 움직입니다. */
export function CountUp({ to, from = 0, duration = 1.3, delay = 0.35, decimals = 0, locale = false, className }: CountUpProps) {
  const [v, setV] = useState(from);
  const current = useRef(from);
  const started = useRef(false);
  useEffect(() => {
    const isFirst = !started.current;
    const controls = animate(isFirst ? from : current.current, to, {
      duration: isFirst ? duration : 0.6,
      delay: isFirst ? delay : 0,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        current.current = latest;
        setV(latest);
      },
      onComplete: () => {
        started.current = true;
      },
    });
    return () => {
      controls.stop();
      if (current.current !== from) started.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to]);
  const shown = decimals > 0 ? v.toFixed(decimals) : locale ? Math.round(v).toLocaleString('ko-KR') : String(Math.round(v));
  return <span className={`tabular-nums ${className ?? ''}`}>{shown}</span>;
}
