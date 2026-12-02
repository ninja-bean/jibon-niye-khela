'use client';

import { GitBranch, Heart, MessageCircle, Skull, Sparkles, User, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Avatar } from '@/components/avatar/Avatar';
import { RelationshipModal } from '@/components/game/RelationshipModal';
import { Button } from '@/components/ui/Button';
import { ModalOverlay } from '@/components/ui/ModalOverlay';
import type { FamilyMember, FamilyRole, FamilyTree } from '@/lib/engine/family';
import { isClassicRelationship } from '@/lib/engine/relationships';
import type { Character, Relation, Relationship } from '@/lib/engine/types';
import { toBanglaDigits } from '@/lib/ui/bnFormat';
import { relLabel } from '@/lib/ui/relations';

interface FamilyTreeModalProps {
  open: boolean;
  onClose: () => void;
  character: Character;
  familyTree: FamilyTree | null;
}

const ROLE_TO_RELATION: Record<Exclude<FamilyRole, 'self'>, Relation> = {
  mother: 'mother',
  father: 'father',
  grandparent: 'grandparent',
  sibling: 'sibling',
  spouse: 'spouse',
  child: 'child',
};

const ROLE_META: Record<
  FamilyRole,
  { badge: string; dotBg: string; cardBg: string }
> = {
  self: {
    badge: 'তুমি',
    dotBg: 'bg-brick-green text-ink',
    cardBg: 'bg-brick-surface',
  },
  father: {
    badge: 'আব্বা',
    dotBg: 'bg-brick-yellow text-ink',
    cardBg: 'bg-brick-surface',
  },
  mother: {
    badge: 'আম্মা',
    dotBg: 'bg-brick-purple text-white',
    cardBg: 'bg-brick-surface',
  },
  grandparent: {
    badge: 'মুরুব্বি',
    dotBg: 'bg-brick-muted text-text',
    cardBg: 'bg-brick-muted',
  },
  spouse: {
    badge: 'জীবনসঙ্গী',
    dotBg: 'bg-brick-orange text-ink',
    cardBg: 'bg-brick-surface',
  },
  sibling: {
    badge: 'ভাইবোন',
    dotBg: 'bg-brick-blue text-white',
    cardBg: 'bg-brick-surface',
  },
  child: {
    badge: 'সন্তান',
    dotBg: 'bg-brick-yellow text-ink',
    cardBg: 'bg-brick-surface',
  },
};

function resolvedRoleBadge(member: FamilyMember): string {
  if (member.role === 'grandparent') {
    return member.gender === 'female' ? 'দাদি-নানি' : 'দাদা-নানা';
  }
  if (member.role === 'sibling') {
    return member.gender === 'female' ? 'বোন' : 'ভাই';
  }
  if (member.role === 'child') {
    return member.gender === 'female' ? 'মেয়ে' : 'ছেলে';
  }
  return ROLE_META[member.role].badge;
}

function findMatchingRelationship(
  member: FamilyMember,
  relationships: Relationship[],
): Relationship | null {
  if (member.role === 'self') return null;
  const relType = ROLE_TO_RELATION[member.role];
  return (
    relationships.find((r) => r.alive && r.relation === relType && r.name === member.name) ??
    relationships.find((r) => r.alive && r.name === member.name) ??
    null
  );
}

