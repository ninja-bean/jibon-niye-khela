/**
 * SoundManager — the single facade every component/store talks to.
 *
 * AGENT.md §3/§4: audio runs through one SoundManager service in `/lib/audio`.
 * It routes procedural cues to the Web Audio renderer and file-based cues
 * (music, licensed SFX once approved) to Howler.js, which is lazy-imported so
 * it never enters the initial bundle until a file actually plays
 * (AGENT.md §7 ~200KB first-load budget).
 *
 * Nothing plays before the first user gesture: `play`/`startMusic` only
 * create an AudioContext/Howl instance at call time (Gate 3 no-autoplay, and
 * browser autoplay policy).
 */

import type { MusicArcId, MusicTrack, SfxDef, SfxEvent, SynthStep } from './manifest';
import { CROSSFADE_SECONDS, MUSIC_MANIFEST, SFX_MANIFEST } from './manifest';
import { SynthPlayer } from './synth';

export interface SoundConfig {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
}

/** Everything the facade touches is swappable so tests can spy on it. */
export interface AudioRuntime {
  playSynth(steps: SynthStep[], volume: number): boolean;
  playFile(src: string, volume: number, loop?: boolean): void;
  startMusic(src: string, volume: number, fadeSeconds?: number): void;
  stopMusic(): void;
  setMusicVolume(volume: number): void;
  hasContext(): boolean;
  getActiveMusicCount?(): number;
}

const GLOBAL_BGM_KEY = '__jnkActiveMusicHowl' as const;

function stopGlobalMusicHowl(except?: import('howler').Howl | null): void {
  const g = globalThis as Record<string, unknown>;
  const existing = g[GLOBAL_BGM_KEY] as import('howler').Howl | undefined;
  if (existing && existing !== except) {
    try {
      existing.stop();
      existing.unload();
    } catch {
      // Already released.
    }
    delete g[GLOBAL_BGM_KEY];
  } else if (!except && existing) {
    delete g[GLOBAL_BGM_KEY];
  }
}

/** Production runtime: Web Audio synth + lazily-loaded Howler for files. */
export class WebAudioRuntime implements AudioRuntime {
  private player = new SynthPlayer();
  private howler: typeof import('howler') | null = null;
  private sfxHowls = new Set<import('howler').Howl>();
  private musicHowls = new Set<import('howler').Howl>();
  private currentMusic: import('howler').Howl | null = null;
  private howlerLoadPromise: Promise<typeof import('howler')> | null = null;
  private musicGeneration = 0;
  private targetMusicVolume = 0.5;

  private async ensureHowler(): Promise<typeof import('howler') | null> {
    if (typeof window === 'undefined') return null;
    if (this.howler) return this.howler;
    if (!this.howlerLoadPromise) {
      this.howlerLoadPromise = import('howler').then((mod) => {
        this.howler = mod;
        return mod;
      });
    }
    return this.howlerLoadPromise;
  }

  playSynth(steps: SynthStep[], volume: number): boolean {
    return this.player.playCue(steps, volume);
  }

  async playFile(src: string, volume: number, loop = false): Promise<void> {
    const howler = await this.ensureHowler();
    if (!howler || typeof howler.Howl === 'undefined') return;
    const howl = new howler.Howl({ src: [src], volume, loop });
    this.sfxHowls.add(howl);
    const cleanup = () => {
      this.sfxHowls.delete(howl);
      try {
        howl.unload();
      } catch {
        // Already released.
      }
    };
    if (!loop) {
      howl.once('end', cleanup);
    }
    howl.once('loaderror', cleanup);
    howl.once('playerror', cleanup);
    howl.play();
  }

  private stopAllMusicSync(): void {
    this.currentMusic = null;
    for (const howl of this.musicHowls) {
      try {
        howl.stop();
        howl.unload();
      } catch {
        // Already released.
      }
    }
    this.musicHowls.clear();
    stopGlobalMusicHowl();
  }

  /**
   * Start a single BGM track. Any currently playing or loading BGM track is
   * immediately stopped and unloaded so two BGM loops never play together.
   */
  startMusic(src: string, volume: number, fadeSeconds = 0): void {
    const generation = ++this.musicGeneration;
    this.targetMusicVolume = Math.max(0, Math.min(1, volume));
    this.stopAllMusicSync();

    void this.ensureHowler().then((howler) => {
      if (generation !== this.musicGeneration) return;
      if (!howler || typeof howler.Howl === 'undefined') return;

      this.stopAllMusicSync();

      const targetVolume = this.targetMusicVolume;
      const fadeMs = Math.round(Math.max(0, fadeSeconds ?? 0) * 1000);
      const shouldFadeIn = fadeMs > 0 && targetVolume > 0.0001;
      const next = new howler.Howl({
        src: [src],
        loop: true,
        volume: shouldFadeIn ? 0.0001 : targetVolume,
      });

      this.currentMusic = next;
      this.musicHowls.add(next);
      (globalThis as Record<string, unknown>)[GLOBAL_BGM_KEY] = next;
      next.play();

      if (shouldFadeIn) {
        next.fade(0.0001, targetVolume, Math.min(fadeMs, 600));
      }
    });
  }

