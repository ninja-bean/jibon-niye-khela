import type { Character } from '../types';
import { localizeText } from '../localize';
import type { RNG } from '../rng';

/**
 * Parses and interpolates dynamic template filler slots ({opt1|opt2|opt3})
 * using deterministic random choices from the session's RNG stream.
 *
 * Named-NPC and gender/religion tokens ({{spouse}}, {{youth}}, {{attire}}, ...)
 * are resolved first via `localizeText`, then {opt1|opt2} choices are picked.
 */
export function renderTemplate(
  template: string,
  rng: RNG,
  names?: Record<string, string>,
  character?: Pick<Character, 'gender' | 'religion'>,
): string {
  if (!template) return template;

  const out = localizeText(template, character, names);
  if (!out.includes('{')) return out;

  return out.replace(/\{([^{}]+)\}/g, (_match, group: string) => {
    const options = group.split('|').map((opt) => opt.trim()).filter(Boolean);
    if (options.length === 0) return '';
    return rng.pick(options);
  });
}

/** Returns true if a string contains one or more template filler slots. */
export function hasTemplate(text: string): boolean {
  return /\{[^{}]+\}/.test(text);
}