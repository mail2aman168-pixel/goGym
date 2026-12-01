import { Component, Signal, computed, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { map, startWith } from 'rxjs';
import { CALCULATOR_LINKS, NavLink } from '../../layout/nav.config';
import { cmToIn, inToCm, kgToLb, lbToKg } from '../../core/utils/fitness-math';

/** Shared building blocks for the calculator pages. */

export interface FormState<T> {
  value: T;
  valid: boolean;
}

/** Reactive snapshot of a form (value + validity). Call in an injection context. */
export function formState<T>(form: FormGroup): Signal<FormState<T>> {
  return toSignal(
    form.valueChanges.pipe(
      startWith(null),
      map(() => ({ value: form.getRawValue() as T, valid: form.valid })),
    ),
    { requireSync: true },
  );
}

/** Human-readable validation message, or null when the control is fine / untouched. */
export function fieldError(c: AbstractControl, label: string, unit = ''): string | null {
  if (!c.errors || !(c.touched || c.dirty)) return null;
  const u = unit ? ` ${unit}` : '';
  if (c.errors['required']) return `${label} is required.`;
  if (c.errors['min']) return `${label} must be at least ${c.errors['min'].min}${u}.`;
  if (c.errors['max']) return `${label} must be at most ${c.errors['max'].max}${u}.`;
  if (c.errors['sum']) return c.errors['sum'];
  return `Enter a valid ${label.toLowerCase()}.`;
}

export type ScaleTone = 'sky' | 'lime' | 'warn' | 'ember' | 'violet';

export interface ScaleSegment {
  label: string;
  from: number;
  to: number;
  tone: ScaleTone;
}

/** Horizontal category scale with a marker at the value. */
@Component({
  selector: 'gg-scale-bar',
  styles: `
    :host { display: block; }
    .track { position: relative; display: flex; gap: 2px; height: 0.75rem; border-radius: 50rem; overflow: visible; }
    .seg { height: 100%; opacity: 0.85; }
    .seg:first-child { border-radius: 50rem 0 0 50rem; }
    .seg:last-child { border-radius: 0 50rem 50rem 0; }
    .sky { background: var(--gg-sky); } .lime { background: var(--gg-accent); } .warn { background: var(--gg-warn); }
    .ember { background: var(--gg-ember); } .violet { background: var(--gg-violet); }
    .marker { position: absolute; top: 50%; width: 1.25rem; height: 1.25rem; border-radius: 50%; background: var(--gg-surface); border: 4px solid var(--gg-text); transform: translate(-50%, -50%); transition: left 0.5s var(--gg-ease); box-shadow: var(--gg-shadow); }
    .labels { display: flex; gap: 2px; margin-top: 0.5rem; }
    .labels span { font-size: 0.7rem; color: var(--gg-text-3); text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .labels span.on { color: var(--gg-text); font-weight: 700; }
  `,
  template: `
    <div class="track" role="img" [attr.aria-label]="ariaLabel()">
      @for (s of segments(); track s.label) {
        <span class="seg" [class]="s.tone" [style.flex]="s.to - s.from"></span>
      }
      <span class="marker" [style.left.%]="pos()"></span>
    </div>
    <div class="labels" aria-hidden="true">
      @for (s of segments(); track s.label) {
        <span [style.flex]="s.to - s.from" [class.on]="s === active()">{{ s.label }}</span>
      }
    </div>
  `,
})
export class ScaleBarComponent {
  readonly segments = input.required<ScaleSegment[]>();
  readonly value = input.required<number>();
  readonly ariaLabel = input('Scale');
  protected readonly min = computed(() => this.segments()[0].from);
  protected readonly max = computed(() => this.segments().at(-1)!.to);
  protected readonly pos = computed(() => Math.max(1, Math.min(99, ((this.value() - this.min()) / (this.max() - this.min())) * 100)));
  protected readonly active = computed(() => this.segments().find((s) => this.value() >= s.from && this.value() < s.to) ?? (this.value() < this.min() ? this.segments()[0] : this.segments().at(-1)));
}

/** "How it works" footer: formula, limitations, disclaimer and related calculators. */
@Component({
  selector: 'gg-calc-info',
  imports: [RouterLink],
  template: `
    <div class="row g-3 mt-1">
      <div class="col-md-6">
        <div class="gg-card-flat h-100">
          <h3 class="h6 fw-bold"><i class="bi bi-braces me-2 text-accent" aria-hidden="true"></i>Formula used</h3>
          <p class="small text-2 mb-0">{{ formula() }}</p>
        </div>
      </div>
      <div class="col-md-6">
        <div class="gg-card-flat h-100">
          <h3 class="h6 fw-bold"><i class="bi bi-exclamation-circle me-2 text-ember" aria-hidden="true"></i>Limitations</h3>
          <ul class="small text-2 mb-0 ps-3">
            @for (l of limitations(); track l) {
              <li>{{ l }}</li>
            }
          </ul>
        </div>
      </div>
    </div>
    <p class="gg-disclaimer mt-3 mb-4">
      These results are general estimates for healthy adults and are not medical advice. If you are pregnant, have a medical condition,
      take medication, or are under 18, talk to a doctor or registered dietitian before acting on them.
    </p>
    @if (related().length) {
      <h3 class="text-label mb-2">Keep going</h3>
      <div class="gg-chip-row">
        @for (r of related(); track r.path) {
          <a class="gg-chip text-decoration-none" [routerLink]="r.path"><i class="bi" [class]="r.icon" aria-hidden="true"></i>{{ r.label }} calculator</a>
        }
      </div>
    }
  `,
})
export class CalcInfoComponent {
  readonly formula = input.required<string>();
  readonly limitations = input.required<string[]>();
  readonly related = input<NavLink[]>([]);
}

// ---------- Units ----------

export type Units = 'metric' | 'imperial';

export interface UnitField {
  name: string;
  kind: 'length' | 'mass';
  /** Metric bounds (cm / kg). */
  min: number;
  max: number;
  optional?: boolean;
}

export const unitLabel = (kind: UnitField['kind'], u: Units) => (kind === 'length' ? (u === 'metric' ? 'cm' : 'in') : u === 'metric' ? 'kg' : 'lb');
export const toCm = (v: number, u: Units) => (u === 'metric' ? v : inToCm(v));
export const toKg = (v: number, u: Units) => (u === 'metric' ? v : lbToKg(v));
export const fromCm = (v: number, u: Units) => (u === 'metric' ? v : cmToIn(v));
export const fromKg = (v: number, u: Units) => (u === 'metric' ? v : kgToLb(v));

/** Converts the given controls' values and validators to the target unit system. */
export function applyUnits(form: FormGroup, fields: UnitField[], from: Units, to: Units): void {
  for (const f of fields) {
    const c = form.get(f.name);
    if (!c) continue;
    const conv = (v: number) => {
      const metric = f.kind === 'length' ? toCm(v, from) : toKg(v, from);
      return Math.round((f.kind === 'length' ? fromCm(metric, to) : fromKg(metric, to)) * 10) / 10;
    };
    const bound = (v: number) => Math.round(f.kind === 'length' ? fromCm(v, to) : fromKg(v, to));
    c.setValidators([...(f.optional ? [] : [Validators.required]), Validators.min(bound(f.min)), Validators.max(bound(f.max))]);
    const v = c.value;
    c.setValue(typeof v === 'number' && from !== to ? conv(v) : v, { emitEvent: false });
    c.updateValueAndValidity({ emitEvent: false });
  }
  form.updateValueAndValidity();
}

export function relatedCalcs(...ids: string[]) {
  return ids.map((id) => CALCULATOR_LINKS.find((l) => l.path === `/calculators/${id}`)!).filter(Boolean);
}
