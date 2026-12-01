import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ChallengeDay } from '../../core/models';
import { ChallengeService } from '../../core/services/challenge.service';
import { ToastService } from '../../core/services/toast.service';
import { DifficultyBadgeComponent, EmptyStateComponent, ModalComponent, ProgressRingComponent } from '../../shared/components/ui.components';
import { challengeStreak, tileClass, todayEntry } from './challenge-utils';

type ConfirmAction = 'leave' | 'restart' | null;

@Component({
  selector: 'gg-challenge-detail-page',
  imports: [RouterLink, ProgressRingComponent, DifficultyBadgeComponent, EmptyStateComponent, ModalComponent],
  styles: `
    .days { display: grid; grid-template-columns: repeat(auto-fill, minmax(4.75rem, 1fr)); gap: 0.6rem; }
    .day {
      position: relative; border: 1px solid var(--gg-border); background: var(--gg-surface-2); color: var(--gg-text);
      border-radius: 0.9rem; padding: 0.55rem 0.4rem; text-align: center; min-height: 4.6rem;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.15rem;
      transition: transform 0.15s var(--gg-ease), background-color 0.15s, border-color 0.15s;
    }
    button.day:not(:disabled) { cursor: pointer; }
    button.day:not(:disabled):hover { transform: translateY(-2px); border-color: var(--gg-text-3); }
    .day:disabled { opacity: 0.45; }
    .day .n { font-size: 0.6875rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--gg-text-3); }
    .day .v { font-weight: 800; font-variant-numeric: tabular-nums; font-size: 0.95rem; }
    .day.done { background: var(--gg-accent); border-color: var(--gg-accent); color: var(--gg-accent-ink); }
    .day.done .n { color: var(--gg-accent-ink); opacity: 0.7; }
    .day.today { outline: 2px solid var(--gg-accent); outline-offset: 2px; }
    .day.rest { background: transparent; border-style: dashed; color: var(--gg-text-3); }
    .hero-today { background: var(--gg-accent-soft); border: 1px solid color-mix(in srgb, var(--gg-accent) 35%, transparent); border-radius: var(--gg-radius-lg); }
    .medal { width: 5rem; height: 5rem; border-radius: 50%; display: grid; place-items: center; font-size: 2rem; }
    .medal.locked { background: var(--gg-surface-3); color: var(--gg-text-3); }
    .medal.unlocked { background: var(--gg-accent); color: var(--gg-accent-ink); box-shadow: 0 12px 30px -10px var(--gg-accent); animation: gg-pop 0.5s var(--gg-ease); }
    .celebrate { background: linear-gradient(135deg, var(--gg-accent-soft), var(--gg-sky-soft)); }
  `,
  template: `
    @if (status(); as s) {
      @let c = s.challenge;
      <section class="gg-page-head">
        <div class="container">
          <a routerLink="/challenges" class="small text-3 d-inline-flex align-items-center gap-1 mb-3"><i class="bi bi-arrow-left" aria-hidden="true"></i> All challenges</a>
          <div class="row g-4 align-items-center">
            <div class="col-lg-8">
              <div class="d-flex align-items-center gap-3 mb-3">
                <span class="gg-icon-tile lg" [class]="tile(c.accent)"><i class="bi" [class]="c.icon" aria-hidden="true"></i></span>
                <div class="d-flex flex-wrap gap-2">
                  <gg-difficulty-badge [level]="c.difficulty" />
                  <span class="gg-chip gg-chip-sm">{{ c.durationDays }} days</span>
                  <span class="gg-chip gg-chip-sm text-capitalize">{{ c.category }}</span>
                </div>
              </div>
              <h1 class="display-5 fw-black mb-2">{{ c.name }}</h1>
              <p class="lead text-2 measure mb-4">{{ c.description }}</p>
              <div class="d-flex flex-wrap gap-2">
                @if (s.state === 'not-started') {
                  <button type="button" class="btn btn-primary btn-lg" (click)="join()"><i class="bi bi-flag-fill me-2" aria-hidden="true"></i>Join challenge</button>
                } @else {
                  <button type="button" class="btn btn-ghost" (click)="confirm.set('restart')"><i class="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i>Restart</button>
                  <button type="button" class="btn btn-danger-soft" (click)="confirm.set('leave')"><i class="bi bi-box-arrow-left me-1" aria-hidden="true"></i>Leave</button>
                }
              </div>
            </div>
            <div class="col-lg-4 d-flex justify-content-lg-end">
              <div class="text-center">
                <gg-progress-ring [value]="s.pct" [size]="150" [stroke]="12" [tone]="c.accent" [ariaLabel]="s.pct + '% of training days complete'">
                  <div class="gg-stat-value">{{ s.pct }}%</div>
                  <div class="small text-3">{{ s.completedCount }}/{{ trainingDays() }} days</div>
                </gg-progress-ring>
                @if (s.state === 'active') {
                  <div class="small text-2 mt-2"><i class="bi bi-fire text-ember" aria-hidden="true"></i> {{ streak() }}-day streak</div>
                }
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="container section-sm">
        @if (s.state === 'completed') {
          <div class="gg-card celebrate mb-4 d-flex flex-column flex-md-row align-items-center gap-4" role="status">
            <div class="medal unlocked flex-shrink-0"><i class="bi" [class]="c.badge.icon" aria-hidden="true"></i></div>
            <div class="text-center text-md-start">
              <h2 class="h4 fw-black mb-1">Challenge complete! 🎉</h2>
              <p class="mb-0 text-2">You earned the <strong>{{ c.badge.name }}</strong> badge on {{ s.progress?.completedOn }}. Restart to go again, or pick a new challenge.</p>
            </div>
          </div>
        }

        @if (s.state === 'active') {
          @let t = today();
          <div class="hero-today p-4 mb-4 d-flex flex-column flex-md-row align-items-md-center gap-3 justify-content-between">
            <div>
              <div class="text-label mb-1">Today · Day {{ s.currentDay }} of {{ c.durationDays }}</div>
              <div class="h3 fw-black mb-0">{{ t?.target }}</div>
            </div>
            @if (t && !t.rest) {
              <button type="button" class="btn btn-lg" [class.btn-primary]="!isDone(t.day)" [class.btn-ghost]="isDone(t.day)" (click)="toggle(t)" [attr.aria-pressed]="isDone(t.day)">
                <i class="bi me-2" [class.bi-check-circle-fill]="isDone(t.day)" [class.bi-circle]="!isDone(t.day)" aria-hidden="true"></i>{{ isDone(t.day) ? 'Done — undo' : 'Mark today done' }}
              </button>
            } @else {
              <span class="gg-chip"><i class="bi bi-cup-hot" aria-hidden="true"></i>Rest day — recover well</span>
            }
          </div>
        }

        <div class="row g-4">
          <div class="col-lg-8">
            <div class="gg-card">
              <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h2 class="h5 fw-bold mb-0">Daily plan</h2>
                <span class="small text-3">
                  @if (s.state === 'not-started') { Join to start tracking } @else { Tap a day to toggle it. Past days can be caught up. }
                </span>
              </div>
              <div class="days" role="list">
                @for (d of c.days; track d.day) {
                  @if (d.rest) {
                    <div class="day rest" role="listitem" [class.today]="d.day === s.currentDay">
                      <span class="n">Day {{ d.day }}</span><i class="bi bi-moon" aria-hidden="true"></i><span class="small">Rest</span>
                    </div>
                  } @else {
                    <button type="button" role="listitem" class="day" [class.done]="isDone(d.day)" [class.today]="d.day === s.currentDay"
                            [disabled]="s.state === 'not-started' || d.day > (s.currentDay ?? 0)" (click)="toggle(d)"
                            [attr.aria-pressed]="isDone(d.day)" [attr.aria-label]="'Day ' + d.day + ': ' + d.target + (isDone(d.day) ? ', completed' : '')">
                      <span class="n">Day {{ d.day }}</span>
                      <span class="v">{{ short(d) }}</span>
                      @if (isDone(d.day)) { <i class="bi bi-check-lg" aria-hidden="true"></i> }
                    </button>
                  }
                }
              </div>
            </div>
          </div>
          <div class="col-lg-4 d-flex flex-column gap-4">
            <div class="gg-card text-center">
              <div class="medal mx-auto mb-3" [class.unlocked]="s.state === 'completed'" [class.locked]="s.state !== 'completed'">
                <i class="bi" [class]="s.state === 'completed' ? c.badge.icon : 'bi-lock-fill'" aria-hidden="true"></i>
              </div>
              <div class="text-label">Badge</div>
              <h3 class="h5 fw-bold mb-1">{{ c.badge.name }}</h3>
              <p class="small text-2 mb-0">{{ s.state === 'completed' ? 'Unlocked — nice work!' : 'Complete all ' + trainingDays() + ' training days to unlock.' }}</p>
            </div>
            <div class="gg-card">
              <h3 class="h6 fw-bold mb-3"><i class="bi bi-lightbulb text-accent me-2" aria-hidden="true"></i>Tips</h3>
              <ul class="small text-2 ps-3 mb-0">
                @for (tip of c.tips; track tip) { <li class="mb-2">{{ tip }}</li> }
              </ul>
            </div>
          </div>
        </div>
      </div>

      <gg-modal [title]="confirm() === 'leave' ? 'Leave this challenge?' : 'Restart this challenge?'" [open]="!!confirm()" (openChange)="!$event && confirm.set(null)">
        <p class="text-2">{{ confirm() === 'leave' ? 'Your progress for this challenge will be deleted.' : 'Your progress resets and day 1 starts today.' }}</p>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="btn btn-ghost" (click)="confirm.set(null)">Cancel</button>
          <button type="button" class="btn" [class.btn-danger-soft]="confirm() === 'leave'" [class.btn-primary]="confirm() === 'restart'" (click)="runConfirm()">
            {{ confirm() === 'leave' ? 'Leave' : 'Restart' }}
          </button>
        </div>
      </gg-modal>
    } @else {
      <div class="container section">
        <gg-empty-state icon="bi-flag" title="Challenge not found" message="This challenge doesn't exist or was removed.">
          <a routerLink="/challenges" class="btn btn-primary">Browse challenges</a>
        </gg-empty-state>
      </div>
    }
  `,
})
export class ChallengeDetailPage {
  readonly id = input.required<string>();
  private readonly svc = inject(ChallengeService);
  private readonly toast = inject(ToastService);
  private readonly title = inject(Title);

