import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DIFFICULTIES, FITNESS_GOALS } from '../../../core/data/taxonomy';
import { Difficulty, FitnessGoal } from '../../../core/models';
import { ProfileService } from '../../../core/services/profile.service';
import { WorkoutPlanService } from '../../../core/services/workout-plan.service';
import { PlanCardComponent } from '../../../shared/components/cards.components';
import { SectionHeaderComponent } from '../../../shared/components/ui.components';
import { RevealDirective } from '../../../shared/directives/reveal.directive';

/** Goal + experience picker that immediately recommends matching plans (saved to the local profile). */
@Component({
  selector: 'gg-home-personalize',
  imports: [RouterLink, PlanCardComponent, SectionHeaderComponent, RevealDirective],
  styles: `
    .goal { position: relative; text-align: left; width: 100%; height: 100%; padding: 1rem; border-radius: var(--gg-radius-lg); border: 1px solid var(--gg-border); background: var(--gg-surface); color: var(--gg-text); transition: all 0.2s var(--gg-ease); cursor: pointer; }
    .goal:hover { border-color: var(--gg-text-3); transform: translateY(-2px); }
    .goal[aria-pressed='true'] { border-color: var(--gg-accent); background: var(--gg-accent-soft); box-shadow: inset 0 0 0 1px var(--gg-accent); }
    .goal[aria-pressed='true'] .check { opacity: 1; transform: scale(1); }
    .check { position: absolute; top: 0.75rem; right: 0.75rem; width: 1.4rem; height: 1.4rem; border-radius: 50%; display: grid; place-items: center; background: var(--gg-accent); color: var(--gg-accent-ink); font-size: 0.8rem; opacity: 0; transform: scale(0.6); transition: all 0.2s var(--gg-ease); }
    .level-card { border-radius: var(--gg-radius-lg); padding: 1.25rem; border: 1px solid var(--gg-border); background: var(--gg-surface); text-decoration: none; color: var(--gg-text); display: block; height: 100%; transition: all 0.2s var(--gg-ease); }
    .level-card:hover { text-decoration: none; color: var(--gg-text); transform: translateY(-3px); box-shadow: var(--gg-shadow-lg); }
    .bars { display: flex; align-items: flex-end; gap: 3px; height: 1.4rem; }
    .bars span { width: 0.4rem; border-radius: 2px; background: var(--gg-surface-3); }
    .bars span.on { background: var(--gg-accent); }
  `,
  template: `
    <section class="section" id="goals">
      <div class="container">
        <gg-section-header eyebrow="Start here" title="What are you training for?" subtitle="Pick a goal and your experience level — we'll match you with plans built for exactly that. Your choice is saved to your profile on this device." />

        <div class="row g-3 mb-4" role="group" aria-label="Fitness goal" ggReveal>
          @for (g of goals; track g.id) {
            <div class="col-6 col-md-4 col-xl">
              <button type="button" class="goal" [attr.aria-pressed]="goal() === g.id" (click)="setGoal(g.id)">
                <span class="check" aria-hidden="true"><i class="bi bi-check-lg"></i></span>
                <span class="gg-icon-tile sm mb-2"><i class="bi" [class]="g.icon" aria-hidden="true"></i></span>
                <span class="d-block fw-bold">{{ g.label }}</span>
                <span class="d-block small text-3 lh-sm mt-1">{{ g.description }}</span>
              </button>
            </div>
          }
        </div>

        <div class="d-flex flex-wrap align-items-center gap-3 mb-4">
          <span class="fw-semibold">Experience</span>
          <div class="gg-segment" role="group" aria-label="Experience level">
            @for (l of levels; track l.id) {
              <button type="button" [attr.aria-pressed]="level() === l.id" (click)="setLevel(l.id)">{{ l.label }}</button>
            }
          </div>
        </div>

        @if (recommended().length) {
          <div class="row g-4">
            @for (p of recommended(); track p.id; let i = $index) {
              <div class="col-md-6 col-lg-4" ggReveal [revealDelay]="i * 80"><gg-plan-card [plan]="p" /></div>
            }
          </div>
          <div class="mt-4">
            <a routerLink="/plans" [queryParams]="{ level: level(), goal: goal() }" class="btn btn-ghost">See all matching plans <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
          </div>
        }

        <h3 class="h4 fw-black mt-5 mb-3">Train at your level</h3>
        <div class="row g-3">
          @for (l of levels; track l.id) {
            <div class="col-md-4" ggReveal>
              <a class="level-card" routerLink="/plans" [queryParams]="{ level: l.id }">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <span class="bars" aria-hidden="true">
                    @for (b of [1, 2, 3]; track b) {
                      <span [class.on]="b <= l.level" [style.height.%]="b * 33"></span>
                    }
                  </span>
                  <span class="small text-3">{{ countFor(l.id) }} plans</span>
                </div>
                <div class="h5 fw-black mb-1">{{ l.label }}</div>
                <p class="small text-2 mb-3">{{ l.description }}</p>
                <span class="small fw-bold text-accent">{{ daysFor(l.id) }} days/week options <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
              </a>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class PersonalizeSection {
  private readonly profile = inject(ProfileService);
  private readonly plans = inject(WorkoutPlanService);

  protected readonly goals = FITNESS_GOALS;
  protected readonly levels = DIFFICULTIES;
  protected readonly goal = computed(() => this.profile.profile().goal);
  protected readonly level = computed(() => this.profile.profile().level);

  protected readonly recommended = computed(() => {
    const all = this.plans.popular();
    const exact = all.filter((p) => p.level === this.level() && p.goals.includes(this.goal()));
    const byLevel = all.filter((p) => p.level === this.level() && !exact.includes(p));
    return [...exact, ...byLevel].slice(0, 3);
  });

  protected setGoal(goal: FitnessGoal): void {
    this.profile.update({ goal });
  }

  protected setLevel(level: Difficulty): void {
    this.profile.update({ level });
  }

  protected countFor(level: Difficulty): number {
    return this.plans.all().filter((p) => p.level === level).length;
  }

  protected daysFor(level: Difficulty): string {
    return { beginner: '3–5', intermediate: '4–6', advanced: '5–6' }[level];
  }
}
