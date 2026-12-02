'use client';

import { Heart, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ModalOverlay } from '@/components/ui/ModalOverlay';
import { getWeddingTierOptions } from '@/lib/engine/romance';
import type { Religion, WeddingStyle } from '@/lib/engine/types';
import { toBanglaDigits } from '@/lib/ui/bnFormat';

interface WeddingTierModalProps {
  open: boolean;
  partnerName: string;
  religion: Religion;
  balance: number;
  onSelect: (style: WeddingStyle) => void;
  onClose: () => void;
}

export function WeddingTierModal({
  open,
  partnerName,
  religion,
  balance,
  onSelect,
  onClose,
}: WeddingTierModalProps) {
  const tiers = getWeddingTierOptions(religion);

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      id="wedding-tier"
      title={`বিয়ের আয়োজন — ${partnerName}`}
      subtitle={`কোন ধাঁচে বিয়া করবা বেছে নাও (হাতে আছে ৳${toBanglaDigits(balance.toLocaleString('en-IN'))})`}
      icon={<Heart className="size-5" />}
      maxWidth="max-w-md"
      studColor="purple"
      footer={
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onClose} className="text-xs">
            <X className="size-3.5" />
            <span>পরে ভাববো</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-3" data-testid="wedding-tier-options">
        {tiers.map((tier) => {
          const affordable = balance >= tier.cost;
          return (
            <button
              key={tier.style}
              type="button"
              onClick={() => onSelect(tier.style)}
              data-testid={`wedding-tier-${tier.style}`}
              className={`brick-btn w-full p-3.5 text-left cursor-pointer ${
                affordable
                  ? 'bg-brick-surface hover:bg-brick-muted text-text'
                  : 'bg-brick-muted text-text opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm font-black text-text">
                    <Sparkles className="size-3.5 text-primary-text shrink-0" />
                    <span>{tier.titleBn}</span>
                  </div>
                  <p className="text-xs font-medium text-text-muted leading-[1.45]">
                    {tier.subtitleBn}
                  </p>
                </div>
                <span
                  className={`brick-badge shrink-0 px-2.5 py-1 text-xs font-black tabular-nums ${
                    affordable ? 'bg-brick-yellow text-ink' : 'bg-danger text-on-danger'
                  }`}
                >
                  ৳{toBanglaDigits(tier.cost.toLocaleString('en-IN'))}
                </span>
              </div>
              {!affordable && (
                <p className="mt-1.5 text-xs font-bold text-danger-text">
                  হাতে পর্যাপ্ত টাকা নাই — তবুও চেষ্টা করলে প্রত্যাখ্যান বার্তা দেখবে
                </p>
              )}
            </button>
          );
        })}
      </div>
    </ModalOverlay>
  );
}
