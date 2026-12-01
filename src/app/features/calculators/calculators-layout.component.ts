import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CALCULATOR_LINKS } from '../../layout/nav.config';

/** Shell for individual calculators: compact header, sidebar (desktop) / chip scroller (mobile). */
@Component({
  selector: 'gg-calculators-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styles: `
    .head { background: var(--gg-hero-grad); border-bottom: 1px solid var(--gg-border); }
    .side { position: sticky; top: calc(var(--gg-header-h) + 1rem); }
    .side a {
      display: flex; align-items: center; gap: 0.7rem; padding: 0.55rem 0.7rem; border-radius: 0.8rem;
      color: var(--gg-text-2); font-weight: 600; font-size: 0.9rem; text-decoration: none;
    }
    .side a:hover { background: var(--gg-surface-2); color: var(--gg-text); }
    .side a.active { background: var(--gg-accent-soft); color: var(--gg-accent-text); }
    .side a .bi { font-size: 1rem; width: 1.25rem; text-align: center; }
    .chips a { text-decoration: none; }
    .chips a.active { background: var(--gg-accent); color: var(--gg-accent-ink); border-color: var(--gg-accent); }
  `,
  template: `
    <div class="head py-4">
      <div class="container">
        <nav aria-label="Breadcrumb" class="small mb-1">
          <a routerLink="/calculators" class="text-3 text-decoration-none"><i class="bi bi-arrow-left me-1" aria-hidden="true"></i>All calculators</a>
        </nav>
        <span class="eyebrow">Fitness calculators</span>
      </div>
    </div>
    <div class="container py-4 py-lg-5">
      <div class="row g-4">
        <aside class="col-lg-3 d-none d-lg-block">
          <nav class="side gg-card p-2" aria-label="Calculators">
            @for (c of links; track c.path) {
              <a [routerLink]="c.path" routerLinkActive="active" ariaCurrentWhenActive="page"><i class="bi" [class]="c.icon" aria-hidden="true"></i>{{ c.label }}</a>
            }
          </nav>
        </aside>
        <div class="col-lg-9 min-w-0">
          <nav class="gg-chip-row-scroll chips d-lg-none mb-4" aria-label="Calculators">
            @for (c of links; track c.path) {
              <a class="gg-chip" [routerLink]="c.path" routerLinkActive="active" ariaCurrentWhenActive="page"><i class="bi" [class]="c.icon" aria-hidden="true"></i>{{ c.label }}</a>
            }
          </nav>
          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class CalculatorsLayoutComponent {
  protected readonly links = CALCULATOR_LINKS;
}
