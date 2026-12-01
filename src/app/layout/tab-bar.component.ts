import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ToastService } from '../core/services/toast.service';
import { TrackerService } from '../core/services/tracker.service';
import { ModalComponent } from '../shared/components/ui.components';
import { DurationPipe } from '../shared/pipes/pipes';
import { TAB_BAR } from './nav.config';

/** Mobile bottom tab bar + floating "resume workout" pill shown on every page while a session is live. */
@Component({
  selector: 'gg-tab-bar',
  imports: [RouterLink, RouterLinkActive, DurationPipe, ModalComponent],
  styles: `
    .tabbar {
      position: fixed; z-index: 1020; left: 0; right: 0; bottom: 0; height: calc(var(--gg-tabbar-h) + env(safe-area-inset-bottom));
      padding-bottom: env(safe-area-inset-bottom);
      display: grid; grid-template-columns: repeat(5, 1fr);
      background: var(--gg-header-bg); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
      border-top: 1px solid var(--gg-border);
    }
    .tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.15rem; color: var(--gg-text-3); font-size: 0.6875rem; font-weight: 600; text-decoration: none; }
    .tab i { font-size: 1.25rem; }
    .tab.active { color: var(--gg-accent-text); }
    .tab.center i { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 50%; background: var(--gg-accent); color: var(--gg-accent-ink); margin-top: -1.1rem; box-shadow: 0 8px 20px -6px rgba(150, 200, 20, 0.8); }
    .resume {
      position: fixed; z-index: 1025; left: 50%; transform: translateX(-50%); bottom: calc(var(--gg-tabbar-h) + 0.75rem + env(safe-area-inset-bottom));
      display: flex; align-items: center; gap: 0.75rem; padding: 0.5rem 0.5rem 0.5rem 1rem; border-radius: 50rem;
      background: var(--gg-text); color: var(--gg-bg); box-shadow: var(--gg-shadow-lg); text-decoration: none; white-space: nowrap;
      animation: gg-fade-up 0.3s var(--gg-ease);
    }
    .resume-link { display: flex; align-items: center; gap: 0.75rem; color: inherit; text-decoration: none; }
    .resume-link:hover { text-decoration: none; color: inherit; }
    .resume .dot { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--gg-ember); animation: gg-pulse 1.4s infinite; }
    .resume .go { background: var(--gg-accent); color: var(--gg-accent-ink); border-radius: 50rem; padding: 0.35rem 0.9rem; font-weight: 700; font-size: 0.85rem; }
    .resume .cancel {
      display: grid; place-items: center; width: 2rem; height: 2rem; margin-left: -0.35rem; padding: 0; border: 0; border-radius: 50%;
      background: transparent; color: inherit; opacity: 0.7; cursor: pointer; transition: opacity 0.15s, background 0.15s;
    }
    .resume .cancel:hover, .resume .cancel:focus-visible { opacity: 1; background: color-mix(in srgb, var(--gg-bg) 15%, transparent); }
    @media (min-width: 1200px) { .resume { bottom: 1.5rem; } }
  `,
  template: `
    @if (tracker.active(); as a) {
      <div class="resume">
        <a class="resume-link" routerLink="/workout" aria-label="Resume active workout">
          <span class="dot" aria-hidden="true"></span>
          <span class="small fw-semibold">{{ a.session.name }}</span>
          <span class="small tabular">{{ tracker.activeElapsedSec() | duration: 'clock' }}</span>
          <span class="go">Resume</span>
        </a>
        <button type="button" class="cancel" (click)="discardOpen.set(true)" aria-label="Cancel workout" title="Cancel workout">
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
      </div>
    }
    <gg-modal title="Cancel this workout?" [(open)]="discardOpen">
      <p class="text-2">Nothing from this session will be saved. This can't be undone.</p>
      <div class="d-flex justify-content-end gap-2">
        <button type="button" class="btn btn-ghost" (click)="discardOpen.set(false)">Keep going</button>
        <button type="button" class="btn btn-danger-soft" (click)="discard()">Cancel workout</button>
      </div>
    </gg-modal>
    <nav class="tabbar d-xl-none" aria-label="Quick navigation">
      @for (t of tabs; track t.path; let i = $index) {
        <a class="tab" [class.center]="i === 2" [routerLink]="t.path" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: !!t.exact }">
          <i class="bi" [class]="t.icon" aria-hidden="true"></i>{{ t.label }}
        </a>
      }
    </nav>
  `,
})
export class TabBarComponent {
  protected readonly tabs = TAB_BAR;
  protected readonly tracker = inject(TrackerService);
  private readonly toast = inject(ToastService);
  protected readonly discardOpen = signal(false);

  protected discard(): void {
    this.discardOpen.set(false);
    this.tracker.discardSession();
    this.toast.info('Workout cancelled');
  }
}
