import { beforeEach, describe, expect, it } from 'vitest';
import { useGameStore } from '@/lib/store/gameStore';

beforeEach(() => {
  useGameStore.getState().resetGame();
  localStorage.clear();
});

describe('Phase 1 Store Integration — BUG-06, BUG-16, BUG-19', () => {
  it('dead family member produces exactly one atomic death/funeral log entry', () => {
    useGameStore.getState().newGame(50);
    useGameStore.setState((s) => {
      const c = s.character!;
      c.age = 60;
      const father = c.relationships.find((r) => r.relation === 'father')!;
      father.age = 96;
      const treeFather = s.familyTree!.members.find((m) => m.role === 'father')!;
      treeFather.age = 96;
      return s;
    });

    let fatherDiedAtAge: number | null = null;
    for (let y = 0; y < 30; y++) {
      useGameStore.getState().ageUp();
      const pending = useGameStore.getState().pendingEvents;
      const funeral = pending.find((e) => e.tags?.includes('rite'));
      while (useGameStore.getState().pendingEvents.length > 0) {
        const cur = useGameStore.getState().pendingEvents[useGameStore.getState().currentEventIndex];
        useGameStore.getState().resolveCurrentChoice(cur.choices[0].id);
      }
      if (funeral) {
        fatherDiedAtAge = useGameStore.getState().character!.age;
        break;
      }
      if (!useGameStore.getState().character?.alive) break;
    }

    if (fatherDiedAtAge !== null) {
      const char = useGameStore.getState().character!;
      const treeFather = useGameStore.getState().familyTree!.members.find((m) => !m.alive && m.role !== 'self');
      if (treeFather) {
        const deathLogs = char.history.filter(
          (h) => h.age === fatherDiedAtAge && h.text.includes(treeFather.name),
        );
        expect(deathLogs).toHaveLength(1);
      }
    }
  });

  it('jailed characters are blocked from study/work/loans/gym/cinema/assets/dating yet can use prison actions', () => {
    useGameStore.getState().newGame(51);
    useGameStore.setState((s) => ({
      character: s.character && {
        ...s.character,
        age: 22,
        money: 100_000,
        flags: [...s.character.flags.filter((f) => f !== 'in_jail'), 'in_jail', 'criminal_record'],
        criminalRecord: [{ offense: 'burglary', age: 22, sentenceYears: 2, served: false }],
        education: { ...s.character.education, enrolled: true, stage: 'undergraduate' },
      },
    }));

    const st = useGameStore.getState();
    expect(st.studyHarder()).toBe(false);
    expect(st.applyForJob('fastfood')).toBe(false);
    expect(st.takeLoan(5_000, 'personal')).toBe(false);
    expect(st.doGymWorkout()).toBe(false);
    expect(st.watchMovie()).toBe(false);
    expect(st.buyAsset('car')).toBe(false);
    expect(st.getDatingCandidates()).toEqual([]);

    expect(st.prisonGym()).toBe(true);
    expect(st.prisonLibrary()).toBe(true);
  });

  it('age-1 baby cannot use Gym or Cinema; commitCrime arrest returns false with rejection banner and spends budget', () => {
    useGameStore.getState().newGame(52);
    useGameStore.setState((s) => ({
      character: s.character && { ...s.character, age: 1, money: 50_000 },
    }));
    expect(useGameStore.getState().doGymWorkout()).toBe(false);
    expect(useGameStore.getState().watchMovie()).toBe(false);
    expect(useGameStore.getState().rejection).toBeTruthy();

    useGameStore.setState((s) => ({
      character: s.character && {
        ...s.character,
        age: 24,
        activityBudgetUsed: 0,
        reputation: { ...s.character.reputation, karma: 100 },
      },
      message: null,
      rejection: null,
    }));

    // Try heist until arrested
    let sawArrest = false;
    for (let i = 0; i < 20; i++) {
      useGameStore.setState((s) => ({
        character: s.character && {
          ...s.character,
          activityBudgetUsed: 0,
          flags: s.character.flags.filter((f) => f !== 'in_jail'),
        },
      }));
      const ok = useGameStore.getState().commitCrime('heist');
      if (!ok && useGameStore.getState().character?.flags.includes('in_jail')) {
        sawArrest = true;
        expect(useGameStore.getState().message).toBeNull();
        expect(useGameStore.getState().rejection).toBeTruthy();
        expect(useGameStore.getState().character?.activityBudgetUsed).toBe(1);
        break;
      }
    }
    expect(sawArrest).toBe(true);
  });
});
