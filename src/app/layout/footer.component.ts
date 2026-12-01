import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from './logo.component';

interface FooterColumn {
  title: string;
  links: { label: string; path: string; query?: Record<string, string> }[];
}

@Component({
  selector: 'gg-footer',
  imports: [RouterLink, LogoComponent],
  styles: `
    footer { background: var(--gg-surface); border-top: 1px solid var(--gg-border); padding-bottom: calc(var(--gg-tabbar-h) + 1rem); }
    @media (min-width: 1200px) { footer { padding-bottom: 0; } }
    .cta { border-radius: var(--gg-radius-xl); background: var(--gg-accent); color: var(--gg-accent-ink); padding: clamp(1.5rem, 4vw, 2.5rem); position: relative; overflow: hidden; }
    .cta::after { content: 'GO'; position: absolute; right: -1rem; bottom: -3.5rem; font: 900 12rem/1 'Archivo', sans-serif; font-stretch: 125%; opacity: 0.08; pointer-events: none; }
    .cta .btn-dark { --bs-btn-bg: var(--gg-accent-ink); --bs-btn-border-color: var(--gg-accent-ink); }
    .col-title { font-size: 0.75rem; letter-spacing: 0.12em; text-transform: uppercase; font-weight: 700; color: var(--gg-text-3); }
    a.f-link { color: var(--gg-text-2); text-decoration: none; display: inline-block; padding: 0.2rem 0; }
    a.f-link:hover { color: var(--gg-accent-text); }
    .social { width: 2.5rem; height: 2.5rem; border-radius: 50%; display: grid; place-items: center; background: var(--gg-surface-2); color: var(--gg-text-2); text-decoration: none; transition: all 0.2s; }
    .social:hover { background: var(--gg-accent); color: var(--gg-accent-ink); transform: translateY(-2px); }
  `,
  template: `
    <footer class="mt-5 pt-5">
      <div class="container">
        <div class="cta d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-5">
          <div>
            <h2 class="h3 fw-black mb-1">Your next PR starts today.</h2>
            <p class="mb-0 fw-medium">Pick a plan, press start, and let GoGym track the rest.</p>
          </div>
          <a routerLink="/plans" class="btn btn-dark btn-lg text-white flex-shrink-0">Find my plan <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
        </div>

        <div class="row g-4 pb-4">
          <div class="col-lg-4">
            <gg-logo />
            <p class="text-2 mt-3 mb-4 measure-sm">Structured plans, an animated exercise library and honest tracking — built to help you train with purpose.</p>
            <div class="d-flex gap-2">
              @for (s of socials; track s.label) {
                <a class="social" [href]="s.href" target="_blank" rel="noopener" [attr.aria-label]="'GoGym on ' + s.label"><i class="bi" [class]="s.icon" aria-hidden="true"></i></a>
              }
            </div>
          </div>
          @for (col of columns; track col.title) {
            <div class="col-6 col-md-3 col-lg-2">
              <h3 class="col-title mb-3">{{ col.title }}</h3>
              <ul class="list-unstyled mb-0">
                @for (l of col.links; track l.label) {
                  <li><a class="f-link" [routerLink]="l.path" [queryParams]="l.query">{{ l.label }}</a></li>
                }
              </ul>
            </div>
          }
        </div>
        <div class="d-flex flex-column flex-md-row justify-content-between gap-2 py-4 border-top border-soft small text-3">
          <span>© {{ year }} GoGym. All rights reserved.</span>
          <span>Guidance only — consult a qualified professional before starting a new program.</span>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear();
  protected readonly socials = [
    { label: 'Instagram', icon: 'bi-instagram', href: 'https://instagram.com' },
    { label: 'YouTube', icon: 'bi-youtube', href: 'https://youtube.com' },
    { label: 'X', icon: 'bi-twitter-x', href: 'https://x.com' },
    { label: 'TikTok', icon: 'bi-tiktok', href: 'https://tiktok.com' },
  ];
  protected readonly columns: FooterColumn[] = [
    { title: 'Train', links: [{ label: 'Workout plans', path: '/plans' }, { label: 'Exercise library', path: '/exercises' }, { label: 'Challenges', path: '/challenges' }, { label: 'Timers', path: '/tracker/timers' }] },
    { title: 'Track', links: [{ label: 'Dashboard', path: '/dashboard' }, { label: 'Routines', path: '/tracker' }, { label: 'History', path: '/tracker/history' }, { label: 'Progress', path: '/progress' }] },
    { title: 'Fuel', links: [{ label: 'Nutrition plans', path: '/nutrition' }, { label: 'Calculators', path: '/calculators' }, { label: 'Macro calculator', path: '/calculators/macros' }, { label: 'Water intake', path: '/calculators/water' }] },
    { title: 'Learn', links: [{ label: 'Articles', path: '/articles' }, { label: 'Glossary', path: '/learn/glossary' }, { label: 'FAQ', path: '/learn/faq' }, { label: 'Contact', path: '/learn/contact' }] },
  ];
}