  stopMusic(): void {
    this.musicGeneration += 1;
    this.stopAllMusicSync();
  }

  setMusicVolume(volume: number): void {
    const safeVolume = Math.max(0, Math.min(1, volume));
    this.targetMusicVolume = safeVolume;
    if (!this.currentMusic) return;
    try {
      this.currentMusic.volume(safeVolume);
    } catch {
      // Ignore.
    }
  }

  hasContext(): boolean {
    return this.player.hasContext();
  }

  getActiveMusicCount(): number {
    return this.musicHowls.size;
  }
}

export const DEFAULT_SOUND_CONFIG: SoundConfig = {
  sfxEnabled: true,
  musicEnabled: true,
  sfxVolume: 0.8,
  musicVolume: 0.5,
};

export class SoundManager {
  private runtime: AudioRuntime;
  private config: SoundConfig = { ...DEFAULT_SOUND_CONFIG };
  private musicArcId: MusicArcId | null = null;
  private everPlayed = false;
  private ducked = false;
  /**
   * Debug-only playback logs (capped) that Playwright/Gate 7 reads via the
   * `__JNK_AUDIO__` probe to *spy* on the cues the game actually raised.
   */
  private sfxPlays: SfxEvent[] = [];
  private musicPlays: string[] = [];

  constructor(runtime: AudioRuntime = new WebAudioRuntime()) {
    this.runtime = runtime;
  }

  /** Reflects persisted settings into the runtime immediately. */
  configure(config: SoundConfig): void {
    const musicWasEnabled = this.config.musicEnabled;
    this.config = { ...config };
    if (!config.musicEnabled) {
      if (musicWasEnabled || this.musicArcId !== null) {
        this.stopMusic();
      }
      return;
    }
    const targetVolume = this.ducked ? this.config.musicVolume * 0.25 : this.config.musicVolume;
    this.runtime.setMusicVolume(targetVolume);
  }

  get muted(): boolean {
    return !this.config.sfxEnabled;
  }

  get soundEnabled(): boolean {
    return this.config.sfxEnabled;
  }

  get musicEnabled(): boolean {
    return this.config.musicEnabled;
  }

  hasAudioContext(): boolean {
    return this.runtime.hasContext();
  }

  /** Debug state surfaced to Playwright via the MotionProvider (Gate 3 / 7). */
  getDebugState(): {
    contextStarted: boolean;
    everPlayed: boolean;
    muted: boolean;
    activeArc: MusicArcId | null;
    sfxPlays: readonly SfxEvent[];
    musicPlays: readonly string[];
  } {
    return {
      contextStarted: this.hasAudioContext(),
      everPlayed: this.everPlayed,
      muted: this.muted,
      activeArc: this.musicArcId,
      sfxPlays: [...this.sfxPlays],
      musicPlays: [...this.musicPlays],
    };
  }

  private logSfx(event: SfxEvent): void {
    this.sfxPlays.push(event);
    if (this.sfxPlays.length > 64) this.sfxPlays.shift();
  }

  private logMusic(file: string): void {
    this.musicPlays.push(file);
    if (this.musicPlays.length > 64) this.musicPlays.shift();
  }

  /** Play a short SFX by semantic name. Silently no-ops when disabled. */
  play(event: SfxEvent, volumeMod = 1): void {
    if (!this.config.sfxEnabled) return;
    const def: SfxDef = SFX_MANIFEST[event];
    if (!def) return;
    const volume = this.config.sfxVolume * volumeMod;
    if (def.kind === 'synth') {
      this.runtime.playSynth(def.steps, volume);
    } else {
      this.runtime.playFile(def.src, volume);
    }
    this.everPlayed = true;
    this.logSfx(event);
  }

  /** Switch the ambient mood to the arc's track, ensuring a single active BGM. */
  startMusic(arc: MusicArcId): void {
    if (!this.config.musicEnabled) return;
    if (this.musicArcId === arc) return;
    const track: MusicTrack | undefined = MUSIC_MANIFEST[arc];
    if (!track) return;
    const targetVolume = this.ducked ? this.config.musicVolume * 0.25 : this.config.musicVolume;
    this.musicArcId = arc;
    this.everPlayed = true;
    this.logMusic(track.file);
    this.runtime.startMusic(track.file, targetVolume, CROSSFADE_SECONDS);
  }

  stopMusic(): void {
    this.runtime.stopMusic();
    this.musicArcId = null;
    this.ducked = false;
  }

  /** Ducks ambient music volume when the game is paused, or restores it when resumed. */
  duckMusic(ducked: boolean): void {
    this.ducked = ducked;
    if (!this.config.musicEnabled) return;
    const targetVolume = ducked ? this.config.musicVolume * 0.25 : this.config.musicVolume;
    this.runtime.setMusicVolume(targetVolume);
  }
}

export const soundManager = new SoundManager();