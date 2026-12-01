import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'gg-toast-container',
  styles: `
    :host { position: fixed; z-index: 1090; right: 1rem; bottom: calc(1rem + var(--gg-tabbar-h)); display: grid; gap: 0.5rem; width: min(380px, calc(100vw - 2rem)); }
    @media (min-width: 992px) { :host { bottom: 1.5rem; right: 1.5rem; } }
    .toast-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 0.9rem; border-radius: 1rem; background: var(--gg-surface); border: 1px solid var(--gg-border); box-shadow: var(--gg-shadow-lg); animation: gg-fade-up 0.3s var(--gg-ease); }
    .success i.lead-icon { color: var(--gg-good); }
    .info i.lead-icon { color: var(--gg-sky); }
    .warning i.lead-icon { color: var(--gg-warn); }
    .error i.lead-icon { color: var(--gg-ember); }
  `,
  template: `
    <div aria-live="polite" aria-atomic="false" class="d-contents">
      @for (t of toasts.toasts(); track t.id) {
        <div class="toast-item" [class]="t.tone" role="status">
          <i class="bi lead-icon fs-5" [class]="t.icon" aria-hidden="true"></i>
          <span class="flex-grow-1 small fw-semibold">{{ t.message }}</span>
          @if (t.action) {
            <button type="button" class="btn btn-sm btn-ghost" (click)="t.action.run(); toasts.dismiss(t.id)">{{ t.action.label }}</button>
          }
          <button type="button" class="btn-close btn-sm" (click)="toasts.dismiss(t.id)" aria-label="Dismiss"></button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  protected readonly toasts = inject(ToastService);
}
