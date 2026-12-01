import { Component, computed, inject, input, output, signal } from '@angular/core';
import { MuscleGroup } from '../../core/models';
import { MUSCLE_GROUPS } from '../../core/data/taxonomy';
import { ExerciseService } from '../../core/services/exercise.service';
import { LabelPipe } from '../../shared/pipes/pipes';

/** Searchable multi-select exercise list. Place inside a `gg-modal`. */
@Component({
  selector: 'gg-exercise-picker',
  imports: [LabelPipe],
  styles: `
    .list { max-height: min(46vh, 420px); overflow-y: auto; margin-inline: -0.25rem; padding-inline: 0.25rem; }
    .row-item { display: flex; align-items: center; gap: 0.75rem; width: 100%; padding: 0.6rem 0.75rem; border-radius: 0.8rem; border: 1px solid transparent; background: transparent; color: var(--gg-text); text-align: left; }
    .row-item:hover { background: var(--gg-surface-2); }
    .row-item[aria-pressed='true'] { background: var(--gg-accent-soft); border-color: color-mix(in srgb, var(--gg-accent) 50%, transparent); }
    .check { width: 1.4rem; height: 1.4rem; border-radius: 0.45rem; border: 2px solid var(--gg-text-3); display: grid; place-items: center; flex-shrink: 0; }
    [aria-pressed='true'] .check { background: var(--gg-accent); border-color: var(--gg-accent); color: var(--gg-accent-ink); }
  `,
  template: `
    <label class="visually-hidden" for="picker-search">Search exercises</label>
    <div class="position-relative mb-2">
      <i class="bi bi-search position-absolute top-50 translate-middle-y ms-3 text-3" aria-hidden="true"></i>
      <input id="picker-search" class="form-control ps-5" type="search" placeholder="Search by name, muscle or equipment" [value]="text()" (input)="text.set($any($event.target).value)" />
    </div>
    <div class="gg-chip-row-scroll mb-3" role="group" aria-label="Filter by muscle">
      <button type="button" class="gg-chip gg-chip-sm" [attr.aria-pressed]="muscle() === 'all'" (click)="muscle.set('all')">All</button>
      @for (m of muscles; track m.id) {
        <button type="button" class="gg-chip gg-chip-sm" [attr.aria-pressed]="muscle() === m.id" (click)="muscle.set(m.id)">{{ m.label }}</button>
      }
    </div>
    <div class="list" role="list">
      @for (e of results(); track e.id) {
        <div role="listitem">
          <button type="button" class="row-item" [attr.aria-pressed]="selected().includes(e.id)" (click)="toggle(e.id)">
            <span class="check" aria-hidden="true">@if (selected().includes(e.id)) {<i class="bi bi-check-lg"></i>}</span>
            <span class="min-w-0 flex-grow-1">
              <span class="d-block fw-semibold text-truncate">{{ e.name }}</span>
              <span class="small text-3">{{ e.primaryMuscle | label: 'muscle' }} · {{ e.equipment[0] | label: 'equipment' }}</span>
            </span>
            @if (exclude().includes(e.id)) {
              <span class="gg-chip gg-chip-sm">In routine</span>
            }
          </button>
        </div>
      } @empty {
        <p class="text-2 text-center py-4 mb-0">No exercises match your search.</p>
      }
    </div>
    <div class="d-flex align-items-center justify-content-between gap-2 mt-3 pt-3 border-top border-soft">
      <span class="small text-2" aria-live="polite">{{ selected().length }} selected</span>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-ghost" (click)="cancelled.emit()">Cancel</button>
        <button type="button" class="btn btn-primary" [disabled]="!selected().length" (click)="confirm()">
          Add {{ selected().length || '' }} exercise{{ selected().length === 1 ? '' : 's' }}
        </button>
      </div>
    </div>
  `,
})
export class ExercisePickerComponent {
  /** Ids already present (labelled, still selectable). */
  readonly exclude = input<string[]>([]);
  readonly single = input(false);
  readonly picked = output<string[]>();
  readonly cancelled = output<void>();

  private readonly catalog = inject(ExerciseService);
  protected readonly muscles = MUSCLE_GROUPS;
  protected readonly text = signal('');
  protected readonly muscle = signal<MuscleGroup | 'all'>('all');
  protected readonly selected = signal<string[]>([]);
  protected readonly results = computed(() => this.catalog.query({ text: this.text(), muscle: this.muscle(), sort: 'popular' }).slice(0, 80));

  protected toggle(id: string): void {
    if (this.single()) {
      this.selected.set([id]);
      return;
    }
    this.selected.update((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  protected confirm(): void {
    this.picked.emit(this.selected());
    this.selected.set([]);
  }
}
