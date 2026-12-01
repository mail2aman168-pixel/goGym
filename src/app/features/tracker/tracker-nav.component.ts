import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Sub-navigation shared by the tracker pages. */
@Component({
  selector: 'gg-tracker-nav',
  imports: [RouterLink, RouterLinkActive],
  host: { class: 'd-block mt-4' },
  styles: `a.gg-chip { text-decoration: none; } a.gg-chip.active { background: var(--gg-accent); color: var(--gg-accent-ink); border-color: var(--gg-accent); }`,
  template: `
    <nav class="gg-chip-row-scroll" aria-label="Tracker sections">
      @for (l of links; track l.path) {
        <a class="gg-chip" [routerLink]="l.path" routerLinkActive="active" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: l.exact }">
          <i class="bi" [class]="l.icon" aria-hidden="true"></i>{{ l.label }}
        </a>
      }
    </nav>
  `,
})
export class TrackerNavComponent {
  protected readonly links = [
    { label: 'Dashboard', path: '/dashboard', icon: 'bi-grid-1x2', exact: true },
    { label: 'Routines', path: '/tracker', icon: 'bi-list-check', exact: true },
    { label: 'History', path: '/tracker/history', icon: 'bi-clock-history', exact: true },
    { label: 'Timers', path: '/tracker/timers', icon: 'bi-alarm', exact: true },
  ];
}
