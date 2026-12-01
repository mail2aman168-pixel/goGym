import { Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../../core/services/content.service';
import { NutritionService } from '../../../core/services/nutrition.service';
import { StorageService } from '../../../core/services/storage.service';
import { ToastService } from '../../../core/services/toast.service';
import { formatShortDate } from '../../../core/utils/date.utils';
import { SectionHeaderComponent } from '../../../shared/components/ui.components';
import { RevealDirective } from '../../../shared/directives/reveal.directive';

/** Nutrition & diet teaser with real meal plans from the catalog. */
@Component({
  selector: 'gg-home-nutrition',
  imports: [RouterLink, SectionHeaderComponent, RevealDirective],
  styles: `
    .macro { display: flex; height: 0.55rem; border-radius: 1rem; overflow: hidden; gap: 2px; }
    .macro span:nth-child(1) { background: var(--gg-series-1); }
    .macro span:nth-child(2) { background: var(--gg-series-2); }
    .macro span:nth-child(3) { background: var(--gg-series-3); }
    .key { display: inline-block; width: 0.6rem; height: 0.6rem; border-radius: 2px; margin-right: 0.3rem; }
  `,
  template: `
    <section class="section">
      <div class="container">
        <gg-section-header eyebrow="Nutrition & diet" title="Fuel that matches your training" subtitle="Weight-loss, muscle-building and maintenance meal plans — vegetarian, non-vegetarian and Indian options with full macros.">
          <a routerLink="/nutrition" class="btn btn-ghost">All meal plans <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
        </gg-section-header>
        <div class="gg-chip-row mb-4">
          @for (g of quick; track g.label) {
            <a class="gg-chip" routerLink="/nutrition" [queryParams]="g.query"><i class="bi" [class]="g.icon" aria-hidden="true"></i>{{ g.label }}</a>
          }
        </div>
        <div class="row g-4">
          @for (p of plans(); track p.id; let i = $index) {
            <div class="col-md-6 col-lg-4" ggReveal [revealDelay]="i * 80">
              <article class="gg-card gg-card-hover h-100 d-flex flex-column">
                <div class="d-flex gap-2 mb-3 flex-wrap">
                  <span class="gg-chip gg-chip-sm gg-chip-accent">{{ goalLabel(p.goal) }}</span>
                  <span class="gg-chip gg-chip-sm">{{ p.diet }}</span>
                  @if (p.cuisine === 'indian') { <span class="gg-chip gg-chip-sm gg-chip-ember">Indian</span> }
                </div>
                <h3 class="h5 fw-black mb-1"><a class="gg-card-link" [routerLink]="['/nutrition', p.id]">{{ p.name }}</a></h3>
                <p class="small text-2 flex-grow-1">{{ p.description }}</p>
                <div class="d-flex align-items-end justify-content-between mb-2">
                  <span><span class="gg-stat-value">{{ p.totals.calories }}</span> <span class="small text-3">kcal/day</span></span>
                  <span class="small text-3">{{ p.meals.length }} meals</span>
                </div>
                <div class="macro mb-2" role="img" [attr.aria-label]="'Protein ' + p.totals.protein + 'g, carbs ' + p.totals.carbs + 'g, fat ' + p.totals.fat + 'g'">
                  <span [style.flex]="p.totals.protein * 4"></span><span [style.flex]="p.totals.carbs * 4"></span><span [style.flex]="p.totals.fat * 9"></span>
                </div>
                <div class="d-flex gap-3 small text-2">
                  <span><span class="key" [style.background]="'var(--gg-series-1)'"></span>P {{ p.totals.protein }}g</span>
                  <span><span class="key" [style.background]="'var(--gg-series-2)'"></span>C {{ p.totals.carbs }}g</span>
                  <span><span class="key" [style.background]="'var(--gg-series-3)'"></span>F {{ p.totals.fat }}g</span>
                </div>
              </article>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class NutritionSection {
  private readonly nutrition = inject(NutritionService);
  protected readonly quick = [
    { label: 'Weight loss', icon: 'bi-fire', query: { goal: 'weight-loss' } },
    { label: 'Muscle gain', icon: 'bi-trophy', query: { goal: 'muscle-gain' } },
    { label: 'Vegetarian', icon: 'bi-flower1', query: { diet: 'vegetarian' } },
    { label: 'Indian plans', icon: 'bi-geo-alt', query: { cuisine: 'indian' } },
    { label: 'High-protein foods', icon: 'bi-egg-fried', query: {} },
  ];
  protected readonly plans = computed(() => {
    const all = this.nutrition.mealPlans();
    const pick = (goal: string) => all.find((p) => p.goal === goal);
    return [pick('weight-loss'), pick('muscle-gain'), all.find((p) => p.cuisine === 'indian' && p.goal === 'maintenance') ?? pick('maintenance')].filter((p) => !!p);
  });
  protected goalLabel(g: string): string {
    return { 'weight-loss': 'Weight loss', 'muscle-gain': 'Muscle gain', maintenance: 'Maintenance' }[g] ?? g;
  }
}

/** Latest articles + testimonials. */
@Component({
  selector: 'gg-home-stories',
  imports: [RouterLink, SectionHeaderComponent, RevealDirective],
  styles: `
    .art-visual { height: 9rem; border-radius: var(--gg-radius) var(--gg-radius) 0 0; display: grid; place-items: center; font-size: 2.75rem; position: relative; overflow: hidden; }
    .art-visual.lime { background: var(--gg-accent-soft); color: var(--gg-accent-text); }
    .art-visual.ember { background: var(--gg-ember-soft); color: var(--gg-ember); }
    .art-visual.sky { background: var(--gg-sky-soft); color: var(--gg-sky); }
    .art-visual.violet { background: var(--gg-violet-soft); color: var(--gg-violet); }
    .art-visual::before { content: ''; position: absolute; width: 14rem; height: 14rem; border-radius: 50%; border: 2rem solid currentColor; opacity: 0.08; right: -5rem; bottom: -7rem; }
    .quote-mark { font-family: Georgia, serif; font-size: 3.5rem; line-height: 1; color: var(--gg-accent-text); }
    .avatar { width: 2.75rem; height: 2.75rem; border-radius: 50%; display: grid; place-items: center; font-weight: 800; }
    .avatar.lime { background: var(--gg-accent); color: var(--gg-accent-ink); }
    .avatar.ember { background: var(--gg-ember); color: var(--gg-surface); }
    .avatar.sky { background: var(--gg-sky); color: var(--gg-surface); }
    .avatar.violet { background: var(--gg-violet); color: var(--gg-surface); }

    /* Centre-mode stories carousel: the active card is centred and zoomed, neighbours shrink and fade. */
    .stories { --slide-w: 86%; --gap: 1rem; position: relative; outline: none; }
    @media (min-width: 768px) { .stories { --slide-w: 58%; --gap: 1.5rem; } }
    @media (min-width: 1200px) { .stories { --slide-w: 40%; } }
    .stories-viewport {
      overflow: hidden; padding: 2rem 0; touch-action: pan-y;
      mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
    }
    .stories-track {
      display: flex; gap: var(--gap);
      transform: translateX(calc(50% - (var(--i) + 0.5) * var(--slide-w) - var(--i) * var(--gap)));
      transition: transform 0.6s var(--gg-ease);
    }
    .story { flex: 0 0 var(--slide-w); min-width: 0; cursor: pointer; transform: scale(0.84); opacity: 0.45; filter: saturate(0.6); transition: transform 0.6s var(--gg-ease), opacity 0.6s, filter 0.6s; }
    .story.active { cursor: default; transform: scale(1); opacity: 1; filter: none; }
    .story .gg-card { transition: box-shadow 0.6s, border-color 0.6s; }
    .story.active .gg-card { border-color: var(--gg-accent); box-shadow: 0 0 0 3px var(--gg-accent-soft), var(--gg-shadow-lg); }
    .story.active .quote-mark { animation: gg-fade-up 0.5s var(--gg-ease); }
    .story blockquote p { font-size: 1.0625rem; }
    @media (min-width: 768px) { .story.active blockquote p { font-size: 1.15rem; } }
    .dots { display: flex; gap: 0.5rem; }
    .dot { width: 0.6rem; height: 0.6rem; padding: 0; border: 0; border-radius: 50rem; background: var(--gg-border); transition: width 0.25s var(--gg-ease), background 0.25s; }
    .dot.active { width: 1.75rem; background: var(--gg-accent); }
    .dot:focus-visible { outline: 2px solid var(--gg-accent); outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { .stories-track, .story, .story .gg-card { transition: none; } }
  `,
  template: `
    @if (articles().length) {
      <section class="section-sm">
        <div class="container">
          <gg-section-header eyebrow="Tips & articles" title="Train with knowledge">
            <a routerLink="/articles" class="btn btn-ghost">All articles <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
          </gg-section-header>
          <div class="row g-4">
            @for (a of articles(); track a.slug; let i = $index) {
              <div class="col-md-6 col-lg-4" ggReveal [revealDelay]="i * 80">
                <article class="gg-card gg-card-hover h-100 p-0 d-flex flex-column">
                  <div class="art-visual" [class]="a.accent"><i class="bi" [class]="a.icon" aria-hidden="true"></i></div>
                  <div class="p-3 p-md-4 d-flex flex-column flex-grow-1">
                    <div class="d-flex gap-2 small text-3 mb-2 text-capitalize"><span>{{ a.category }}</span><span aria-hidden="true">·</span><span>{{ a.readMin }} min read</span><span aria-hidden="true">·</span><span>{{ date(a.publishedOn) }}</span></div>
                    <h3 class="h5 fw-bold"><a class="gg-card-link" [routerLink]="['/articles', a.slug]">{{ a.title }}</a></h3>
                    <p class="small text-2 mb-0">{{ a.excerpt }}</p>
                  </div>
                </article>
              </div>
            }
          </div>
        </div>
      </section>
    }

    @if (testimonials().length) {
      <section class="section">
        <div class="container">
          <gg-section-header eyebrow="Success stories" title="Real routines, real results" subtitle="Illustrative member stories showing how people use GoGym's plans and tracking." />
          <div class="stories" ggReveal role="region" aria-roledescription="carousel" aria-label="Member stories" tabindex="0"
               (keydown.arrowLeft)="go(active() - 1)" (keydown.arrowRight)="go(active() + 1)"
               (mouseenter)="hovering.set(true)" (mouseleave)="hovering.set(false)" (focusin)="hovering.set(true)" (focusout)="hovering.set(false)">
            <div class="stories-viewport" (pointerdown)="swipeStart($event)" (pointerup)="swipeEnd($event)" (pointercancel)="swipeX = null">
              <div class="stories-track" [style.--i]="active()">
                @for (t of testimonials(); track t.name; let i = $index) {
                  <div class="story" [class.active]="i === active()" role="group" aria-roledescription="slide" [attr.aria-label]="i + 1 + ' of ' + testimonials().length" (click)="go(i)">
                    <figure class="gg-card h-100 mb-0 d-flex flex-column">
                      <span class="quote-mark" aria-hidden="true">“</span>
                      <blockquote class="flex-grow-1 mb-3"><p class="mb-0">{{ t.quote }}</p></blockquote>
                      <span class="gg-chip gg-chip-sm gg-chip-accent align-self-start mb-3"><i class="bi bi-graph-up-arrow" aria-hidden="true"></i>{{ t.result }}</span>
                      <figcaption class="d-flex align-items-center gap-2">
                        <span class="avatar" [class]="t.accent" aria-hidden="true">{{ t.initials }}</span>
                        <span><span class="d-block fw-bold">{{ t.name }}</span><span class="small text-3">{{ t.role }}</span></span>
                      </figcaption>
                    </figure>
                  </div>
                }
              </div>
            </div>
            @if (testimonials().length > 1) {
              <div class="d-flex align-items-center justify-content-center gap-3 mt-2">
                <button type="button" class="btn btn-ghost btn-icon" (click)="go(active() - 1)" aria-label="Previous story"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
                <div class="dots">
                  @for (t of testimonials(); track t.name; let i = $index) {
                    <button type="button" class="dot" [class.active]="i === active()" [attr.aria-current]="i === active()" [attr.aria-label]="'Show story from ' + t.name" (click)="go(i)"></button>
                  }
                </div>
                <button type="button" class="btn btn-ghost btn-icon" (click)="go(active() + 1)" aria-label="Next story"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
              </div>
            }
          </div>
          <!-- <p class="small text-3 mt-4 mb-0"><i class="bi bi-info-circle me-1" aria-hidden="true"></i>Member stories are illustrative examples, not verified customer reviews.</p> -->
        </div>
      </section>
    }
  `,
})
export class StoriesSection {
  private readonly content = inject(ContentService);
  protected readonly articles = computed(() => this.content.articles().slice(0, 3));
  protected readonly testimonials = computed(() => this.content.testimonials().slice(0, 6));
  protected readonly active = signal(0);
  /** Pauses auto-advance while the pointer or keyboard focus is on the carousel. */
  protected readonly hovering = signal(false);
  protected swipeX: number | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const timer = setInterval(() => {
        if (!this.hovering() && !document.hidden) this.go(this.active() + 1);
      }, 6000);
      destroyRef.onDestroy(() => clearInterval(timer));
    });
  }

  protected go(index: number): void {
    const n = this.testimonials().length;
    if (n) this.active.set((index + n) % n);
  }

  protected swipeStart(e: PointerEvent): void {
    this.swipeX = e.clientX;
  }

  protected swipeEnd(e: PointerEvent): void {
    if (this.swipeX == null) return;
    const dx = e.clientX - this.swipeX;
    this.swipeX = null;
    if (Math.abs(dx) > 50) this.go(this.active() + (dx < 0 ? 1 : -1));
  }

  protected date(iso: string): string {
    return formatShortDate(iso);
  }
}

/** Newsletter sign-up. No email service is connected yet, so the address is stored locally and the UI says so. */
@Component({
  selector: 'gg-home-newsletter',
  imports: [ReactiveFormsModule, RevealDirective],
  styles: `
    .box { border-radius: var(--gg-radius-xl); padding: clamp(1.5rem, 5vw, 3.5rem); background: var(--gg-surface); border: 1px solid var(--gg-border); position: relative; overflow: hidden; }
    .box::before { content: ''; position: absolute; inset: auto -10% -60% auto; width: 60%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, var(--gg-accent-soft), transparent 65%); }
  `,
  template: `
    <section class="section-sm">
      <div class="container">
        <div class="box" ggReveal>
          <div class="row g-4 align-items-center position-relative">
            <div class="col-lg-6">
              <span class="eyebrow mb-2">Newsletter</span>
              <h2 class="h1 fw-black mb-2">One smart training email a week.</h2>
              <p class="text-2 mb-0">Programming tips, new plans and recipes. No spam, unsubscribe anytime.</p>
            </div>
            <div class="col-lg-6">
              @if (subscribed()) {
                <div class="alert alert-success d-flex gap-2 align-items-start mb-0" role="status">
                  <i class="bi bi-check-circle-fill mt-1" aria-hidden="true"></i>
                  <div><strong>You're on the list.</strong> Your address is saved on this device — email delivery isn't connected to a mail service yet, so nothing has been sent.</div>
                </div>
              } @else {
                <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="d-flex flex-column flex-sm-row gap-2">
                  <div class="flex-grow-1">
                    <label for="nl-email" class="visually-hidden">Email address</label>
                    <input id="nl-email" type="email" class="form-control form-control-lg" placeholder="you@example.com" formControlName="email" autocomplete="email"
                           [class.is-invalid]="form.controls.email.invalid && form.controls.email.touched" aria-describedby="nl-err" />
                    <div id="nl-err" class="invalid-feedback">Please enter a valid email address.</div>
                  </div>
                  <button type="submit" class="btn btn-primary btn-lg flex-shrink-0">Subscribe</button>
                </form>
                <div class="form-check mt-3">
                  <input class="form-check-input" type="checkbox" id="nl-consent" [formControl]="form.controls.consent" />
                  <label class="form-check-label small text-2" for="nl-consent">I agree to receive training emails from GoGym.</label>
                  @if (form.controls.consent.invalid && form.controls.consent.touched) {
                    <div class="small text-ember mt-1">Please confirm to subscribe.</div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class NewsletterSection {
  private readonly storage = inject(StorageService);
  private readonly toast = inject(ToastService);
  protected readonly subscribed = signal(!!this.storage.get<string | null>('newsletter', null));
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    consent: [false, Validators.requiredTrue],
  });

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    // API: POST /api/newsletter
    this.storage.set('newsletter', this.form.controls.email.value.trim());
    this.subscribed.set(true);
    this.toast.success('Subscription saved');
  }
}
