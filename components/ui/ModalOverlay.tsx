'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { motion as motionTokens } from '@/lib/theme';
import { useModalOverlay } from '@/lib/hooks/useModalOverlay';
import { useEffectiveReducedMotion } from '@/lib/hooks/useEffectiveReducedMotion';
import { BrickStuds, type BrickStudColor } from '@/components/ui/BrickStuds';

interface ModalOverlayProps {
  open: boolean;
  onClose: () => void;
  id: string;
  dataTestId?: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
  scrollable?: boolean;
  studColor?: BrickStudColor;
}

export function ModalOverlay({
  open,
  onClose,
  id,
  title,
  subtitle,
  icon,
  children,
  footer,
  maxWidth = 'max-w-lg',
  scrollable = true,
  dataTestId,
  studColor = 'yellow',
}: ModalOverlayProps) {
  const { ref: overlayRef, onKeyDown: trapKeyDown } = useModalOverlay(open, onClose);
  const reducedMotion = useEffectiveReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : motionTokens.micro, ease: 'easeOut' }}
        >
          <div
            className="absolute inset-0 bg-surface-overlay pointer-events-auto"
            data-testid={`${id}-backdrop`}
            aria-hidden="true"
            onClick={onClose}
          />
          <motion.section
            ref={overlayRef as React.Ref<HTMLElement>}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            onKeyDown={trapKeyDown}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: reducedMotion ? 0 : motionTokens.quick, ease: 'easeOut' }}
            className={`brick-modal relative w-full text-text p-5 sm:p-6 pointer-events-auto flex flex-col gap-4 ${
              scrollable ? 'max-h-[86vh] overflow-y-auto brick-scroll' : ''
            } ${maxWidth}`}
            data-testid={dataTestId ?? `${id}-modal`}
          >
            <BrickStuds count={4} color={studColor} />

            <div className="flex items-start justify-between gap-4 border-b-2 border-brick-border pb-3">
              <div className="flex items-center gap-3 min-w-0">
                {icon && (
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-yellow text-ink">
                    {icon}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-text leading-[1.45]">{title}</h2>
                  {subtitle && (
                    <p className="text-xs font-medium text-text-muted leading-[1.45]">{subtitle}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={`${title} বন্ধ করো`}
                data-testid={`${id}-close`}
                className="brick-btn flex size-9 shrink-0 items-center justify-center bg-brick-muted text-text cursor-pointer"
              >
                <X className="size-4 stroke-[2.5]" />
              </button>
            </div>

            {children}

            {footer && (
              <div className="mt-1 pt-3 border-t-2 border-brick-border">{footer}</div>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
