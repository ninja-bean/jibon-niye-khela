'use client';

import {
  Award,
  Briefcase,
  Building2,
  Compass,
  GraduationCap,
  Plane,
  School,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import {
  PRESTIGE_LABELS,
  schoolsForStage,
} from '@/content/education/schools';
import {
  AMBITIONS,
} from '@/lib/engine/ambitions';
import { SSC_GROUPS } from '@/lib/engine/events/categories/education';
import type { AmbitionId, SscGroup } from '@/lib/engine/types';
import { toBanglaDigits } from '@/lib/engine/localize';
import { useGameStore } from '@/lib/store/gameStore';
import { Button } from '@/components/ui/Button';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

interface MilestoneModalProps {
  onOpenActionsTab?: (tab: 'school' | 'career' | 'assets' | 'romance') => void;
}

/**
 * Proactive Lifecycle Milestone Modals (Phase 4.1).
 * Fires when ageUpAsync crosses Age 6, Age 15, Age 17, Age 19,
 * University Graduation, or Age 60.
 */
export function MilestoneModal({ onOpenActionsTab }: MilestoneModalProps) {
  const character = useGameStore((s) => s.character);
  const pendingMilestones = useGameStore((s) => s.pendingMilestones);
  const resolveMilestone = useGameStore((s) => s.resolveMilestone);
  const [selectedAmbition, setSelectedAmbition] = useState<AmbitionId | undefined>(undefined);

  const current = pendingMilestones[0];
  const open = Boolean(current && character && character.alive);

  if (!open || !current || !character) return null;

  const handleResolve = (
    actionId: string,
    payload?: Parameters<typeof resolveMilestone>[2],
  ) => {
    const res = resolveMilestone(current.id, actionId, payload);
    setSelectedAmbition(undefined);
    if (res.ok && res.openTab && onOpenActionsTab) {
      onOpenActionsTab(res.openTab);
    }
  };

  const modalIcon =
    current.id === 'uni_graduation' ? (
      <Award className="size-6" />
    ) : current.id === 'age_60_retirement' ? (
      <Sparkles className="size-6" />
    ) : current.id === 'age_19_crossroads' ? (
      <Compass className="size-6" />
    ) : current.id === 'age_17_hsc_college' ? (
      <GraduationCap className="size-6" />
    ) : (
      <School className="size-6" />
    );

  return (
    <ModalOverlay
      open={open}
      onClose={() => handleResolve('skip')}
      id="milestone"
      dataTestId="milestone-modal"
      title={current.title}
      subtitle={current.subtitle}
      icon={modalIcon}
      maxWidth="max-w-xl"
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-text-muted">
            সময়মতো সিদ্ধান্ত নিলে পরের ধাপ সহজ হয়
          </span>
          <Button
            variant="secondary"
            onClick={() => handleResolve('skip')}
            data-testid="milestone-skip"
            className="text-xs"
          >
            পরে ঠিক করবো
          </Button>
        </div>
      }
    >
      <div className="space-y-4" data-milestone-id={current.id}>
        {(current.badge || current.gpaDisplay) && (
          <div className="flex flex-wrap items-center gap-2">
            {current.badge && (
              <span className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-text">
                {toBanglaDigits(current.badge)}
              </span>
            )}
            {current.gpaDisplay && (
              <span
                className="rounded-lg border border-wealth/35 bg-wealth/15 px-3 py-1 text-xs font-bold tabular-nums text-wealth-text"
                data-testid="milestone-gpa-badge"
              >
                {toBanglaDigits(current.gpaDisplay)}
              </span>
            )}
          </div>
        )}

        {/* Age 6: Primary School Admission */}
        {current.id === 'age_6_primary' && (
          <div className="space-y-2.5">
            {schoolsForStage('elementary').map((school) => {
              const isCurrentSchool = character.education.school?.id === school.id;
              const blocked =
                isCurrentSchool ||
                (school.minSmarts !== undefined && character.stats.smarts < school.minSmarts) ||
                character.money < school.tuition;
              return (
                <div
                  key={school.id}
                  className="flex items-center justify-between gap-3 rounded-lg border-2 border-brick-border bg-brick-muted p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-text">{school.name}</p>
                    <p className="text-xs text-text-muted">
                      {school.area} · {PRESTIGE_LABELS[school.prestige]}
                      {school.tuition > 0
                        ? ` · ফি ৳${toBanglaDigits(school.tuition.toLocaleString('en-IN'))}`
                        : ' · ফ্রি'}
                    </p>
                  </div>
                  <Button
                    disabled={blocked}
                    variant={blocked ? 'secondary' : 'primary'}
                    onClick={() => handleResolve('apply_school', { schoolId: school.id })}
                    data-testid={`milestone-school-${school.id}`}
                    className="shrink-0 text-xs"
                  >
                    {isCurrentSchool ? 'বর্তমান স্কুল' : 'ভর্তি হও'}
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {/* Age 15: SSC Department Choice */}
        {current.id === 'age_15_ssc_group' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5">
              {(['science', 'commerce', 'arts'] as SscGroup[]).map((group) => {
                const meta = SSC_GROUPS[group];
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() =>
                      handleResolve('set_group', {
                        group,
                        ambitionId: selectedAmbition,
                      })
                    }
                    data-testid={`milestone-ssc-${group}`}
                    className="w-full rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 text-left transition-all hover:border-primary/50 hover:bg-surface-raised active:scale-[0.99]"
                  >
                    <p className="text-sm font-bold text-text">{meta.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-text-muted">
                      {meta.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {!character.ambition && (
              <div className="space-y-2 rounded-lg border-2 border-brick-border bg-surface/60 p-3">
                <p className="text-xs font-semibold text-text">
                  ঐচ্ছিক: জীবনের বড় স্বপ্ন ঠিক করো
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {AMBITIONS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() =>
                        setSelectedAmbition(selectedAmbition === a.id ? undefined : a.id)
                      }
                      data-testid={`milestone-ambition-${a.id}`}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        selectedAmbition === a.id
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-border bg-brick-muted text-text hover:border-primary/40'
                      }`}
                    >
                      {a.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Age 17: SSC Result & HSC College Admission */}
        {current.id === 'age_17_hsc_college' && (
          <div className="space-y-2.5">
            {schoolsForStage('hsc').map((college) => {
              const isCurrentCollege = character.education.school?.id === college.id;
              const missingSmarts =
                college.minSmarts !== undefined && character.stats.smarts < college.minSmarts;
              const poor = character.money < college.tuition;
              const blocked = isCurrentCollege || missingSmarts || poor;
              return (
                <div
                  key={college.id}
                  className="flex items-center justify-between gap-3 rounded-lg border-2 border-brick-border bg-brick-muted p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-text">{college.name}</p>
                    <p className="text-xs text-text-muted">
                      {college.area} · {PRESTIGE_LABELS[college.prestige]}
                      {college.tuition > 0
                        ? ` · ফি ৳${toBanglaDigits(college.tuition.toLocaleString('en-IN'))}`
                        : ' · ফ্রি সরকারি কলেজ'}
                      {college.minSmarts !== undefined ? ` · বুদ্ধি ${toBanglaDigits(college.minSmarts)}+` : ''}
                    </p>
                  </div>
                  <Button
                    disabled={blocked}
                    variant={blocked ? 'secondary' : 'primary'}
                    onClick={() => handleResolve('apply_college', { schoolId: college.id })}
                    data-testid={`milestone-college-${college.id}`}
                    className="shrink-0 text-xs"
                  >
                    {isCurrentCollege ? 'বর্তমান কলেজ' : 'আবেদন করো'}
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {/* Age 19: HSC Result & 4-Path Life Crossroads */}
        {current.id === 'age_19_crossroads' && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleResolve('open_university')}
              data-testid="milestone-path-university"
              className="flex flex-col gap-1.5 rounded-lg border border-primary/35 bg-primary/10 p-3.5 text-left transition-all hover:bg-primary/15"
            >
              <GraduationCap className="size-5 text-primary-text" />
              <span className="text-sm font-bold text-text">বিশ্ববিদ্যালয়ে ভর্তি হও</span>
              <span className="text-xs text-text-muted">
                বুয়েট, ডিএমসি, ঢাবি, আইবিএ বা প্রাইভেট ভার্সিটিতে পড়ো
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleResolve('open_jobs')}
              data-testid="milestone-path-jobs"
              className="flex flex-col gap-1.5 rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 text-left transition-all hover:border-primary/40"
            >
              <Briefcase className="size-5 text-tone-text-good" />
              <span className="text-sm font-bold text-text">চাকরি খোঁজো</span>
              <span className="text-xs text-text-muted">
                এইচএসসি পাস ও স্কিল দিয়া জব বোর্ডে আবেদন করো
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleResolve('start_business')}
              data-testid="milestone-path-business"
              className="flex flex-col gap-1.5 rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 text-left transition-all hover:border-primary/40"
            >
              <Building2 className="size-5 text-primary-text" />
              <span className="text-sm font-bold text-text">নিজের ব্যবসা শুরু করো</span>
              <span className="text-xs text-text-muted">
                ঢাকার বুকে নিজের উদ্যোক্তা পথ বেছে নেও
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleResolve('try_abroad')}
              data-testid="milestone-path-abroad"
              className="flex flex-col gap-1.5 rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 text-left transition-all hover:border-primary/40"
            >
              <Plane className="size-5 text-tone-text-neutral" />
              <span className="text-sm font-bold text-text">বিদেশে যাওয়ার চেষ্টা করো</span>
              <span className="text-xs text-text-muted">
                স্কলারশিপ বা ওয়ার্ক-পারমিট ট্র্যাকে ভাগ্য যাচাই করো
              </span>
            </button>
          </div>
        )}

        {/* University Graduation Convocation Modal */}
        {current.id === 'uni_graduation' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              <Button
                onClick={() => handleResolve('open_jobs')}
                data-testid="milestone-grad-jobs"
                className="w-full justify-center py-2.5 text-xs"
              >
                পছন্দের চাকরিতে আবেদন করো
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleResolve('open_graduate')}
                data-testid="milestone-grad-masters"
                className="w-full justify-center py-2.5 text-xs"
              >
                মাস্টার্স / বিসিএস প্রস্তুতি নাও
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleResolve('start_business')}
                data-testid="milestone-grad-business"
                className="w-full justify-center py-2.5 text-xs"
              >
                ব্যবসা শুরু করো
              </Button>
            </div>
          </div>
        )}

        {/* Age 60: Retirement & Legacy Planning */}
        {current.id === 'age_60_retirement' && (
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => handleResolve('retire')}
              data-testid="milestone-60-retire"
              className="rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 text-left hover:border-primary/40"
            >
              <p className="text-sm font-bold text-text">পেনশন নিয়া অবসর নাও</p>
              <p className="mt-0.5 text-xs text-text-muted">
                ৳১,২০,০০০ পেনশন বোনাস ও স্বাস্থ্য-সুখের উন্নতি নিয়া অবসর জীবন শুরু করো
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleResolve('consulting')}
              data-testid="milestone-60-consulting"
              className="rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 text-left hover:border-primary/40"
            >
              <p className="text-sm font-bold text-text">কনসাল্টিং চালিয়ে যাও</p>
              <p className="mt-0.5 text-xs text-text-muted">
                অভিজ্ঞতার সম্মানিতে ৳৮৫,০০০ উপার্জন ও পেশাগত মর্যাদা ধরে রাখো
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleResolve('write_will')}
              data-testid="milestone-60-will"
              className="rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 text-left hover:border-primary/40"
            >
              <p className="text-sm font-bold text-text">উইল তৈরি করো</p>
              <p className="mt-0.5 text-xs text-text-muted">
                সন্তান ও পরিবারের জন্য আইনি উইল সই কইরা উত্তরাধিকার নিশ্চিত করো
              </p>
            </button>
          </div>
        )}
      </div>
    </ModalOverlay>
  );
}
