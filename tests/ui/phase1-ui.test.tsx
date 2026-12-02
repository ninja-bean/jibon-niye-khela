import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ActiveMenu } from '@/components/game/ActiveMenu';
import { LeftSidebar } from '@/components/game/dashboard/LeftSidebar';
import { TimelineStream } from '@/components/game/dashboard/TimelineStream';
import { createCharacter } from '@/lib/engine/character';
import { useGameStore } from '@/lib/store/gameStore';

describe('Phase 1 UI — Assets/Bank route split & Chronicle delta chips', () => {
  test('ActiveMenu opens directly into Market or Bank sub-tab and executes buyAsset', () => {
    useGameStore.getState().resetGame();
    useGameStore.getState().newGame(61);
    useGameStore.setState((s) => ({
      character: s.character && { ...s.character, age: 25, money: 100_000 },
    }));

    const { unmount } = render(
      <ActiveMenu open={true} onClose={() => {}} initialTab="assets" initialAssetsSubTab="bank" />,
    );
    expect(screen.getByTestId('bank-deposit')).toBeTruthy();
    expect(screen.getByTestId('take-loan')).toBeTruthy();
    unmount();

    render(
      <ActiveMenu open={true} onClose={() => {}} initialTab="assets" initialAssetsSubTab="market" />,
    );
    fireEvent.click(screen.getByTestId('kind-car'));
    expect(screen.getByTestId('buy-car_honda_dio')).toBeTruthy();
    fireEvent.click(screen.getByTestId('buy-car_honda_dio'));
    expect(useGameStore.getState().character!.assets.some((a) => a.name.includes('হোন্ডা ডায়ো'))).toBe(true);
    expect(useGameStore.getState().character!.money).toBeLessThan(100_000);
  });

  test('LeftSidebar passes distinct sub-tabs for market vs bank and keeps listing open when buy rejected', () => {
    const { character } = createCharacter(63);
    character.age = 25;
    character.money = 100;
    const onOpenActions = vi.fn();
    render(
      <LeftSidebar character={character} onOpenProfile={() => {}} onOpenActions={onOpenActions} />,
    );

    fireEvent.click(screen.getByTestId('left-tab-assets-buy'));
    expect(onOpenActions).toHaveBeenCalledWith('assets', 'market');

    fireEvent.click(screen.getByTestId('left-tab-assets-bank'));
    expect(onOpenActions).toHaveBeenCalledWith('assets', 'bank');

    // Rejected speculative buy keeps the catalog open and displays error feedback
    useGameStore.getState().resetGame();
    useGameStore.getState().newGame(64);
    useGameStore.setState((s) => ({
      character: s.character && { ...s.character, age: 25, money: 50 },
    }));
    render(
      <ActiveMenu open={true} onClose={() => {}} initialTab="assets" initialAssetsSubTab="market" />,
    );
    fireEvent.click(screen.getByTestId('kind-stock'));
    fireEvent.click(screen.getByTestId('buy-stock_bluechip'));
    expect(screen.getByTestId('buy-stock_bluechip')).toBeTruthy();
    expect(screen.getByTestId('actions-feedback').textContent).toBeTruthy();
  });

  test('TimelineStream renders structured stat and status delta chips on entries', () => {
    const { character } = createCharacter(62);
    character.history = [
      {
        age: 26,
        text: 'অফিস থেকে বরখাস্ত।',
        tone: 'bad',
        deltas: [
          { labelBn: 'চাকরি শেষ', value: 'ছাঁটাই', tone: 'bad' },
          { labelBn: 'সুখ', value: '-10', tone: 'bad' },
        ],
      },
    ];
    render(<TimelineStream history={character.history} />);
    expect(screen.getByTestId('timeline-deltas').textContent).toContain('চাকরি শেষ');
    expect(screen.getByTestId('timeline-deltas').textContent).toContain('-১০');
  });
});
