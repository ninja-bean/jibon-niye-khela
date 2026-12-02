'use client';

import { Baby } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ModalOverlay } from '@/components/ui/ModalOverlay';
import { religionNamePools } from '@/content/names';
import { toBanglaDigits } from '@/lib/engine/localize';
import type { Religion } from '@/lib/engine/types';
import { useGameStore } from '@/lib/store/gameStore';

function nameSuggestions(religion: Religion, babyGender: 'male' | 'female'): string[] {
  const pools = religionNamePools(religion);
  const pool = babyGender === 'male' ? pools.male : pools.female;
  return [...pool].slice(0, 4);
}

export function BabyNamingModal() {
  const pendingBirths = useGameStore((s) => s.pendingBirths);
  const character = useGameStore((s) => s.character);
  const nameBaby = useGameStore((s) => s.nameBaby);

  const [draft, setDraft] = useState('');
  const [dismissedRelId, setDismissedRelId] = useState<string | null>(null);

  const current = pendingBirths[0];
  const open = !!current && !!character && current.partnerRelId !== dismissedRelId;

  if (!open || !current || !character) return null;

  const suggestions = nameSuggestions(character.religion, current.babyGender);
  const genderLabel = current.babyGender === 'male' ? 'ছেলে' : 'মেয়ে';

  const submit = (name: string) => {
    const finalName = name.trim() || suggestions[0];
    nameBaby(current.partnerRelId, finalName);
    setDraft('');
    setDismissedRelId(null);
  };

  return (
    <ModalOverlay
      open={open}
      onClose={() => setDismissedRelId(current.partnerRelId)}
      id="baby-naming"
      title={`নামের ভূষি — ${genderLabel} সন্তান`}
      subtitle={`${current.partnerName}-এর কোল আলো কইরা ফুটফুটে ${genderLabel} আসতাছে — নামডা কি রাখবা?`}
      icon={<Baby className="size-5" />}
      maxWidth="max-w-md"
      scrollable={false}
      studColor="yellow"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={() => setDismissedRelId(current.partnerRelId)}
            className="text-xs"
          >
            পরে ঠিক করবো
          </Button>
          <Button onClick={() => submit(draft)} className="text-xs">
            নাম রাখো
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => submit(s)}
              className="brick-btn bg-brick-yellow px-3 py-1.5 text-xs font-extrabold text-ink cursor-pointer"
              data-testid={`baby-name-suggest-${s}`}
            >
              {s}
            </button>
          ))}
        </div>

        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit(draft);
          }}
          placeholder="নতুন নাম লিখো…"
          className="brick-input w-full px-3 py-2.5 text-sm font-bold outline-none focus:ring-2 focus:ring-brick-blue"
          data-testid="baby-name-input"
        />

        {pendingBirths.length > 1 && (
          <p className="text-xs font-bold text-text-muted">
            আরো জোড়া খবর আসতাছে — {toBanglaDigits(pendingBirths.length)}টা বাকি আছে
          </p>
        )}
      </div>
    </ModalOverlay>
  );
}
