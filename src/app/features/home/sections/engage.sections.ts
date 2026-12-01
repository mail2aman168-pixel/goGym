import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { startWith } from 'rxjs';
import { ChallengeService } from '../../../core/services/challenge.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { TrackerService } from '../../../core/services/tracker.service';
import { bmi, bmiCategory } from '../../../core/utils/fitness-math';
import { CALCULATOR_LINKS } from '../../../layout/nav.config';
import { BarChartComponent, ChartPoint } from '../../../shared/components/charts.components';
import { DifficultyBadgeComponent, ProgressRingComponent, SectionHeaderComponent } from '../../../shared/components/ui.components';
import { RevealDirective } from '../../../shared/directives/reveal.directive';
import { DurationPipe } from '../../../shared/pipes/pipes';

/** Weekly fitness challenges preview. */
@Component({
  selector: 'gg-home-challenges',
  imports: [RouterLink, SectionHeaderComponent, ProgressRingComponent, DifficultyBadgeComponent, RevealDirective],
  template: `
    @if (featured().length) {
      <section class="section-sm">
        <div class="container">
          <gg-section-header eyebrow="Challenges" title="This week's challenges" subtitle="Daily targets, check-offs and badges. Join one and build momentum.">
            <a routerLink="/challenges" class="btn btn-ghost">All challenges <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
          </gg-section-header>
          <div class="row g-4">
            @for (s of featured(); track s.challenge.id; let i = $index) {
              <div class="col-md-6 col-lg-4" ggReveal [revealDelay]="i * 80">
                <article class="gg-card gg-card-hover h-100 d-flex flex-column">
                  <div class="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <span class="gg-icon-tile lg" [class]="s.challenge.accent === 'lime' ? '' : s.challenge.accent"><i class="bi" [class]="s.challenge.icon" aria-hidden="true"></i></span>
                    @if (s.progress) {
                      <gg-progress-ring [value]="s.pct" [size]="56" [stroke]="6" [ariaLabel]="s.pct + '% complete'"><span class="small fw-bold">{{ s.pct }}%</span></gg-progress-ring>
                    } @else {
                      <gg-difficulty-badge [level]="s.challenge.difficulty" />
                    }
                  </div>
                  <h3 class="h5 fw-black mb-1"><a class="gg-card-link" [routerLink]="['/challenges', s.challenge.id]">{{ s.challenge.name }}</a></h3>
                  <p class="small text-2 flex-grow-1">{{ s.challenge.tagline }}</p>
                  <div class="d-flex justify-content-between align-items-center small">
                    <span class="text-3"><i class="bi bi-calendar3 me-1" aria-hidden="true"></i>{{ s.challenge.durationDays }} days</span>
                    @if (s.state === 'active' && s.currentDay) {
                      <span class="fw-semibold">Day {{ s.currentDay }}: {{ todayTarget(s.challenge.id) }}</span>
                    } @else if (s.state === 'completed') {
                      <span class="fw-semibold text-accent"><i class="bi bi-award-fill me-1" aria-hidden="true"></i>{{ s.challenge.badge.name }}</span>
                    } @else {
                      <button type="button" class="btn btn-primary btn-sm gg-above-link" (click)="join(s.challenge.id, s.challenge.name)">Join</button>
                    }
                  </div>
                </article>
              </div>
            }
          </div>
        </div>
      </section>
    }
  `,
})
export class ChallengesSection {
  private readonly challenges = inject(ChallengeService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly featured = computed(() => {
    const all = this.challenges.statuses();
    const active = all.filter((s) => s.state === 'active');
    return [...active, ...all.filter((s) => s.state !== 'active')].slice(0, 3);
  });

  protected todayTarget(id: string): string {
    const s = this.challenges.status(id);
    return s?.challenge.days.find((d) => d.day === s.currentDay)?.target ?? '';
  }

  protected join(id: string, name: string): void {
    this.challenges.join(id);
    this.toast.success(`You joined ${name}. Day 1 starts today!`, { label: 'Open', run: () => this.router.navigate(['/challenges', id]) });
  }
}

/** Quick BMI calculator + shortcuts to all calculators. */
@Component({
  selector: 'gg-home-tools',
  imports: [RouterLink, ReactiveFormsModule, SectionHeaderComponent, RevealDirective],
  styles: `
    .scale { position: relative; height: 0.6rem; border-radius: 1rem; background: linear-gradient(90deg, var(--gg-sky) 0 18%, var(--gg-accent) 18% 46%, var(--gg-warn) 46% 70%, var(--gg-ember) 70%); }
    .marker { position: absolute; top: 50%; width: 1.1rem; height: 1.1rem; border-radius: 50%; background: var(--gg-surface); border: 3px solid var(--gg-text); transform: translate(-50%, -50%); transition: left 0.5s var(--gg-ease); }
    .tile { display: flex; align-items: center; gap: 0.75rem; padding: 0.85rem; border-radius: 1rem; border: 1px solid var(--gg-border); background: var(--gg-surface); text-decoration: none; color: var(--gg-text); height: 100%; transition: all 0.2s var(--gg-ease); }
    .tile:hover { border-color: var(--gg-accent); text-decoration: none; color: var(--gg-text); transform: translateY(-2px); }
  `,
  template: `
    <section class="section">
      <div class="container">
        <gg-section-header eyebrow="Fitness calculators" title="Know your numbers" subtitle="BMI, calories, macros, body fat and more — instant, explained, and honest about their limits." />
        <div class="row g-4">
          <div class="col-lg-5" ggReveal>
            <form class="gg-card h-100" [formGroup]="form" (ngSubmit)="saveToProfile()" novalidate>
              <h3 class="h5 fw-bold mb-3"><i class="bi bi-speedometer2 me-2 text-accent" aria-hidden="true"></i>Quick BMI check</h3>
              <div class="row g-3">
                <div class="col-6">
                  <label class="form-label" for="qb-h">Height (cm)</label>
                  <input id="qb-h" type="number" inputmode="decimal" class="form-control" formControlName="height" [class.is-invalid]="form.controls.height.invalid && form.controls.height.touched" aria-describedby="qb-h-err" />
                  <div id="qb-h-err" class="invalid-feedback">Enter 120–230 cm.</div>
                </div>
                <div class="col-6">
                  <label class="form-label" for="qb-w">Weight (kg)</label>
                  <input id="qb-w" type="number" inputmode="decimal" class="form-control" formControlName="weight" [class.is-invalid]="form.controls.weight.invalid && form.controls.weight.touched" aria-describedby="qb-w-err" />
                  <div id="qb-w-err" class="invalid-feedback">Enter 30–300 kg.</div>
                </div>
              </div>
              <div class="mt-4" aria-live="polite">
                @if (result(); as r) {
                  <div class="d-flex align-items-end justify-content-between mb-2">
                    <div><span class="gg-stat-value">{{ r.value }}</span> <span class="text-3 small">BMI</span></div>
                    <span class="gg-chip gg-chip-sm" [class]="r.chip">{{ r.label }}</span>
                  </div>
                  <div class="scale mb-3" role="img" [attr.aria-label]="'BMI ' + r.value + ', ' + r.label"><span class="marker" [style.left.%]="r.pos"></span></div>
                  <div class="d-flex justify-content-between small text-3 mb-3"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>
                } @else {
                  <p class="text-3 small mb-3">Enter your height and weight to see your BMI instantly.</p>
                }
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="submit" class="btn btn-ghost btn-sm" [disabled]="form.invalid">Save to my profile</button>
                <a routerLink="/calculators/bmi" class="btn btn-sm btn-link">Full BMI calculator</a>
              </div>
              <p class="gg-disclaimer mt-3 mb-0">BMI is a screening tool and doesn't account for muscle mass, age or body composition.</p>
            </form>
          </div>
          <div class="col-lg-7">
            <div class="row g-3">
              @for (c of calculators; track c.path; let i = $index) {
                <div class="col-sm-6" ggReveal [revealDelay]="i * 40">
                  <a class="tile" [routerLink]="c.path">
                    <span class="gg-icon-tile sm" [class.sky]="i % 3 === 1" [class.ember]="i % 3 === 2"><i class="bi" [class]="c.icon" aria-hidden="true"></i></span>
                    <span class="min-w-0"><span class="d-block fw-semibold">{{ c.label }}</span><span class="small text-3">{{ c.description }}</span></span>
                    <i class="bi bi-arrow-up-right ms-auto text-3" aria-hidden="true"></i>
                  </a>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ToolsSection {
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);
  protected readonly calculators = CALCULATOR_LINKS;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    height: [this.profile.profile().heightCm ?? (null as unknown as number), [Validators.required, Validators.min(120), Validators.max(230)]],
    weight: [this.profile.profile().weightKg ?? (null as unknown as number), [Validators.required, Validators.min(30), Validators.max(300)]],
  });
  private readonly value = toSignal(this.form.valueChanges.pipe(startWith(this.form.getRawValue())), { initialValue: this.form.getRawValue() });

  protected readonly result = computed(() => {
    const v = this.value();
    if (this.form.invalid || !v.height || !v.weight) return null;
    const value = bmi(v.weight, v.height);
    const cat = bmiCategory(value);
    const meta = { underweight: ['Underweight', 'gg-chip-sky'], normal: ['Healthy range', 'gg-chip-accent'], overweight: ['Overweight', 'gg-chip-violet'], obese: ['Obese', 'gg-chip-ember'] }[cat];
    return { value, label: meta[0], chip: meta[1], pos: Math.max(0, Math.min(100, ((value - 15) / 25) * 100)) };
  });

  protected saveToProfile(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.profile.update({ heightCm: v.height, weightKg: v.weight });
    this.toast.success('Height and weight saved to your profile');
  }
}

/** Progress preview: real data when available, otherwise a clearly-labelled example. */
@Component({
  selector: 'gg-home-progress',
  imports: [RouterLink, BarChartComponent, ProgressRingComponent, DurationPipe, RevealDirective],
  styles: `
    .panel { border-radius: var(--gg-radius-xl); background: var(--gg-surface); border: 1px solid var(--gg-border); box-shadow: var(--gg-shadow); padding: clamp(1.25rem, 3vw, 2rem); }
    .feature { display: flex; gap: 0.9rem; align-items: flex-start; }
  `,
  template: `
    <section class="section bg-surface-2 border-top border-bottom border-soft">
      <div class="container">
        <div class="row g-5 align-items-center">
          <div class="col-lg-5" ggReveal>
            <span class="eyebrow mb-3">Progress tracking</span>
            <h2 class="display-6 fw-black mb-3">Watch the work add up.</h2>
            <p class="text-2 mb-4">Every finished session updates your streak, weekly activity, volume and personal records automatically. Log body weight, measurements and progress photos to see the full picture.</p>
            <div class="d-grid gap-3 mb-4">
              @for (f of features; track f.title) {
                <div class="feature">
                  <span class="gg-icon-tile sm" [class]="f.tone"><i class="bi" [class]="f.icon" aria-hidden="true"></i></span>
                  <div><div class="fw-bold">{{ f.title }}</div><div class="small text-2">{{ f.text }}</div></div>
                </div>
              }
            </div>
            <div class="d-flex flex-wrap gap-2">
              <a routerLink="/dashboard" class="btn btn-primary">Open dashboard</a>
              <a routerLink="/progress" class="btn btn-ghost">Track progress</a>
            </div>
          </div>
          <div class="col-lg-7" ggReveal [revealDelay]="120">
            <div class="panel">
              <div class="d-flex justify-content-between align-items-start mb-4 gap-3">
                <div>
                  <div class="text-label">{{ hasData() ? 'Your week' : 'Example week' }}</div>
                  <div class="h4 fw-black mb-0">{{ hasData() ? (weekMinutes() + ' active minutes') : '214 active minutes' }}</div>
                </div>
                @if (!hasData()) {
                  <span class="gg-chip gg-chip-sm"><i class="bi bi-eye" aria-hidden="true"></i>Preview with example data</span>
                }
              </div>
              <gg-bar-chart [data]="chart()" unit="min" [height]="190" [highlightIndex]="todayIndex()" ariaLabel="Active minutes per day this week" />
              <div class="row g-3 mt-2">
                <div class="col-4 text-center">
                  <gg-progress-ring [value]="hasData() ? weeklyPct() : 75" [size]="84" [stroke]="8"><span class="fw-bold">{{ hasData() ? tracker.thisWeekCount() : 3 }}/{{ hasData() ? target() : 4 }}</span></gg-progress-ring>
                  <div class="small text-3 mt-1">Weekly goal</div>
                </div>
                <div class="col-4 text-center">
                  <div class="gg-stat-value mt-3">{{ hasData() ? tracker.streak() : 9 }}<span class="fs-6 text-3"> days</span></div>
                  <div class="small text-3 mt-2">Streak</div>
                </div>
                <div class="col-4 text-center">
                  <div class="gg-stat-value mt-3">{{ hasData() ? (tracker.totalDurationSec() | duration) : '18h 40m' }}</div>
                  <div class="small text-3 mt-2">Total time</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ProgressPreviewSection {
  protected readonly tracker = inject(TrackerService);
  private readonly profile = inject(ProfileService);

  protected readonly features = [
    { icon: 'bi-fire', title: 'Streaks & consistency', text: 'Planned rest days never break your streak.', tone: 'ember' },
    { icon: 'bi-trophy', title: 'Automatic personal records', text: 'Estimated 1RM per lift, detected when you finish a session.', tone: '' },
    { icon: 'bi-graph-up', title: 'Body & strength trends', text: 'Weight, measurements and strength charts over time.', tone: 'sky' },
  ];

  protected readonly hasData = computed(() => this.tracker.totalWorkouts() > 0);
  protected readonly todayIndex = computed(() => this.tracker.thisWeek().findIndex((d) => d.isToday));
  protected readonly weekMinutes = computed(() => this.tracker.thisWeek().reduce((t, d) => t + d.minutes, 0));
  protected readonly target = computed(() => this.profile.profile().weeklyTarget);
  protected readonly weeklyPct = computed(() => Math.round((this.tracker.thisWeekCount() / Math.max(1, this.target())) * 100));

  private readonly example = [52, 0, 61, 0, 48, 53, 0];
  protected readonly chart = computed<ChartPoint[]>(() =>
    this.tracker.thisWeek().map((d, i) => ({ label: d.label, value: this.hasData() ? d.minutes : this.example[i], detail: this.hasData() ? `${d.sessions} session(s)` : 'Example data' })),
  );
}
