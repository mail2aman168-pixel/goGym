import { Component, ElementRef, booleanAttribute, computed, effect, input, model, output, viewChild } from '@angular/core';
import { Accent, Difficulty } from '../../core/models';
import { DIFFICULTY_MAP } from '../../core/data/taxonomy';

/** Small presentational building blocks shared across features. */

@Component({
  selector: 'gg-section-header',
  host: { class: 'd-flex flex-wrap align-items-end justify-content-between gap-3 mb-4' },
  template: `
    <div class="min-w-0" [class.text-center]="center()" [class.mx-auto]="center()">
      @if (eyebrow()) {
        <span class="eyebrow mb-2">{{ eyebrow() }}</span>
      }
      <h2 class="h1 fw-black mb-1">{{ title() }}</h2>
      @if (subtitle()) {
        <p class="text-2 mb-0 mt-2 measure" [class.mx-auto]="center()">{{ subtitle() }}</p>
      }
    </div>
    <ng-content />
  `,
})
export class SectionHeaderComponent {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly center = input(false, { transform: booleanAttribute });
}

@Component({
  selector: 'gg-page-header',
  host: { class: 'd-block gg-page-head' },
  template: `
    <div class="container position-relative">
      <ng-content select="[breadcrumb]" />
      <div class="row align-items-end g-4">
        <div class="col-lg-8">
          @if (eyebrow()) {
            <span class="eyebrow mb-3">{{ eyebrow() }}</span>
          }
          <h1 class="display-4 fw-black mb-3">{{ title() }}</h1>
          @if (subtitle()) {
            <p class="lead text-2 mb-0 measure">{{ subtitle() }}</p>
          }
        </div>
        <div class="col-lg-4 d-flex justify-content-lg-end"><ng-content /></div>
      </div>
      <ng-content select="[below]" />
    </div>
  `,
})
export class PageHeaderComponent {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly subtitle = input('');
}

@Component({
  selector: 'gg-difficulty-badge',
  template: `<span class="gg-chip gg-chip-sm" [class]="'gg-chip-' + chipTone()"><i class="bi" [class]="meta().icon" aria-hidden="true"></i>{{ meta().label }}</span>`,
})
export class DifficultyBadgeComponent {
  readonly level = input.required<Difficulty>();
  protected readonly meta = computed(() => DIFFICULTY_MAP[this.level()]);
  protected readonly chipTone = computed(() => ({ lime: 'accent', sky: 'sky', ember: 'ember', violet: 'violet' })[this.meta().accent]);
}

@Component({
  selector: 'gg-stat-card',
  host: { class: 'd-block gg-card h-100' },
  template: `
    <div class="d-flex align-items-start gap-3">
      <span class="gg-icon-tile" [class]="tone() === 'lime' ? '' : tone()"><i class="bi" [class]="icon()" aria-hidden="true"></i></span>
      <div class="min-w-0">
        <div class="text-label">{{ label() }}</div>
        <div class="gg-stat-value">
          {{ value() }}@if (unit()) {<span class="fs-6 fw-semibold text-3 ms-1">{{ unit() }}</span>}
        </div>
        @if (hint()) {
          <div class="small text-2 mt-1">{{ hint() }}</div>
        }
      </div>
    </div>
    <ng-content />
  `,
})
export class StatCardComponent {
  readonly icon = input('bi-activity');
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly unit = input('');
  readonly hint = input('');
  readonly tone = input<Accent>('lime');
}

@Component({
  selector: 'gg-progress-ring',
  host: { class: 'd-inline-grid position-relative', '[style.width.px]': 'size()', '[style.height.px]': 'size()' },
  template: `
    <svg [attr.viewBox]="'0 0 ' + size() + ' ' + size()" [attr.width]="size()" [attr.height]="size()" role="img" [attr.aria-label]="ariaLabel() || clamped() + '%'">
      <circle [attr.cx]="c()" [attr.cy]="c()" [attr.r]="r()" fill="none" stroke="var(--gg-surface-3)" [attr.stroke-width]="stroke()" />
      <circle
        [attr.cx]="c()" [attr.cy]="c()" [attr.r]="r()" fill="none" [attr.stroke]="color()" [attr.stroke-width]="stroke()" stroke-linecap="round"
        [attr.stroke-dasharray]="circ()" [attr.stroke-dashoffset]="offset()" [attr.transform]="'rotate(-90 ' + c() + ' ' + c() + ')'"
        style="transition: stroke-dashoffset 0.8s var(--gg-ease)"
      />
    </svg>
    <div class="position-absolute top-0 start-0 w-100 h-100 d-grid text-center place-center">
      <div><ng-content /></div>
    </div>
  `,
})
export class ProgressRingComponent {
  readonly value = input(0);
  readonly size = input(120);
  readonly stroke = input(10);
  readonly tone = input<Accent>('lime');
  readonly ariaLabel = input('');
  protected readonly clamped = computed(() => Math.max(0, Math.min(100, Math.round(this.value()))));
  protected readonly c = computed(() => this.size() / 2);
  protected readonly r = computed(() => (this.size() - this.stroke()) / 2);
  protected readonly circ = computed(() => 2 * Math.PI * this.r());
  protected readonly offset = computed(() => this.circ() * (1 - this.clamped() / 100));
  protected readonly color = computed(() => ({ lime: 'var(--gg-accent)', ember: 'var(--gg-ember)', sky: 'var(--gg-sky)', violet: 'var(--gg-violet)' })[this.tone()]);
}

@Component({
  selector: 'gg-empty-state',
  host: { class: 'd-block text-center gg-card-flat py-5 px-4' },
  template: `
    <span class="gg-icon-tile lg mb-3"><i class="bi" [class]="icon()" aria-hidden="true"></i></span>
    <h3 class="h5 fw-bold">{{ title() }}</h3>
    @if (message()) {
      <p class="text-2 mx-auto mb-3 measure-sm">{{ message() }}</p>
    }
    <div class="d-flex flex-wrap gap-2 justify-content-center"><ng-content /></div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input('bi-inbox');
  readonly title = input.required<string>();
  readonly message = input('');
}

/**
 * Accessible modal built on native <dialog> (focus trap, Esc to close, backdrop).
 * Two-way bind `[(open)]`.
 */
@Component({
  selector: 'gg-modal',
  template: `
    <dialog #dlg class="gg-dialog" [class.wide]="wide()" (close)="open.set(false)" (click)="onBackdrop($event)" [attr.aria-labelledby]="titleId">
      <div class="d-flex align-items-center justify-content-between gap-3 px-4 pt-4 pb-2">
        <h2 class="h5 fw-bold mb-0" [id]="titleId">{{ title() }}</h2>
        <button type="button" class="btn btn-ghost btn-icon btn-sm" (click)="open.set(false)" aria-label="Close"><i class="bi bi-x-lg"></i></button>
      </div>
      <div class="px-4 pb-4 pt-2">
        @if (open()) {
          <ng-content />
        }
      </div>
    </dialog>
  `,
})
export class ModalComponent {
  private static seq = 0;
  readonly title = input.required<string>();
  readonly wide = input(false, { transform: booleanAttribute });
  readonly open = model(false);
  readonly closed = output<void>();
  protected readonly titleId = `gg-modal-${++ModalComponent.seq}`;
  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');

  constructor() {
    effect(() => {
      const d = this.dlg().nativeElement;
      if (this.open() && !d.open) d.showModal();
      if (!this.open() && d.open) {
        d.close();
        this.closed.emit();
      }
    });
  }

  protected onBackdrop(e: MouseEvent): void {
    if (e.target === this.dlg().nativeElement) this.open.set(false);
  }
}
