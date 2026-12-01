import { Component, DestroyRef, ElementRef, afterNextRender, afterRenderEffect, computed, inject, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import Carousel from 'bootstrap/js/dist/carousel';
import { MUSCLE_GROUPS } from '../../../core/data/taxonomy';
import { MuscleGroup } from '../../../core/models';
import { ExerciseService } from '../../../core/services/exercise.service';
import { WorkoutPlanService } from '../../../core/services/workout-plan.service';
import { ExerciseCardComponent, PlanCardComponent } from '../../../shared/components/cards.components';
import { SectionHeaderComponent } from '../../../shared/components/ui.components';
import { RevealDirective } from '../../../shared/directives/reveal.directive';

/** Popular workout programs — Bootstrap carousel, 4 / 2 / 1 cards per slide by breakpoint. */
@Component({
  selector: 'gg-home-programs',
  imports: [RouterLink, PlanCardComponent, SectionHeaderComponent, RevealDirective],
  styles: `
    /* Room for card shadows inside the carousel's overflow clip. */
    .carousel-inner { padding: 0.75rem; margin: -0.75rem; width: calc(100% + 1.5rem); }
    .dots { display: flex; gap: 0.5rem; }
    .dot { width: 0.6rem; height: 0.6rem; padding: 0; border: 0; border-radius: 50rem; background: var(--gg-border); transition: width 0.25s var(--gg-ease), background 0.25s; }
    .dot.active { width: 1.75rem; background: var(--gg-accent); }
    .dot:focus-visible { outline: 2px solid var(--gg-accent); outline-offset: 2px; }
  `,
  template: `
    <section class="section bg-surface border-top border-bottom border-soft">
      <div class="container">
        <gg-section-header eyebrow="Popular programs" title="Plans people actually finish" subtitle="Structured weekly schedules with sets, reps, rest and recovery guidance baked in.">
          <a routerLink="/plans" class="btn btn-ghost">All plans <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
        </gg-section-header>
        <div #carouselEl class="carousel slide" ggReveal role="region" aria-roledescription="carousel" aria-label="Popular workout plans">
          <div class="carousel-inner">
            @for (group of slides(); track perSlide() + ':' + $index; let i = $index) {
              <div class="carousel-item" [class.active]="i === 0" role="group" aria-roledescription="slide" [attr.aria-label]="i + 1 + ' of ' + slides().length">
                <div class="row g-4">
                  @for (p of group; track p.id) {
                    <div class="col-12 col-md-6 col-xl-3"><gg-plan-card [plan]="p" /></div>
                  }
                </div>
              </div>
            }
          </div>
          @if (slides().length > 1) {
            <div class="d-flex align-items-center justify-content-center gap-3 mt-4">
              <button type="button" class="btn btn-ghost btn-icon" (click)="carousel?.prev()" aria-label="Previous plans"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
              <div class="dots">
                @for (g of slides(); track $index; let i = $index) {
                  <button type="button" class="dot" [class.active]="current() === i" [attr.aria-current]="current() === i" [attr.aria-label]="'Show slide ' + (i + 1)" (click)="carousel?.to(i)"></button>
                }
              </div>
              <button type="button" class="btn btn-ghost btn-icon" (click)="carousel?.next()" aria-label="Next plans"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class ProgramsSection {
  private readonly plans = inject(WorkoutPlanService);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('carouselEl');
  protected carousel?: Carousel;

  protected readonly popular = computed(() => this.plans.popular().slice(0, 8));
  protected readonly perSlide = signal(4);
  protected readonly slides = computed(() => {
    const list = this.popular();
    const n = this.perSlide();
    return Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));
  });
  protected readonly current = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // Match Bootstrap's md / xl breakpoints used by the card columns.
      const xl = matchMedia('(min-width: 1200px)');
      const md = matchMedia('(min-width: 768px)');
      const update = () => this.perSlide.set(xl.matches ? 4 : md.matches ? 2 : 1);
      update();
      xl.addEventListener('change', update);
      md.addEventListener('change', update);

      const el = this.host().nativeElement;
      const onSlide = (e: Event) => this.current.set((e as Event & { to: number }).to);
      el.addEventListener('slide.bs.carousel', onSlide);

      destroyRef.onDestroy(() => {
        xl.removeEventListener('change', update);
        md.removeEventListener('change', update);
        el.removeEventListener('slide.bs.carousel', onSlide);
        this.carousel?.dispose();
      });
    });

    // Slides are re-created when the per-slide count changes, so restart the carousel on the new DOM.
    afterRenderEffect(() => {
      this.slides();
      this.carousel?.dispose();
      this.carousel = new Carousel(this.host().nativeElement, { interval: false, touch: true, keyboard: true, wrap: true });
      untracked(() => this.current.set(0));
    });
  }
}

/** Featured exercises with a muscle-group switcher. */
@Component({
  selector: 'gg-home-exercises',
  imports: [RouterLink, ExerciseCardComponent, SectionHeaderComponent, RevealDirective],
  template: `
    <section class="section">
      <div class="container">
        <gg-section-header eyebrow="Exercise library" title="See every rep before you do it" subtitle="Animated demonstrations highlight the target muscle, with step-by-step cues, common mistakes and safety tips.">
          <a routerLink="/exercises" class="btn btn-ghost">Explore the library <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
        </gg-section-header>
        <div class="gg-chip-row-scroll mb-4" role="group" aria-label="Filter by muscle group">
          <button type="button" class="gg-chip" [attr.aria-pressed]="muscle() === null" (click)="muscle.set(null)">Most popular</button>
          @for (m of muscles; track m.id) {
            <button type="button" class="gg-chip" [attr.aria-pressed]="muscle() === m.id" (click)="muscle.set(m.id)"><i class="bi" [class]="m.icon" aria-hidden="true"></i>{{ m.label }}</button>
          }
        </div>
        <div class="row g-3 g-md-4">
          @for (e of featured(); track e.id; let i = $index) {
            <div class="col-6 col-lg-3" ggReveal [revealDelay]="i * 60"><gg-exercise-card [exercise]="e" /></div>
          }
        </div>
        @if (muscle()) {
          <div class="text-center mt-4">
            <a routerLink="/exercises" [queryParams]="{ muscle: muscle() }" class="btn btn-ghost">All {{ muscleLabel() }} exercises</a>
          </div>
        }
      </div>
    </section>
  `,
})
export class ExercisesSection {
  private readonly exercises = inject(ExerciseService);
  protected readonly muscles = MUSCLE_GROUPS;
  protected readonly muscle = signal<MuscleGroup | null>(null);
  protected readonly muscleLabel = computed(() => MUSCLE_GROUPS.find((m) => m.id === this.muscle())?.label.toLowerCase() ?? '');
  protected readonly featured = computed(() => this.exercises.query({ muscle: this.muscle() ?? 'all', sort: 'popular' }).slice(0, 8));
}
