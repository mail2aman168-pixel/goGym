import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent, ProgressRingComponent } from '../../../shared/components/ui.components';
import { clamp } from '../../../core/utils/id.utils';
import { Beeper, Countdown, Stopwatch, formatMs } from '../timer-engine';
import { TrackerNavComponent } from '../tracker-nav.component';

type Tool = 'stopwatch' | 'rest' | 'interval';
type Phase = 'idle' | 'prepare' | 'work' | 'rest' | 'done';

@Component({
  selector: 'gg-timers-page',
  imports: [FormsModule, PageHeaderComponent, ProgressRingComponent, TrackerNavComponent],
  templateUrl: './timers.page.html',
  styles: `
    .clock { font-family: 'Archivo', sans-serif; font-weight: 900; font-stretch: 110%; font-variant-numeric: tabular-nums; line-height: 1; }
    .clock-xl { font-size: clamp(3.5rem, 12vw, 6.5rem); }
    .clock-lg { font-size: clamp(2.4rem, 8vw, 3.6rem); }
    .timer-card { max-width: 720px; margin-inline: auto; }
    .phase-work { color: var(--gg-accent-text); }
    .phase-rest { color: var(--gg-sky); }
    .phase-prepare { color: var(--gg-ember); }
    .laps { max-height: 260px; overflow-y: auto; }
  `,
})
export class TimersPage {
  protected readonly tool = signal<Tool>('rest');
  protected readonly beeper = new Beeper();
  protected readonly fmt = formatMs;

  // Stopwatch
  protected readonly sw = new Stopwatch();

  // Rest countdown
  protected readonly presets = [30, 60, 90, 120, 180];
  protected readonly custom = signal(75);
  protected readonly rest = new Countdown(() => this.beeper.beep(880, 180, 3));

  // Interval / HIIT
  protected readonly workSec = signal(40);
  protected readonly restSec = signal(20);
  protected readonly rounds = signal(8);
  protected readonly phase = signal<Phase>('idle');
  protected readonly round = signal(0);
  protected readonly phaseTimer = new Countdown(() => this.nextPhase());
  protected readonly totalSec = computed(() => 10 + this.rounds() * this.workSec() + Math.max(0, this.rounds() - 1) * this.restSec());
  protected readonly phaseLabel = computed(() => ({ idle: 'Ready', prepare: 'Get ready', work: 'Work', rest: 'Rest', done: 'Complete!' })[this.phase()]);
  protected readonly phaseTone = computed(() => (this.phase() === 'rest' ? 'sky' : this.phase() === 'prepare' ? 'ember' : 'lime'));

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.sw.destroy();
      this.rest.destroy();
      this.phaseTimer.destroy();
      this.beeper.destroy();
    });
  }

  protected startRest(sec: number): void {
    this.rest.start(clamp(sec, 1, 3600));
    this.beeper.beep(660, 90);
  }

  protected startInterval(): void {
    this.round.set(1);
    this.phase.set('prepare');
    this.phaseTimer.start(10);
    this.beeper.beep(660, 90);
  }

  protected stopInterval(): void {
    this.phaseTimer.stop();
    this.phase.set('idle');
    this.round.set(0);
  }

  private nextPhase(): void {
    const p = this.phase();
    if (p === 'prepare' || (p === 'rest' && this.round() <= this.rounds())) {
      this.phase.set('work');
      this.phaseTimer.start(this.workSec());
      this.beeper.beep(1046, 220);
    } else if (p === 'work') {
      if (this.round() >= this.rounds()) {
        this.phase.set('done');
        this.beeper.beep(1318, 260, 3);
        return;
      }
      this.round.update((r) => r + 1);
      if (this.restSec() > 0) {
        this.phase.set('rest');
        this.phaseTimer.start(this.restSec());
        this.beeper.beep(523, 220);
      } else {
        this.phase.set('rest');
        this.nextPhase();
      }
    }
  }

  protected setNum(sig: typeof this.workSec, value: unknown, min: number, max: number): void {
    const n = Number(value);
    if (Number.isFinite(n)) sig.set(clamp(Math.round(n), min, max));
  }
}
