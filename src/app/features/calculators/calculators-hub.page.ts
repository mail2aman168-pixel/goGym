import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CALCULATOR_LINKS } from '../../layout/nav.config';
import { PageHeaderComponent } from '../../shared/components/ui.components';
import { RevealDirective } from '../../shared/directives/reveal.directive';

interface CalcGroup {
  title: string;
  description: string;
  paths: string[];
}

@Component({
  selector: 'gg-calculators-hub-page',
  imports: [RouterLink, PageHeaderComponent, RevealDirective],
  styles: `
    .calc-card { display: flex; flex-direction: column; gap: 0.75rem; }
    .calc-card .go { color: var(--gg-text-3); transition: transform 0.2s var(--gg-ease), color 0.2s; }
    .calc-card:hover .go { transform: translateX(4px); color: var(--gg-accent-text); }
    .flow { counter-reset: step; }
    .flow li { counter-increment: step; display: flex; gap: 0.75rem; align-items: flex-start; }
    .flow li::before { content: counter(step); flex-shrink: 0; width: 1.75rem; height: 1.75rem; border-radius: 50%; display: grid; place-items: center; background: var(--gg-accent); color: var(--gg-accent-ink); font-weight: 800; font-size: 0.8rem; }
  `,
  template: `
    <gg-page-header eyebrow="Tools" title="Fitness calculators" subtitle="Ten science-based calculators for body composition, energy needs, nutrition and strength. Instant results, plain-English explanations — and honest limitations.">
      <a routerLink="/calculators/tdee" class="btn btn-primary btn-lg"><i class="bi bi-lightning-charge-fill me-2" aria-hidden="true"></i>Find my calories</a>
    </gg-page-header>

    <div class="container section-sm">
      @for (g of groups; track g.title) {
        <section class="mb-5" ggReveal>
          <h2 class="h4 fw-black mb-1">{{ g.title }}</h2>
          <p class="text-2 mb-3">{{ g.description }}</p>
          <div class="row g-3">
            @for (c of linksFor(g); track c.path) {
              <div class="col-sm-6 col-lg-4">
                <article class="gg-card gg-card-hover calc-card h-100">
                  <div class="d-flex align-items-center justify-content-between">
                    <span class="gg-icon-tile"><i class="bi" [class]="c.icon" aria-hidden="true"></i></span>
                    <i class="bi bi-arrow-right go fs-5" aria-hidden="true"></i>
                  </div>
                  <div>
                    <h3 class="h5 fw-bold mb-1"><a class="gg-card-link" [routerLink]="c.path">{{ c.label }} calculator</a></h3>
                    <p class="small text-2 mb-0">{{ c.description }}</p>
                  </div>
                </article>
              </div>
            }
          </div>
        </section>
      }

      <section class="gg-card" ggReveal>
        <div class="row g-4 align-items-center">
          <div class="col-lg-5">
            <span class="eyebrow mb-2">Recommended flow</span>
            <h2 class="h3 fw-black">Not sure where to start?</h2>
            <p class="text-2 mb-0">Work through these in order — each result feeds the next, so you end up with a calorie and macro target built from your own numbers.</p>
          </div>
          <div class="col-lg-7">
            <ol class="flow list-unstyled d-grid gap-3 mb-0">
              <li><span><a routerLink="/calculators/bmr" class="fw-bold">BMR</a> — what your body burns at rest.</span></li>
              <li><span><a routerLink="/calculators/tdee" class="fw-bold">TDEE</a> — add your daily activity.</span></li>
              <li><span><a routerLink="/calculators/calories" class="fw-bold">Calorie target</a> — adjust for your goal.</span></li>
              <li><span><a routerLink="/calculators/macros" class="fw-bold">Macros</a> — split it into protein, carbs and fat.</span></li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class CalculatorsHubPage {
  protected readonly groups: CalcGroup[] = [
    { title: 'Body composition', description: 'Understand where you are today.', paths: ['/calculators/bmi', '/calculators/body-fat', '/calculators/ideal-weight'] },
    { title: 'Energy & calories', description: 'How much fuel your body needs.', paths: ['/calculators/bmr', '/calculators/tdee', '/calculators/calories'] },
    { title: 'Nutrition & hydration', description: 'Turn calories into a plan you can eat.', paths: ['/calculators/protein', '/calculators/macros', '/calculators/water'] },
    { title: 'Strength', description: 'Program your lifts with confidence.', paths: ['/calculators/one-rep-max'] },
  ];

  protected linksFor(g: CalcGroup) {
    return CALCULATOR_LINKS.filter((l) => g.paths.includes(l.path));
  }
}
