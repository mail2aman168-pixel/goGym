import { signal, computed } from '@angular/core';

/**
 * Small timer primitives shared by the Timers page and workout mode.
 * All timing uses Date.now() deltas so it stays accurate when tabs throttle intervals.
 */

const TICK_MS = 200;

export class Countdown {
  readonly durationMs = signal(0);
  readonly remainingMs = signal(0);
  readonly running = signal(false);
  readonly remainingSec = computed(() => Math.ceil(this.remainingMs() / 1000));
  /** 0–100, elapsed share of the duration. */
  readonly pct = computed(() => (this.durationMs() ? (1 - this.remainingMs() / this.durationMs()) * 100 : 0));
  readonly active = computed(() => this.durationMs() > 0 && this.remainingMs() > 0);

  private endAt = 0;
  private handle: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly onDone?: () => void) {}

  start(seconds: number): void {
    const ms = Math.max(0, seconds) * 1000;
    this.durationMs.set(ms);
    this.remainingMs.set(ms);
    this.resume();
  }

  resume(): void {
    if (this.remainingMs() <= 0) return;
    this.endAt = Date.now() + this.remainingMs();
    this.running.set(true);
    this.clear();
    this.handle = setInterval(() => this.tick(), TICK_MS);
  }

  pause(): void {
    if (!this.running()) return;
    this.tick();
    this.running.set(false);
    this.clear();
  }

  toggle(): void {
    if (this.running()) this.pause();
    else this.resume();
  }

  /** Adds (or removes, if negative) seconds. */
  add(seconds: number): void {
    const next = Math.max(0, this.remainingMs() + seconds * 1000);
    this.remainingMs.set(next);
    this.durationMs.update((d) => Math.max(d + seconds * 1000, next, 1000));
    if (this.running()) this.endAt = Date.now() + next;
    if (next === 0) this.finish();
  }

  stop(): void {
    this.clear();
    this.running.set(false);
    this.remainingMs.set(0);
    this.durationMs.set(0);
  }

  destroy(): void {
    this.clear();
  }

  private tick(): void {
    const left = Math.max(0, this.endAt - Date.now());
    this.remainingMs.set(left);
    if (left === 0) this.finish();
  }

  private finish(): void {
    this.clear();
    this.running.set(false);
    this.remainingMs.set(0);
    this.onDone?.();
  }

  private clear(): void {
    if (this.handle) clearInterval(this.handle);
    this.handle = null;
  }
}

export class Stopwatch {
  readonly elapsedMs = signal(0);
  readonly running = signal(false);
  readonly laps = signal<{ n: number; lapMs: number; totalMs: number }[]>([]);

  private startedAt = 0;
  private before = 0;
  private handle: ReturnType<typeof setInterval> | null = null;

  toggle(): void {
    if (this.running()) this.pause();
    else this.start();
  }

  start(): void {
    this.startedAt = Date.now();
    this.running.set(true);
    this.handle = setInterval(() => this.elapsedMs.set(this.before + Date.now() - this.startedAt), 47);
  }

  pause(): void {
    this.before += Date.now() - this.startedAt;
    this.elapsedMs.set(this.before);
    this.running.set(false);
    this.clear();
  }

  lap(): void {
    const total = this.elapsedMs();
    const prev = this.laps()[0]?.totalMs ?? 0;
    this.laps.update((l) => [{ n: l.length + 1, lapMs: total - prev, totalMs: total }, ...l]);
  }

  reset(): void {
    this.clear();
    this.running.set(false);
    this.before = 0;
    this.elapsedMs.set(0);
    this.laps.set([]);
  }

  destroy(): void {
    this.clear();
  }

  private clear(): void {
    if (this.handle) clearInterval(this.handle);
    this.handle = null;
  }
}

/** Short synthesized beeps (no audio assets) + optional vibration. */
export class Beeper {
  readonly muted = signal(false);
  private ctx: AudioContext | null = null;

  beep(freq = 880, durationMs = 160, count = 1): void {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(count > 1 ? [120, 80, 120] : 120);
    if (this.muted() || typeof AudioContext === 'undefined') return;
    try {
      this.ctx ??= new AudioContext();
      const ctx = this.ctx;
      for (let i = 0; i < count; i++) {
        const t = ctx.currentTime + i * (durationMs / 1000 + 0.08);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + durationMs / 1000);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + durationMs / 1000 + 0.02);
      }
    } catch {
      /* audio unavailable */
    }
  }

  destroy(): void {
    this.ctx?.close().catch(() => undefined);
  }
}

export function formatMs(ms: number, withTenths = false): string {
  const total = Math.max(0, ms);
  const m = Math.floor(total / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const t = Math.floor((total % 1000) / 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${withTenths ? '.' + t : ''}`;
}
