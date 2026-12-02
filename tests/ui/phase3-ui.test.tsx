import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CustomLifeModal } from '@/components/game/CustomLifeModal';
import { ActiveMenu } from '@/components/game/ActiveMenu';
import { LifeSummary } from '@/components/game/LifeSummary';
import { RightRail } from '@/components/game/dashboard/RightRail';
import { ProfileSheet } from '@/components/game/ProfileSheet';
import {
  BUDDHIST_FEMALE_NAMES,
  BUDDHIST_MALE_NAMES,
  BUDDHIST_SURNAMES,
  CHRISTIAN_FEMALE_NAMES,
  CHRISTIAN_MALE_NAMES,
  CHRISTIAN_SURNAMES,
  HINDU_FEMALE_NAMES,
  HINDU_MALE_NAMES,
  HINDU_SURNAMES,
} from '@/content/names';
import { createCharacter } from '@/lib/engine/character';
import { useGameStore } from '@/lib/store/gameStore';

const RAW_ENGLISH_LEAKS = [
  'old age',
  'health complications',
  'School is out',
  'sunbeam',
  'creative',
  'ambitious',
  'stargazer',
  'Martial Skill',
  'Honor',
  'coins',
  'racket',
];

describe('Phase 3 UI — CustomLifeModal 4 Religions, Stale Closure Fix & Validation (BUG-08, BUG-09)', () => {
  test('switching gender or religion immediately updates name preview without stale state', () => {
    render(<CustomLifeModal open={true} onClose={() => {}} />);

    expect(screen.getByTestId('custom-religion-islam')).toBeTruthy();
    expect(screen.getByTestId('custom-religion-hinduism')).toBeTruthy();
    expect(screen.getByTestId('custom-religion-christianity')).toBeTruthy();
    expect(screen.getByTestId('custom-religion-buddhism')).toBeTruthy();

    const nameInput = () => (screen.getByTestId('custom-name-input') as HTMLInputElement).value;
    const surnameInput = () => (screen.getByTestId('custom-surname-input') as HTMLInputElement).value;

    fireEvent.click(screen.getByTestId('custom-religion-hinduism'));
    expect(HINDU_FEMALE_NAMES as readonly string[]).toContain(nameInput());
    expect(HINDU_SURNAMES as readonly string[]).toContain(surnameInput());

    fireEvent.click(screen.getByTestId('custom-gender-male'));
    expect(HINDU_MALE_NAMES as readonly string[]).toContain(nameInput());

    fireEvent.click(screen.getByTestId('custom-religion-christianity'));
    expect(CHRISTIAN_MALE_NAMES as readonly string[]).toContain(nameInput());
    expect(CHRISTIAN_SURNAMES as readonly string[]).toContain(surnameInput());

    fireEvent.click(screen.getByTestId('custom-gender-female'));
    expect(CHRISTIAN_FEMALE_NAMES as readonly string[]).toContain(nameInput());

    fireEvent.click(screen.getByTestId('custom-religion-buddhism'));
    expect(BUDDHIST_FEMALE_NAMES as readonly string[]).toContain(nameInput());
    expect(BUDDHIST_SURNAMES as readonly string[]).toContain(surnameInput());

    fireEvent.click(screen.getByTestId('custom-gender-male'));
    expect(BUDDHIST_MALE_NAMES as readonly string[]).toContain(nameInput());
  });

  test('rejects empty name and invalid birthYear 1500 instead of silently falling back', () => {
    const newCustomGameSpy = vi.spyOn(useGameStore.getState(), 'newCustomGame');
    const onClose = vi.fn();

    render(<CustomLifeModal open={true} onClose={onClose} />);

    // Bangla numeral counter on traits
    expect(screen.getByText(/শুরুর স্বভাব ও গুণ \(১\/২\)/)).toBeTruthy();

    fireEvent.change(screen.getByTestId('custom-name-input'), { target: { value: '  ' } });
    fireEvent.click(screen.getByTestId('start-custom-life-btn'));
    expect(screen.getByTestId('custom-life-error')).toBeTruthy();
    expect(newCustomGameSpy).not.toHaveBeenCalled();

    fireEvent.change(screen.getByTestId('custom-name-input'), { target: { value: 'রবার্ট' } });
    fireEvent.change(screen.getByTestId('custom-birthyear-input'), { target: { value: '1500' } });
    fireEvent.click(screen.getByTestId('start-custom-life-btn'));
    expect(screen.getByTestId('custom-life-error').textContent).toContain('১৯৮০ থেকে ২০২৬');
    expect(newCustomGameSpy).not.toHaveBeenCalled();

    newCustomGameSpy.mockRestore();
  });
});

