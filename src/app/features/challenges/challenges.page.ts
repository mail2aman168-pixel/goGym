import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Challenge } from '../../core/models';
import { ChallengeService, ChallengeStatus } from '../../core/services/challenge.service';
import { ToastService } from '../../core/services/toast.service';
import { DifficultyBadgeComponent, EmptyStateComponent, PageHeaderComponent, ProgressRingComponent, SectionHeaderComponent } from '../../shared/components/ui.components';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { CHALLENGE_CATEGORIES, challengeStreak, tileClass, todayEntry } from './challenge-utils';

@Component({
  selector: 'gg-challenges-page',
  imports: [RouterLink, PageHeaderComponent, SectionHeaderComponent, ProgressRingComponent, DifficultyBadgeComponent, EmptyStateComponent, RevealDirective],
  styles: `
    .badge-shelf { display: flex; gap: 1rem; overflow-x: auto; padding-bottom: 0.25rem; }
    .badge-item { flex: 0 0 auto; width: 7.5rem; text-align: center; }
    .medal { width: 4rem; height: 4rem; margin: 0 auto 0.5rem; border-radius: 50%; display: grid; place-items: center; font-size: 1.6rem; background: var(--gg-accent); color: var(--gg-accent-ink); box-shadow: 0 10px 24px -10px var(--gg-accent); }
    .today-card.done { border-color: color-mix(in srgb, var(--gg-accent) 60%, transparent); }
  `,
  template: `
    <gg-page-header eyebrow="Challenges" title="Push your limits" subtitle="Join a challenge, hit the daily target and earn badges. Progress is saved on this device.">
      <div class="d-flex gap-3">
        <div class="text-center"><div class="gg-stat-value">{{ svc.active().length }}</div><div class="text-label">Active</div></div>
        <div class="text-center"><div class="gg-stat-value">{{ svc.completed().length }}</div><div class="text-label">Completed</div></div>
      </div>
    </gg-page-header>

    <div class="container section-sm">
      @if (svc.active().length) {
        <gg-section-header eyebrow="Today" title="Your daily targets" />
        <div class="row g-3 mb-5">
          @for (s of svc.active(); track s.challenge.id) {
            @let t = today(s);
            @let done = !!(s.currentDay && s.progress?.completedDays?.includes(s.currentDay));
            <div class="col-md-6 col-xl-4">
              <div class="gg-card today-card h-100 d-flex gap-3 align-items-center" [class.done]="done">
                <gg-progress-ring [value]="s.pct" [size]="72" [stroke]="7" [tone]="s.challenge.accent" [ariaLabel]="s.pct + '% complete'">
                  <span class="fw-bold small tabular">{{ s.pct }}%</span>
                </gg-progress-ring>
                <div class="min-w-0 flex-grow-1">
                  <a class="fw-bold text-body d-block text-truncate" [routerLink]="['/challenges', s.challenge.id]">{{ s.challenge.name }}</a>
                  <div class="small text-3">Day {{ s.currentDay }} of {{ s.challenge.durationDays }} · {{ streak(s) }}-day streak</div>
                  <div class="fw-semibold mt-1" [class.text-3]="t?.rest">{{ t?.target ?? '—' }}</div>
                </div>
                @if (t && !t.rest) {
                  <button type="button" class="btn btn-icon flex-shrink-0" [class.btn-primary]="done" [class.btn-ghost]="!done" (click)="toggleToday(s)"
                          [attr.aria-pressed]="done" [attr.aria-label]="(done ? 'Mark not done: ' : 'Mark done: ') + t.target">
                    <i class="bi" [class.bi-check-lg]="done" [class.bi-circle]="!done" aria-hidden="true"></i>
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }

      <gg-section-header eyebrow="Browse" title="All challenges">
        <div class="gg-chip-row-scroll" role="group" aria-label="Filter by category">
          @for (c of categories; track c.id) {
            <button type="button" class="gg-chip" [attr.aria-pressed]="category() === c.id" (click)="category.set(c.id)"><i class="bi" [class]="c.icon" aria-hidden="true"></i>{{ c.label }}</button>
          }
        </div>
      </gg-section-header>

      <div class="row g-4">
        @for (s of filtered(); track s.challenge.id; let i = $index) {
          @let c = s.challenge;
          <div class="col-sm-6 col-lg-4" ggReveal [revealDelay]="(i % 3) * 60">
            <article class="gg-card gg-card-hover h-100 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start mb-3">
                <span class="gg-icon-tile lg" [class]="tile(c.accent)"><i class="bi" [class]="c.icon" aria-hidden="true"></i></span>
                @if (s.state !== 'not-started') {
                  <gg-progress-ring [value]="s.pct" [size]="56" [stroke]="6" [tone]="c.accent" [ariaLabel]="s.pct + '% complete'"><span class="small fw-bold">{{ s.pct }}%</span></gg-progress-ring>
                }
              </div>
              <h3 class="h5 fw-bold mb-1"><a class="gg-card-link" [routerLink]="['/challenges', c.id]">{{ c.name }}</a></h3>
              <p class="small text-2 mb-3">{{ c.tagline }}</p>
              <div class="d-flex flex-wrap gap-2 mb-3">
                <gg-difficulty-badge [level]="c.difficulty" />
                <span class="gg-chip gg-chip-sm"><i class="bi bi-calendar3" aria-hidden="true"></i>{{ c.durationDays }} days</span>
                <span class="gg-chip gg-chip-sm"><i class="bi bi-rulers" aria-hidden="true"></i>{{ c.unit }}</span>
              </div>
              <div class="mt-auto d-flex align-items-center justify-content-between gap-2">
                <span class="small text-3">
                  @switch (s.state) {
                    @case ('completed') { <i class="bi bi-patch-check-fill text-accent" aria-hidden="true"></i> Completed }
                    @case ('active') { Day {{ s.currentDay }} · {{ s.completedCount }} done }
                    @default { <i class="bi" [class]="c.badge.icon" aria-hidden="true"></i> {{ c.badge.name }} badge }
                  }
                </span>
                @if (s.state === 'not-started') {
                  <button type="button" class="btn btn-primary btn-sm gg-above-link" (click)="join(c)">Join</button>
                } @else {
                  <a class="btn btn-ghost btn-sm gg-above-link" [routerLink]="['/challenges', c.id]">{{ s.state === 'completed' ? 'View' : 'Continue' }}</a>
                }
              </div>
            </article>
          </div>
        } @empty {
          <div class="col-12"><gg-empty-state icon="bi-flag" title="No challenges in this category" /></div>
        }
      </div>

      <div class="mt-5">
        <gg-section-header eyebrow="Achievements" title="Badges earned" />
        @if (svc.earnedBadges().length) {
          <div class="badge-shelf" role="list">
            @for (b of svc.earnedBadges(); track b.challengeId) {
              <div class="badge-item" role="listitem">
                <div class="medal"><i class="bi" [class]="b.icon" aria-hidden="true"></i></div>
                <div class="fw-bold small">{{ b.name }}</div>
                @if (b.earnedOn) { <div class="text-3 small">{{ b.earnedOn }}</div> }
              </div>
            }
          </div>
        } @else {
          <gg-empty-state icon="bi-award" title="No badges yet" message="Complete every training day of a challenge to unlock its badge." />
        }
      </div>
    </div>
  `,
})
export class ChallengesPage {
  protected readonly svc = inject(ChallengeService);
  private readonly toast = inject(ToastService);
  protected readonly categories = CHALLENGE_CATEGORIES;
  protected readonly category = signal<Challenge['category'] | 'all'>('all');
  protected readonly filtered = computed(() => this.svc.statuses().filter((s) => this.category() === 'all' || s.challenge.category === this.category()));
  protected readonly tile = tileClass;
  protected readonly today = todayEntry;
  protected readonly streak = challengeStreak;

  protected join(c: Challenge): void {
    this.svc.join(c.id);
    this.toast.success(`Joined ${c.name} — day 1 starts today!`);
  }

  protected toggleToday(s: ChallengeStatus): void {
    if (!s.currentDay) return;
    const finished = this.svc.toggleDay(s.challenge.id, s.currentDay);
    if (finished) this.toast.success(`🏆 Challenge complete! You earned “${s.challenge.badge.name}”.`);
  }
}
