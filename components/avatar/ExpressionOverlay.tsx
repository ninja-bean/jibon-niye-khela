'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { expressionMeta } from '@/lib/avatar/expressions';
import type { ExpressionId } from '@/lib/engine/moments';
import { useEffectiveReducedMotion } from '@/lib/hooks/useEffectiveReducedMotion';
import { EXPRESSION_FILE } from '@/lib/motion/moments';
import { motion as motionTokens } from '@/lib/theme';
import { LottieMotion } from '@/components/motion/dynamicLottie';

const EXPRESSION_MS = 2600;

export function ExpressionOverlay({ expression }: { expression: ExpressionId | null }) {
  const reducedMotion = useEffectiveReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), EXPRESSION_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (!expression) return null;

  const meta = expressionMeta(expression);

  return (
    <div
      className="pointer-events-none absolute inset-0"
      data-testid="avatar-expression"
      data-expression={expression}
      data-motion={reducedMotion ? 'static' : 'lottie'}
      aria-hidden="true"
    >
      <AnimatePresence>
        {visible &&
          (reducedMotion ? (
            <motion.div
              key="fallback"
              className="brick-badge absolute left-1/2 top-[6%] flex size-8 -translate-x-1/2 items-center justify-center bg-brick-yellow text-sm font-extrabold text-ink"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: motionTokens.micro }}
              aria-hidden
            >
              {meta.icon}
            </motion.div>
          ) : (
            <motion.div
              key="lottie"
              className="absolute left-1/2 top-[2%] h-14 w-14 -translate-x-1/2"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: motionTokens.micro }}
              aria-hidden
            >
              <LottieMotion
                src={EXPRESSION_FILE[expression]}
                ariaLabel={`${meta.label} — মুখের ভাব`}
                loop
              />
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}
