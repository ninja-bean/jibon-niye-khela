import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ActiveMenu } from '@/components/game/ActiveMenu';
import { MilestoneModal } from '@/components/game/MilestoneModal';
import { RightRail } from '@/components/game/dashboard/RightRail';
import { createCharacter } from '@/lib/engine/character';
import { useGameStore } from '@/lib/store/gameStore';

describe('Phase 4 UI — MilestoneModal, RightRail Ambitions & ActiveMenu Education/Career', () => {
  test('MilestoneModal renders SSC Group selection, sets sscGroup + ambition, and clears queue', () => {
    useGameStore.getState().resetGame();
    const { character } = createCharacter(4100);
    character.age = 15;
    character.education = { stage: 'high', enrolled: true, gpa: 3.8, major: '', graduated: false };

    useGameStore.setState({
      isHydrated: true,
      character,
      pendingMilestones: [
        {
          id: 'age_15_ssc_group',
          title: 'ক্লাস নাইন! এসএসসি বিভাগ বাছাও',
          subtitle: 'তোমার এসএসসি গ্রুপ ঠিক করো!',
          badge: 'বয়স ১৫ · মাধ্যমিক (SSC)',
        },
      ],
    });

    const view = render(<MilestoneModal />);
    expect(screen.getByTestId('milestone-modal')).toBeTruthy();
    expect(screen.getByTestId('milestone-ssc-science')).toBeTruthy();
    expect(screen.getByTestId('milestone-ssc-commerce')).toBeTruthy();
    expect(screen.getByTestId('milestone-ssc-arts')).toBeTruthy();

    fireEvent.click(screen.getByTestId('milestone-ambition-famous_doctor'));
    fireEvent.click(screen.getByTestId('milestone-ssc-science'));

    const updated = useGameStore.getState().character!;
    expect(updated.education.sscGroup).toBe('science');
    expect(updated.ambition?.id).toBe('famous_doctor');
    expect(useGameStore.getState().pendingMilestones).toHaveLength(0);
    view.unmount();
  });

  test('MilestoneModal Age 19 Crossroads routes to ActiveMenu Career / School tabs', () => {
    useGameStore.getState().resetGame();
    const { character } = createCharacter(4101);
    character.age = 19;
    useGameStore.setState({
      isHydrated: true,
      character,
      pendingMilestones: [
        {
          id: 'age_19_crossroads',
          title: 'এইচএসসি পাস! জীবনের চার রাস্তা সামনে',
          subtitle: 'কোন পথে আগাইবা?',
          badge: 'বয়স ১৯ · জীবনের মোড়',
          gpaDisplay: 'GPA 5.00 (গোল্ডেন এ+)',
        },
      ],
    });

    const openSpy = vi.fn();
    const view = render(<MilestoneModal onOpenActionsTab={openSpy} />);
    expect(screen.getByTestId('milestone-gpa-badge').textContent).toContain('৫.০০');
    fireEvent.click(screen.getByTestId('milestone-path-university'));
    expect(openSpy).toHaveBeenCalledWith('school');
    view.unmount();
  });

  test('RightRail displays Life Ambitions picker at age 15+ and renders live progress bar', () => {
    useGameStore.getState().resetGame();
    const { character } = createCharacter(4102);
    character.age = 16;
    character.money = 1_000_000;
    useGameStore.setState({ isHydrated: true, character });

    const view = render(
      <RightRail
        character={character}
        onOpenSettings={() => {}}
        onOpenShortcuts={() => {}}
        onExport={() => {}}
        onImport={() => {}}
        onReset={() => {}}
      />,
    );
    expect(screen.getByTestId('ambition-card')).toBeTruthy();
    fireEvent.click(screen.getByTestId('pick-ambition-kotipoti_businessman'));

    const chosen = useGameStore.getState().character!;
    expect(chosen.ambition?.id).toBe('kotipoti_businessman');
    view.rerender(
      <RightRail
        character={chosen}
        onOpenSettings={() => {}}
        onOpenShortcuts={() => {}}
        onExport={() => {}}
        onImport={() => {}}
        onReset={() => {}}
      />,
    );
    expect(screen.getByTestId('ambition-progress').textContent).toContain('%');
    view.unmount();
  });

  test('ActiveMenu SchoolTab exposes graduate Masters enrollment and zero "নামকরা ব্যাচেলর" text', () => {
    useGameStore.getState().resetGame();
    const { character } = createCharacter(4103);
    character.age = 24;
    character.money = 100_000;
    character.stats.smarts = 85;
    character.education = {
      stage: 'undergraduate',
      enrolled: false,
      graduated: true,
      gpa: 3.7,
      major: 'arts',
      sscGroup: 'arts',
      completedStages: ['elementary', 'middle', 'high', 'hsc', 'undergraduate'],
    };
    character.flags.push('major_arts', 'education_university');
    useGameStore.setState({ isHydrated: true, character });

    const view = render(<ActiveMenu open={true} onClose={() => {}} initialTab="school" />);
    const content = view.container.textContent ?? '';
    expect(content).not.toContain('নামকরা ব্যাচেলর');
    expect(screen.getByTestId('enroll-graduate')).toBeTruthy();
    view.unmount();
  });
});
