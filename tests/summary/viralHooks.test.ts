import { describe, expect, test } from 'vitest';
import { createCharacter } from '@/lib/engine/character';
import {
  buildFacebookShareUrl,
  buildLifeSharePayload,
  buildShareChallengeUrl,
  buildViralShareHook,
  buildWhatsAppShareUrl,
  decodeLifeSharePayload,
  detectFateArchetype,
  encodeLifeSharePayload,
} from '@/lib/summary/viralHooks';

describe('viralHooks & /s challenge payload codec', () => {
  test('detectFateArchetype distinguishes early tragedy, kotipoti, jail bird, and survivor', () => {
    const { character: young } = createCharacter(1);
    young.age = 22;
    young.alive = false;
    expect(detectFateArchetype(young)).toBe('early_tragedy');

    const { character: rich } = createCharacter(2);
    rich.age = 75;
    rich.money = 12_500_000;
    expect(detectFateArchetype(rich)).toBe('kotipoti_legend');

    const { character: jail } = createCharacter(3);
    jail.age = 45;
    jail.criminalRecord.push(
      { offense: 'pickpocket', age: 21, sentenceYears: 2, served: true },
      { offense: 'burglary', age: 30, sentenceYears: 3, served: false },
    );
    expect(detectFateArchetype(jail)).toBe('jail_bird');

    const { character: broke } = createCharacter(4);
    broke.age = 55;
    broke.money = -50_000;
    expect(detectFateArchetype(broke)).toBe('bajar_survivor');
  });

  test('buildViralShareHook formats headline, Bengali digits, and challenge caption', () => {
    const { character } = createCharacter(19);
    character.name = 'আনিকা';
    character.surname = 'চৌধুরী';
    character.age = 68;
    character.alive = false;
    character.money = 8_500_000;
    character.causeOfDeath = 'old age';

    const hook = buildViralShareHook(character);
    expect(hook.archetype).toBe('kotipoti_legend');
    expect(hook.hookHeadline).toContain('৬৮');
    expect(hook.worthText).toContain('৳');
    expect(hook.ogImagePath).toBe('/og/kotipoti.png');

    const caption = hook.captionText('https://example.com/s?d=abc');
    expect(caption).toContain('আনিকা চৌধুরী');
    expect(caption).toContain('https://example.com/s?d=abc');
    expect(caption).toContain('তুমি কি এর চেয়ে ভালো বাঁচতে পারবা?');
    expect(caption).not.toContain('\uFFFD');
  });

  test('encodeLifeSharePayload & decodeLifeSharePayload round-trip Bengali UTF-8 cleanly', () => {
    const { character } = createCharacter(7);
    character.name = 'রুবেল';
    character.surname = 'হোসেন';
    character.age = 81;
    character.alive = false;
    character.money = 340_000;

    const payload = buildLifeSharePayload(character, ['scholar', 'tycoon']);
    const encoded = encodeLifeSharePayload(payload);
    expect(encoded).not.toMatch(/[+/=]/);

    const decoded = decodeLifeSharePayload(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.n).toBe('রুবেল হোসেন');
    expect(decoded?.a).toBe(81);
    expect(decoded?.w).toBe(340_000);
    expect(decoded?.rb).toHaveLength(2);
    expect(decodeLifeSharePayload('!!!not-valid!!!')).toBeNull();
  });

  test('social share intent builders encode URLs properly', () => {
    const { character } = createCharacter(9);
    character.age = 40;
    const url = buildShareChallengeUrl('https://jibon.test/', character, ['scholar']);
    expect(url.startsWith('https://jibon.test/s?d=')).toBe(true);

    const fb = buildFacebookShareUrl(url, 'টেস্ট কোট');
    expect(fb).toContain('https://www.facebook.com/sharer/sharer.php?');
    expect(fb).toContain(encodeURIComponent(url));

    const wa = buildWhatsAppShareUrl(url, 'হ্যালো');
    expect(wa).toContain('https://wa.me/?text=');
  });
});
