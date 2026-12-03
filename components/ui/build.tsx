'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSlideScope } from '@/components/deck/DeckContext';
import { BASE_DELAY, EASE } from './motion';

/**
 * 슬라이드 안 빌드 단계. → 를 누를 때마다 step 이 1씩 올라가고(최대 total),
 * 다 보여 준 뒤에 누르면 다음 슬라이드로 갑니다. ← 로 뒤에서 들어오면 다 보인 상태로 시작합니다.
 */
export function useSteps(total: number) {
  const scope = useSlideScope();
  const [step, setStep] = useState(() => (scope?.entry === 'backward' ? total : 0));
  const ref = useRef(step);

  useEffect(() => {
    if (!scope) return;
    return scope.register({
      next: () => {
        if (ref.current >= total) return false;
        ref.current += 1;
        setStep(ref.current);
        return true;
      },
      prev: () => {
        if (ref.current <= 0) return false;
        ref.current -= 1;
        setStep(ref.current);
        return true;
      },
    });
  }, [scope, total]);

  useEffect(() => {
    scope?.report(step, total);
  }, [scope, step, total]);

  const set = useCallback(
    (n: number) => {
      ref.current = Math.max(0, Math.min(total, n));
      setStep(ref.current);
    },
    [total],
  );

  return { step, set };
}

type AppearProps = HTMLMotionProps<'div'> & {
  /** 보일지 여부 (보통 step >= n) */
  on: boolean;
  y?: number;
  x?: number;
  scale?: number;
  delay?: number;
};

/** on 이 true 가 되면 나타나는 블록. 자리는 미리 차지해 화면이 흔들리지 않습니다. */
export function Appear({ on, y = 26, x = 0, scale, delay = 0, style, children, ...rest }: AppearProps) {
  const mountedOn = useRef(on);
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);
  const hidden = { opacity: 0, y, x, ...(scale !== undefined ? { scale } : {}) };
  const shown = { opacity: 1, y: 0, x: 0, ...(scale !== undefined ? { scale: 1 } : {}) };
  // 처음부터 보이는 블록은 슬라이드 전환이 끝날 즈음 들어옵니다
  const d = on ? (first.current && mountedOn.current ? BASE_DELAY + delay : delay) : 0;
  return (
    <motion.div
      initial={hidden}
      animate={on ? shown : hidden}
      transition={{ duration: 0.6, ease: EASE, delay: d }}
      style={{ pointerEvents: on ? undefined : 'none', ...style }}
      aria-hidden={!on}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