  protected readonly confirm = signal<ConfirmAction>(null);
  protected readonly status = computed(() => this.svc.status(this.id()));

  constructor() {
    effect(() => {
      const s = this.status();
      if (s) this.title.setTitle(`${s.challenge.name} · GoGym`);
    });
  }
  protected readonly trainingDays = computed(() => this.status()?.challenge.days.filter((d) => !d.rest).length ?? 0);
  protected readonly streak = computed(() => (this.status() ? challengeStreak(this.status()!) : 0));
  protected readonly today = computed(() => (this.status() ? todayEntry(this.status()!) : undefined));
  protected readonly tile = tileClass;

  protected isDone(day: number): boolean {
    return !!this.status()?.progress?.completedDays.includes(day);
  }

  protected short(d: ChallengeDay): string {
    const unit = this.status()?.challenge.unit ?? '';
    if (unit === 'steps') return `${(d.amount / 1000).toFixed(d.amount % 1000 ? 1 : 0)}k`;
    if (unit === 'seconds') return `${d.amount}s`;
    if (unit === 'minutes') return `${d.amount}′`;
    return String(d.amount);
  }

  protected join(): void {
    this.svc.join(this.id());
    this.toast.success('Challenge joined — day 1 starts today!');
  }

  protected toggle(d: ChallengeDay): void {
    const finished = this.svc.toggleDay(this.id(), d.day);
    if (finished) this.toast.success(`🏆 Challenge complete! Badge unlocked: ${this.status()?.challenge.badge.name}`);
  }

  protected runConfirm(): void {
    const action = this.confirm();
    if (action === 'leave') {
      this.svc.leave(this.id());
      this.toast.info('You left the challenge');
    } else if (action === 'restart') {
      this.svc.restart(this.id());
      this.toast.success('Challenge restarted');
    }
    this.confirm.set(null);
  }
}
