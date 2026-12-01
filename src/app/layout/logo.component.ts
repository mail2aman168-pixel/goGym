import { Component, input } from '@angular/core';

@Component({
  selector: 'gg-logo',
  host: { class: 'd-inline-flex align-items-center gap-2' },
  styles: `
    .mark { width: 2.1rem; height: 2.1rem; border-radius: 0.7rem; background: var(--gg-accent); display: grid; place-items: center; transform: rotate(-6deg); box-shadow: 0 6px 18px -6px rgba(150, 200, 20, 0.8); }
    .word { font-family: 'Archivo', sans-serif; font-weight: 900; font-stretch: 118%; font-size: 1.35rem; letter-spacing: -0.03em; line-height: 1; color: var(--gg-text); }
    .word span { color: var(--gg-accent-text); }
  `,
  template: `
    <span class="mark" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 64 64"><path d="M10 26h6v12h-6zM48 26h6v12h-6zM17 21h6v22h-6zM41 21h6v22h-6zM23 30h18v4H23z" fill="#0b0d10" /></svg>
    </span>
    @if (!markOnly()) {
      <span class="word">Go<span>Gym</span></span>
    }
  `,
})
export class LogoComponent {
  readonly markOnly = input(false);
}
