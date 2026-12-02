'use client';

import { BrickStuds } from '@/components/ui/BrickStuds';
import { Button } from '@/components/ui/Button';
import type { FamilyMember } from '@/lib/engine/family';
import { toBanglaDigits } from '@/lib/engine/localize';

export function HeirOffer({
  heirs,
  onContinue,
}: {
  heirs: FamilyMember[];
  onContinue: (heirId: string) => void;
}) {
  if (heirs.length === 0) return null;

  return (
    <section
      className="brick-card relative mt-4 p-5"
      data-testid="heir-offer"
    >
      <BrickStuds count={3} color="green" />
      <div className="brick-badge inline-flex items-center gap-1.5 bg-brick-yellow px-2.5 py-0.5 text-xs font-black text-ink">
        উত্তরাধিকারের ধারা
      </div>
      <h2 className="mt-2.5 text-base font-black text-text leading-[1.45]">
        গল্পটা এখানেই শেষ না — চলো এগাই!
      </h2>
      <p className="mt-1 text-sm font-medium leading-[1.6] text-text-muted">
        সন্তান বড় হইয়া গেছে — ও {heirs[0].name.split(' ').slice(-1)[0]} বংশের নামটা সামনে টাইনা নিতে পারে।
        উত্তরাধিকারের সম্পদ{' '}
        {heirs.length === 1
          ? 'ও একার হাতে'
          : `${toBanglaDigits(heirs.length)} জনের মাঝে ভাগ হবে`}।
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {heirs.map((heir) => (
          <Button
            key={heir.id}
            variant="primary"
            onClick={() => onContinue(heir.id)}
            data-testid={`continue-as-heir-${heir.id}`}
          >
            {heir.name} ({toBanglaDigits(heir.age)}) চরিত্রে খেলো
          </Button>
        ))}
      </div>
    </section>
  );
}