function buildFallbackMembers(character: Character): FamilyMember[] {
  const members: FamilyMember[] = [
    {
      id: 'self',
      name: `${character.name} ${character.surname}`.trim(),
      gender: character.gender,
      role: 'self',
      age: character.age,
      alive: character.alive,
      bond: 100,
      metAge: 0,
      lastSpentAge: 0,
    },
  ];
  const mapped: Array<{ rel: Relationship; role: FamilyRole }> = [];
  for (const rel of character.relationships) {
    if (rel.relation === 'mother') mapped.push({ rel, role: 'mother' });
    else if (rel.relation === 'father') mapped.push({ rel, role: 'father' });
    else if (rel.relation === 'grandparent') mapped.push({ rel, role: 'grandparent' });
    else if (rel.relation === 'sibling') mapped.push({ rel, role: 'sibling' });
    else if (rel.relation === 'spouse') mapped.push({ rel, role: 'spouse' });
    else if (rel.relation === 'child') mapped.push({ rel, role: 'child' });
  }
  for (const { rel, role } of mapped) {
    members.push({
      id: rel.id,
      name: rel.name,
      gender: 'male',
      role,
      age: rel.age,
      alive: rel.alive,
      bond: rel.meter,
      metAge: rel.metAge,
      lastSpentAge: rel.lastMetAge ?? 0,
      jobId: rel.jobId,
    });
  }
  return members;
}