describe('Phase 3 UI — Bangla Localization, Zero English Leaks & Fixed Typos (BUG-20, BUG-22)', () => {
  test('LifeSummary, RightRail, ProfileSheet, and ActiveMenu contain zero raw English leaks or fixed typos', () => {
    useGameStore.getState().resetGame();
    useGameStore.getState().newGame(91);
    const { character } = createCharacter(91, { religion: 'buddhism', gender: 'female' });
    character.age = 75;
    character.alive = false;
    character.causeOfDeath = 'health complications';
    character.traits = ['sunbeam', 'creative', 'ambitious', 'stargazer'];

    const deadView = render(<LifeSummary character={character} />);
    const summaryText = deadView.container.textContent ?? '';
    expect(summaryText).toContain('শারীরিক জটিলতা');
    expect(summaryText).toContain('ওপারে যাওয়ার আগে হাতে-গণা টাকা');
    expect(summaryText).not.toMatch(/কবরে নামার আগে|মরহুম/);
    for (const token of RAW_ENGLISH_LEAKS) {
      expect(summaryText).not.toContain(token);
    }
    deadView.unmount();

    const aliveChar = { ...character, alive: true, causeOfDeath: undefined, age: 25 };
    useGameStore.setState({ character: aliveChar });

    const rail = render(
      <RightRail
        character={aliveChar}
        onOpenSettings={() => {}}
        onOpenShortcuts={() => {}}
        onExport={() => {}}
        onImport={() => {}}
        onReset={() => {}}
      />,
    );
    const railText = rail.container.textContent ?? '';
    expect(railText).toContain('স্বভাব আর গুণাগুণ');
    expect(railText).toContain('হাসিখুশি');
    expect(railText).toContain('সৃজনশীল');
    expect(railText).toContain('উচ্চাকাঙ্ক্ষী');
    expect(railText).toContain('স্বপ্নবাজ');
    expect(railText).not.toContain('সোভাব');
    for (const token of RAW_ENGLISH_LEAKS) {
      expect(railText).not.toContain(token);
    }
    rail.unmount();

    const profile = render(
      <ProfileSheet
        open={true}
        onClose={() => {}}
        character={aliveChar}
        onOpenSettings={() => {}}
        onOpenShortcuts={() => {}}
        onOpenCustomLife={() => {}}
      />,
    );
    const profileText = profile.container.textContent ?? '';
    expect(profileText).toContain('স্বভাব');
    expect(profileText).not.toContain('সোভাব');
    expect(profileText).toContain('সৃজনশীল');
    profile.unmount();

    const menuCareer = render(<ActiveMenu open={true} onClose={() => {}} initialTab="career" />);
    expect(menuCareer.container.textContent).toContain('বেকার বইসা আছোস');
    expect(menuCareer.container.textContent).not.toContain('বেকার বইসা আছত');
    menuCareer.unmount();

    const menuAssets = render(
      <ActiveMenu open={true} onClose={() => {}} initialTab="assets" initialAssetsSubTab="bank" />,
    );
    expect(menuAssets.container.textContent).toContain('(সুদ)');
    expect(menuAssets.container.textContent).not.toContain('(সোদ)');
    menuAssets.unmount();

    const menuHealth = render(<ActiveMenu open={true} onClose={() => {}} initialTab="health" />);
    expect(menuHealth.container.textContent).toContain('ধর্মরাজিক বৌদ্ধ বিহার');
    expect(menuHealth.container.textContent).not.toMatch(/মসজিদ|মন্দির/);
    menuHealth.unmount();
  });
});

describe('Phase 3 UI — Alive Romance Filter, Spouse Badge, Wedding Tiers & Affair Flag (BUG-21)', () => {
  test('filters dead partners, renders exact বউ/স্বামী badge, and opens 3-tier Wedding modal', () => {
    useGameStore.getState().resetGame();
    useGameStore.getState().newGame(95);
    const { character } = createCharacter(95, { religion: 'christianity', gender: 'male' });
    character.age = 27;
    character.money = 80_000;
    character.relationships.push(
      {
        id: 'dead_partner',
        relation: 'partner',
        romanceStage: 'partner',
        name: 'মৃত সঙ্গী',
        age: 26,
        alive: false,
        meter: 80,
        metAge: 22,
      },
      {
        id: 'alive_partner',
        relation: 'partner',
        romanceStage: 'partner',
        name: 'মারিয়া গমেজ',
        age: 25,
        alive: true,
        meter: 90,
        metAge: 24,
      },
    );
    useGameStore.setState({ character });

    render(<ActiveMenu open={true} onClose={() => {}} initialTab="romance" />);

    expect(screen.queryByText('মৃত সঙ্গী')).toBeNull();
    expect(screen.getByText('মারিয়া গমেজ')).toBeTruthy();

    fireEvent.click(screen.getByTestId('propose-alive_partner'));
    expect(screen.getByTestId('wedding-tier-modal')).toBeTruthy();
    expect(screen.getByTestId('wedding-tier-simple_court').textContent).toContain('৳৫,০০০');
    expect(screen.getByTestId('wedding-tier-family_ceremony').textContent).toContain('গির্জা');
    expect(screen.getByTestId('wedding-tier-family_ceremony').textContent).toContain('৳৫০,০০০');
    expect(screen.getByTestId('wedding-tier-grand_hall').textContent).toContain('৳২,৫০,০০০');

    fireEvent.click(screen.getByTestId('wedding-tier-family_ceremony'));
    const updated = useGameStore.getState().character!;
    expect(updated.money).toBe(80_000 - 50_000);
    expect(updated.relationships.find((r) => r.id === 'alive_partner')?.relation).toBe('spouse');

    // Badge renders exact "বউ", never "বউ / স্বামী", and affair warning appears when married
    expect(screen.getByText('বউ')).toBeTruthy();
    expect(screen.queryByText('বউ / স্বামী')).toBeNull();
    expect(screen.getByTestId('married-affair-warning')).toBeTruthy();
  });
});
