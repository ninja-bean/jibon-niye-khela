import { beforeEach, describe, expect, test, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

vi.mock('@/lib/hooks/useLayoutTier', () => ({
  useLayoutTier: () => 'desktop',
}));

import { createCharacter } from '@/lib/engine/character';
import { LifeChart } from '@/components/game/LifeChart';
import { LeftSidebar } from '@/components/game/dashboard/LeftSidebar';
import { GameHub } from '@/components/game/GameHub';
import {
  buildPostcardHighlights,
  POSTCARD_HEIGHT,
  POSTCARD_METRIC_COLOR,
  POSTCARD_WIDTH,
  renderSummaryPostcard,
} from '@/lib/summary/renderSummaryImage';
import { useGameStore } from '@/lib/store/gameStore';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

describe('Phase 5 UI, Typography, Postcard & UX Guardrails', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame();
    useGameStore.setState({ isHydrated: true, message: null, rejection: null, error: null });
  });

  test('LifeChart renders 4 distinct non-colliding stroke colors across SVG lines and legend dots (BUG-14)', () => {
    const statHistory = [
      { age: 1, health: 85, happiness: 80, smarts: 60, looks: 70 },
      { age: 25, health: 75, happiness: 65, smarts: 88, looks: 62 },
    ];
    const { container } = render(<LifeChart statHistory={statHistory} />);

    const expected: Record<string, string> = {
      health: '#F43F5E',
      happiness: '#FBBF24',
      smarts: '#38BDF8',
      looks: '#C084FC',
    };

    const used = new Set<string>();
    for (const [metric, hex] of Object.entries(expected)) {
      const polyline = screen.getByTestId(`life-chart-line-${metric}`);
      expect(polyline.getAttribute('stroke')).toBe(hex);
      used.add(hex);
    }
    expect(used.size).toBe(4);
    expect(container.querySelectorAll('figcaption > span')).toHaveLength(4);
  });

  test('buildPostcardHighlights generates authentic Dhakaiya Bangla highlights with zero legacy template strings', () => {
    const { character } = createCharacter(101);
    character.age = 72;
    character.education.stage = 'undergraduate';
    character.education.graduated = true;
    character.education.major = 'ইঞ্জিনিয়ারিং / বিজ্ঞান';
    character.career = { jobId: 'programmer', performance: 88, yearsAtJob: 25, tier: 3 };
    character.ambition = { id: 'kotipoti_businessman', chosenAge: 20, achieved: true, achievedAge: 52 };
    character.relationships.push({
      id: 'spouse-1',
      relation: 'spouse',
      name: 'শায়লা আক্তার',
      age: 70,
      alive: true,
      meter: 92,
      metAge: 28,
    });
    character.money = 2_400_000;

    const highlights = buildPostcardHighlights(character);
    expect(highlights).toHaveLength(5);

    const serialized = highlights.map((h) => `${h.label}:${h.value}`).join(' | ');
    expect(serialized).toContain('স্নাতক');
    expect(serialized).toContain('শায়লা আক্তার');
    expect(serialized).toContain('কোটিপতি ব্যবসায়ী');
    expect(serialized).not.toMatch(/Martial Skill|Honor|THE LIFE OF|coins/i);
  });

  test('renderSummaryPostcard keeps letterSpacing at 0px, omits legacy line graphs, and paints 2x Toy-Block Collectible card (1200x630 logical -> 2400x1260 backing)', () => {
    const { character } = createCharacter(55);
    character.age = 82;
    character.alive = false;
    character.causeOfDeath = 'heart';
    character.money = 450_000;
    character.statHistory = [
      { age: 1, health: 90, happiness: 85, smarts: 60, looks: 70 },
      { age: 40, health: 72, happiness: 76, smarts: 84, looks: 65 },
      { age: 82, health: 32, happiness: 68, smarts: 88, looks: 48 },
    ];

    const calls: { fillText: string[]; translates: Array<[number, number]>; letterSpacings: string[] } = {
      fillText: [],
      translates: [],
      letterSpacings: [],
    };

    const gradientStub = { addColorStop: vi.fn() };
    const ctxMock = {
      save: vi.fn(),
      restore: vi.fn(),
      scale: vi.fn(),
      rotate: vi.fn(),
      translate: vi.fn((x: number, y: number) => calls.translates.push([x, y])),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      arcTo: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn((text: string) => calls.fillText.push(text)),
      measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
      createLinearGradient: vi.fn(() => gradientStub),
      createRadialGradient: vi.fn(() => gradientStub),
      set letterSpacing(v: string) {
        calls.letterSpacings.push(v);
      },
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineJoin: 'round',
      lineCap: 'round',
      font: '',
      textAlign: 'left',
      textBaseline: 'alphabetic',
    };

    const capturedCanvases: HTMLCanvasElement[] = [];
    const origCreateElement = document.createElement.bind(document);
    const createSpy = vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = origCreateElement(tag);
      if (tag === 'canvas') {
        const canvasEl = el as HTMLCanvasElement;
        capturedCanvases.push(canvasEl);
        vi.spyOn(canvasEl, 'getContext').mockReturnValue(ctxMock as unknown as CanvasRenderingContext2D);
        vi.spyOn(canvasEl, 'toDataURL').mockReturnValue('data:image/png;base64,iVBOR');
      }
      return el;
    });

    try {
      const url = renderSummaryPostcard({
        character,
        ribbons: ['scholar', 'tycoon', 'straight_a', 'homeowner', 'family_life', 'celebrity', 'long_life'],
      });
      expect(url).toBe('data:image/png;base64,iVBOR');
      expect(capturedCanvases).toHaveLength(1);
      expect(capturedCanvases[0].width).toBe(POSTCARD_WIDTH * 2);
      expect(capturedCanvases[0].height).toBe(POSTCARD_HEIGHT * 2);
      expect(POSTCARD_WIDTH).toBe(1200);
      expect(POSTCARD_HEIGHT).toBe(630);
      expect(new Set(Object.values(POSTCARD_METRIC_COLOR)).size).toBe(4);
      expect(ctxMock.scale).toHaveBeenCalledWith(2, 2);
      expect(calls.letterSpacings.every((s) => s === '0px')).toBe(true);

      const allText = calls.fillText.join('\n');
      expect(allText).toContain('জীবন নিয়ে খেলা');
      expect(allText).toContain('মোট আয়ু');
      expect(allText).toContain('নীট সম্পদ');
      expect(allText).not.toContain('বছর ধরে জীবনের গ্রাফ');
      expect(allText).toContain('jibon-niye-khela.vercel.app');
      expect(allText).not.toMatch(/Martial Skill|Honor|THE LIFE OF|A life, year by year|coins/i);
    } finally {
      createSpy.mockRestore();
    }
  });

  test('LeftSidebar renders concise "সম্পদ ও বাজার" label and pinned utility footer with reset & export (BUG-12)', () => {
    const { character } = createCharacter(12);
    render(
      <LeftSidebar
        character={character}
        onOpenProfile={vi.fn()}
        onOpenActions={vi.fn()}
        onOpenShortcuts={vi.fn()}
        onExport={vi.fn()}
        onImportClick={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    expect(screen.getByTestId('left-tab-assets-buy').textContent).toContain('সম্পদ ও বাজার');
    expect(screen.getByTestId('left-tab-assets-buy').textContent).not.toContain('গাড়ি, বাড়ি ও সোনা');
    const footer = screen.getByTestId('sidebar-utility-footer');
    expect(footer).toBeTruthy();
    expect(footer.querySelector('[data-testid="reset"]')).toBeTruthy();
    expect(footer.querySelector('[data-testid="export-save"]')).toBeTruthy();
  });

  test('GameHub guards reset behind confirmation modal and renders non-blocking corner toasts & empty save loader (BUG-23, BUG-24)', async () => {
    useGameStore.setState({ isHydrated: true, character: null });
    const { rerender } = render(<GameHub />);

    expect(screen.getByTestId('empty-load-save').textContent).toContain('সেভ লোড করো');
    expect(screen.getByTestId('new-game')).toBeTruthy();

    const { character } = createCharacter(21);
    act(() => {
      useGameStore.setState({
        isHydrated: true,
        character,
        rejection: 'আগে চাকরি জুটাও মিয়া!',
        message: null,
      });
    });
    rerender(<GameHub />);

    // Non-blocking toast does not render a blocking center backdrop.
    const toast = screen.getByTestId('rejection-popup');
    expect(toast).toBeTruthy();
    expect(screen.getByTestId('dismiss-rejection').getAttribute('aria-label')).toBe(
      'সতর্কবার্তা বন্ধ করো',
    );
    expect(document.querySelector('.bg-surface-overlay\\/60')).toBeNull();

    // Clicking reset opens confirmation modal instead of wiping active life immediately.
    const resetButtons = screen.getAllByTestId('reset');
    await act(async () => {
      fireEvent.click(resetButtons[0]);
    });
    expect(screen.getByTestId('reset-confirm-modal')).toBeTruthy();
    expect(useGameStore.getState().character).not.toBeNull();

    // Cancel keeps character alive.
    await act(async () => {
      fireEvent.click(screen.getByTestId('reset-cancel'));
    });
    expect(useGameStore.getState().character).not.toBeNull();

    // Confirm actually resets character.
    await act(async () => {
      fireEvent.click(resetButtons[0]);
    });
    await act(async () => {
      fireEvent.click(screen.getByTestId('reset-confirm'));
    });
    expect(useGameStore.getState().character).toBeNull();
  });
});