function MemberNode({
  member,
  matchedRel,
  onInspect,
}: {
  member: FamilyMember;
  matchedRel: Relationship | null;
  onInspect: (rel: Relationship) => void;
}) {
  const meta = ROLE_META[member.role];
  const interactive = Boolean(matchedRel && member.alive);

  const inner = (
    <div className="flex items-start justify-between gap-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border ${
            member.alive ? meta.dotBg : 'bg-brick-muted text-text-muted'
          }`}
        >
          {member.alive ? (
            member.role === 'spouse' ? (
              <Heart className="size-4" aria-hidden="true" />
            ) : (
              <User className="size-4" aria-hidden="true" />
            )
          ) : (
            <Skull className="size-4" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 text-left">
          <p className="truncate text-xs font-extrabold text-text">{member.name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-text-muted">
            <span>{resolvedRoleBadge(member)}</span>
            <span>·</span>
            <span className="tabular-nums">
              {member.alive
                ? `বয়স ${toBanglaDigits(member.age)}`
                : `প্রয়াত (${toBanglaDigits(member.age)})`}
            </span>
          </div>
        </div>
      </div>

      {interactive && matchedRel && (
        <span className="brick-badge inline-flex shrink-0 items-center gap-1 bg-brick-yellow px-2 py-0.5 text-xs font-black text-ink">
          <MessageCircle className="size-3" aria-hidden="true" />
          <span>কথা বলো</span>
        </span>
      )}
    </div>
  );

  const meterBlock = member.alive && (
    <div className="mt-2.5 flex items-center gap-2">
      <div className="h-2.5 flex-1 overflow-hidden rounded-[5px] border-2 border-brick-border bg-brick-muted">
        <div
          className="h-full bg-brick-green transition-all duration-300"
          style={{ width: `${Math.max(0, Math.min(100, member.bond))}%` }}
        />
      </div>
      <span className="text-xs font-black tabular-nums text-text">
        {toBanglaDigits(member.bond)}%
      </span>
    </div>
  );

  if (interactive && matchedRel) {
    return (
      <button
        type="button"
        onClick={() => onInspect(matchedRel)}
        data-testid={`family-node-${member.id}`}
        className={`brick-btn w-full p-3 text-left hover:bg-brick-muted cursor-pointer ${meta.cardBg}`}
      >
        {inner}
        {meterBlock}
      </button>
    );
  }

  return (
    <div
      data-testid={`family-node-${member.id}`}
      className={`brick-card-sm w-full p-3 ${
        member.alive ? meta.cardBg : 'bg-brick-muted opacity-75'
      }`}
    >
      {inner}
      {meterBlock}
    </div>
  );
}

export function FamilyTreeModal({
  open,
  onClose,
  character,
  familyTree,
}: FamilyTreeModalProps) {
  const [selectedRel, setSelectedRel] = useState<Relationship | null>(null);

  const members = useMemo(() => {
    const raw = familyTree?.members?.length ? familyTree.members : buildFallbackMembers(character);
    return Array.from(new Map(raw.map((m) => [m.id, m])).values());
  }, [familyTree, character]);

  const grandparents = members.filter((m) => m.role === 'grandparent');
  const parents = members.filter((m) => m.role === 'father' || m.role === 'mother');
  const spouse =
    members.find((m) => m.role === 'spouse' && m.alive) ??
    members.find((m) => m.role === 'spouse');
  const siblings = members.filter((m) => m.role === 'sibling');
  const children = members.filter((m) => m.role === 'child');

  const activePartner = !spouse
    ? character.relationships.find(
        (r) => r.alive && (r.relation === 'partner' || r.relation === 'dating'),
      )
    : null;

  const bloodIds = new Set(
    members.map((m) => findMatchingRelationship(m, character.relationships)?.id).filter(Boolean),
  );
  if (activePartner) bloodIds.add(activePartner.id);

  const otherRelations = Array.from(
    new Map(
      character.relationships
        .filter((r) => r.alive && isClassicRelationship(r.relation) && !bloodIds.has(r.id))
        .map((r) => [r.id, r]),
    ).values(),
  );

  return (
    <>
      <ModalOverlay
        open={open}
        onClose={onClose}
        id="family-tree"
        dataTestId="family-tree-modal"
        title="ফ্যামিলি ট্রি ও সবাই"
        subtitle={`${character.name} ${character.surname} · জন্ম ${toBanglaDigits(character.birthYear)} · ${
          character.alive
            ? `বয়স ${toBanglaDigits(character.age)} বছর`
            : `প্রয়াত (বয়স ${toBanglaDigits(character.age)})`
        }`}
        icon={<GitBranch className="size-5" />}
        maxWidth="max-w-2xl"
        studColor="blue"
        footer={
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-text-muted">
              জীবিত সদস্য ক্লিক করলে সরাসরি কথা বলা বা উপহার দেওয়া যাবে
            </span>
            <Button variant="secondary" onClick={onClose} data-testid="close-family-tree">
              <X className="size-3.5" aria-hidden="true" />
              <span>বন্ধ করো</span>
            </Button>
          </div>
        }
      >
        <div className="space-y-3 py-1">
          {grandparents.length > 0 && (
            <>
              <div className="space-y-2">
                <p className="text-center text-xs font-black text-text-muted">
                  পূর্বপুরুষ (দাদা-দাদি / নানা-নানি)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {grandparents.map((member) => (
                    <MemberNode
                      key={member.id}
                      member={member}
                      matchedRel={findMatchingRelationship(member, character.relationships)}
                      onInspect={setSelectedRel}
                    />
                  ))}
                </div>
              </div>
              <div className="mx-auto h-5 w-[2px] bg-brick-border" aria-hidden="true" />
            </>
          )}

          {parents.length > 0 && (
            <>
              <div className="space-y-2">
                <p className="text-center text-xs font-black text-text-muted">বাবা ও মা</p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {parents.map((member) => (
                    <MemberNode
                      key={member.id}
                      member={member}
                      matchedRel={findMatchingRelationship(member, character.relationships)}
                      onInspect={setSelectedRel}
                    />
                  ))}
                </div>
              </div>
              <div className="mx-auto h-5 w-[2px] bg-brick-border" aria-hidden="true" />
            </>
          )}

          <div className="space-y-3">
            <p className="text-center text-xs font-black text-text-muted">তুমি ও জীবনসঙ্গী</p>
            <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
              <div
                className="brick-card-sm flex items-center gap-3 bg-brick-green p-3.5 text-ink"
                data-testid="family-node-self"
              >
                <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-brick-border bg-brick-surface p-0.5">
                  <Avatar character={character} className="h-14 w-11" />
                </div>
                <div className="min-w-0">
                  <div className="brick-badge inline-flex items-center gap-1 bg-brick-yellow px-2 py-0.5 text-xs font-black text-ink">
                    <Sparkles className="size-3" aria-hidden="true" />
                    <span>তুমি</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-black">
                    {character.name} {character.surname}
                  </p>
                  <p className="text-xs font-bold tabular-nums opacity-90">
                    {character.alive
                      ? `বয়স ${toBanglaDigits(character.age)} বছর`
                      : `প্রয়াত (বয়স ${toBanglaDigits(character.age)})`}
                  </p>
                </div>
              </div>

              {spouse ? (
                <MemberNode
                  member={spouse}
                  matchedRel={findMatchingRelationship(spouse, character.relationships)}
                  onInspect={setSelectedRel}
                />
              ) : activePartner ? (
                <button
                  type="button"
                  onClick={() => setSelectedRel(activePartner)}
                  className="brick-btn w-full bg-brick-surface p-3.5 text-left hover:bg-brick-muted cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-purple text-white">
                        <Heart className="size-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-text">
                          {activePartner.name}
                        </p>
                        <p className="text-xs font-semibold text-text-muted">
                          মনের মানুষ · বয়স {toBanglaDigits(activePartner.age)}
                        </p>
                      </div>
                    </div>
                    <span className="brick-badge bg-brick-yellow px-2 py-0.5 text-xs font-black text-ink">
                      কথা বলো
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-[5px] border-2 border-brick-border bg-brick-muted">
                      <div
                        className="h-full bg-brick-green"
                        style={{ width: `${activePartner.meter}%` }}
                      />
                    </div>
                    <span className="text-xs font-black tabular-nums text-text">
                      {toBanglaDigits(activePartner.meter)}%
                    </span>
                  </div>
                </button>
              ) : (
                <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-brick-border bg-brick-muted p-3.5 text-center text-xs font-bold text-text-muted">
                  এখনও বিয়া বা সংসার শুরু হয় নাই
                </div>
              )}
            </div>

            {siblings.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-black text-text-muted">
                  ভাই ও বোন ({toBanglaDigits(siblings.length)})
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {siblings.map((member) => (
                    <MemberNode
                      key={member.id}
                      member={member}
                      matchedRel={findMatchingRelationship(member, character.relationships)}
                      onInspect={setSelectedRel}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mx-auto h-5 w-[2px] bg-brick-border" aria-hidden="true" />
          <div className="space-y-2">
            <p className="text-center text-xs font-black text-text-muted">
              সন্তান-সন্ততি ({toBanglaDigits(children.length)})
            </p>
            {children.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-brick-border bg-brick-muted py-4 text-center text-xs font-bold text-text-muted">
                <Users className="size-4" aria-hidden="true" />
                <span>এখনও কোনো সন্তান-সন্ততি নাই</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {children.map((member) => (
                  <MemberNode
                    key={member.id}
                    member={member}
                    matchedRel={findMatchingRelationship(member, character.relationships)}
                    onInspect={setSelectedRel}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Extended Relations (Friends, Partners, Crushes, Exes) */}
          {otherRelations.length > 0 && (
            <div className="space-y-2 border-t-2 border-brick-border pt-3">
              <p className="text-xs font-black text-text-muted">
                বন্ধুবান্ধব ও অন্যান্য সম্পর্ক ({toBanglaDigits(otherRelations.length)})
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {otherRelations.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => setSelectedRel(rel)}
                    className="brick-btn flex items-center justify-between gap-2 bg-brick-surface p-3 text-left hover:bg-brick-muted cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-text">{rel.name}</p>
                      <p className="text-xs font-semibold text-text-muted">
                        {relLabel(rel.relation, {
                          religion: character.religion,
                          playerGender: character.gender,
                        })}
                        {rel.age >= 0 ? ` · ${toBanglaDigits(rel.age)} বছর` : ''}
                      </p>
                    </div>
                    <span className="brick-badge shrink-0 bg-brick-yellow px-2 py-0.5 text-xs font-black text-ink tabular-nums">
                      {toBanglaDigits(rel.meter)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </ModalOverlay>

      {selectedRel &&
        typeof document !== 'undefined' &&
        createPortal(
          <RelationshipModal relationship={selectedRel} onClose={() => setSelectedRel(null)} />,
          document.body,
        )}
    </>
  );
}
