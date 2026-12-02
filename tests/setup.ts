import { vi } from 'vitest';

if (typeof window !== 'undefined') {
  /** jsdom (vitest) has no matchMedia; the avatar expression overlay and
   *  effective-reduced-motion hook query it at mount (Gate UI-1 A safety:
   *  environment plumbing only, no app behavior asserted). */
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  Object.defineProperty(window, 'scrollTo', {
    writable: true,
    value: vi.fn(),
  });
} else if (typeof globalThis.localStorage === 'undefined') {
  const mem = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    writable: true,
    configurable: true,
    value: {
      get length() {
        return mem.size;
      },
      clear() {
        mem.clear();
      },
      getItem(key: string) {
        return mem.has(key) ? mem.get(key)! : null;
      },
      setItem(key: string, val: string) {
        mem.set(key, String(val));
      },
      removeItem(key: string) {
        mem.delete(key);
      },
      key(index: number) {
        return Array.from(mem.keys())[index] ?? null;
      },
    } satisfies Storage,
  });
}