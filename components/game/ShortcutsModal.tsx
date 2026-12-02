'use client';

import { Keyboard, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ModalOverlay } from '@/components/ui/ModalOverlay';
import { toBanglaDigits } from '@/lib/ui/bnFormat';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

interface ShortcutItem {
  keys: string[];
  description: string;
  context?: string;
}

const SHORTCUTS: { category: string; items: ShortcutItem[] }[] = [
  {
    category: 'মূল খেলা',
    items: [
      {
        keys: ['Space', 'Enter'],
        description: 'বয়স +১ বছর আগাইয়া দাও বা সিলেক্ট করা কাজ নিশ্চিত করো',
        context: 'ড্যাশবোর্ড / নিয়ন্ত্রণ',
      },
      {
        keys: ['১', '২', '৩', '৪'],
        description: 'চলমান ঘটনা-কার্ডে নম্বর দিয়া বাছাই করো',
        context: 'ঘটনার সিদ্ধান্ত',
      },
    ],
  },
  {
    category: 'ঘুরাঘুরি আর ওভারলে',
    items: [
      {
        keys: ['Esc'],
        description: 'খোলা পর্দা বন্ধ করো / পজ মেনু খোলো',
        context: 'যেকোনো জায়গায়',
      },
      {
        keys: ['?'],
        description: 'এই কিবোর্ড শর্টকাট গাইড খোলো-বন্ধ করো',
        context: 'যেকোনো জায়গায়',
      },
      {
        keys: ['Tab', 'Shift + Tab'],
        description: 'বাটন ও অপশনে ফোকাস ঘুরাও',
        context: 'যেকোনো জায়গায়',
      },
      {
        keys: ['Arrow Keys'],
        description: 'অপশন, ট্যাব আর তালিকায় চলো',
        context: 'মেনু ও ট্যাব',
      },
    ],
  },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      id="shortcuts"
      title="কিবোর্ড শর্টকাট"
      subtitle="মাউস ছাড়াই সারাটা খেলার লাগাম নিজের হাতে!"
      icon={<Keyboard className="size-5" />}
      studColor="blue"
      footer={
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onClose} autoFocus>
            বন্ধ করো (Esc)
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {SHORTCUTS.map((section) => (
          <div key={section.category}>
            <h3 className="mb-2.5 text-xs font-black text-text-muted leading-[1.45]">
              {section.category}
            </h3>
            <div className="space-y-2">
              {section.items.map((item, idx) => (
                <div
                  key={idx}
                  className="brick-card-sm flex flex-col justify-between gap-2 bg-brick-muted p-3 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {item.keys.map((key) => (
                      <kbd
                        key={key}
                        className="brick-badge inline-flex min-w-[28px] items-center justify-center bg-brick-yellow px-2 py-0.5 text-xs font-black text-ink"
                      >
                        {toBanglaDigits(key)}
                      </kbd>
                    ))}
                    <span className="ml-1 text-xs font-bold text-text leading-[1.45]">
                      {item.description}
                    </span>
                  </div>
                  {item.context && (
                    <span className="shrink-0 text-xs font-bold text-text-muted">
                      {item.context}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="brick-card-sm flex items-start gap-2.5 bg-brick-yellow p-3 text-xs font-extrabold text-ink">
          <Sparkles className="mt-0.5 size-4 shrink-0" />
          <p className="leading-[1.45]">
            <span className="font-black">টিপস:</span> যেকোনো ইনপুট বক্সে টাইপ করার সময় খেলাটির শর্টকাট বন্ধ থাকে।
          </p>
        </div>
      </div>
    </ModalOverlay>
  );
}
