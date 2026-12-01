import { Component, input } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Sex, UserProfile } from '../../core/models';
import { fieldError } from './calc-kit';

export type PersonKey = 'sex' | 'age' | 'height' | 'weight';

export interface PersonControls {
  sex: FormControl<Sex | null>;
  age: FormControl<number | null>;
  height: FormControl<number | null>;
  weight: FormControl<number | null>;
}

/** Standard metric person fields with sensible validation ranges. */
export function personControls(fb: FormBuilder): PersonControls {
  const nb = fb.nonNullable;
  return {
    sex: nb.control<Sex | null>(null, Validators.required),
    age: nb.control<number | null>(null, [Validators.required, Validators.min(15), Validators.max(100)]),
    height: nb.control<number | null>(null, [Validators.required, Validators.min(120), Validators.max(230)]),
    weight: nb.control<number | null>(null, [Validators.required, Validators.min(30), Validators.max(300)]),
  };
}

/** Copies profile values into whichever person controls exist on the form. */
export function prefillPerson(form: FormGroup, p: UserProfile): void {
  form.markAllAsTouched();
  const patch: Record<string, unknown> = {};
  if (p.sex && form.get('sex')) patch['sex'] = p.sex;
  if (p.age && form.get('age')) patch['age'] = p.age;
  if (p.heightCm && form.get('height')) patch['height'] = p.heightCm;
  if (p.weightKg && form.get('weight')) patch['weight'] = p.weightKg;
  form.patchValue(patch);
}

export function personPatch(v: Partial<Record<PersonKey, unknown>>): Partial<UserProfile> {
  const out: Partial<UserProfile> = {};
  if (v.sex) out.sex = v.sex as Sex;
  if (typeof v.age === 'number') out.age = v.age;
  if (typeof v.height === 'number') out.heightCm = v.height;
  if (typeof v.weight === 'number') out.weightKg = v.weight;
  return out;
}

const META: Record<Exclude<PersonKey, 'sex'>, { label: string; unit: string }> = {
  age: { label: 'Age', unit: 'years' },
  height: { label: 'Height', unit: 'cm' },
  weight: { label: 'Weight', unit: 'kg' },
};

/**
 * Renders sex / age / height / weight inputs bound to the parent's FormGroup.
 * `state` is passed only so this OnPush view re-renders whenever the parent form changes.
 */
@Component({
  selector: 'gg-person-fields',
  imports: [ReactiveFormsModule],
  styles: `
    .input-group-text { background: var(--gg-surface-3); border-color: var(--gg-border); color: var(--gg-text-2); font-size: 0.85rem; font-weight: 600; min-width: 3.25rem; justify-content: center; }
  `,
  template: `
    <ng-container [formGroup]="form()">
      @if (has('sex')) {
        <div class="mb-3">
          <span class="form-label d-block" [id]="idp() + '-sex-label'">Sex</span>
          <div class="gg-segment" role="group" [attr.aria-labelledby]="idp() + '-sex-label'">
            <button type="button" [attr.aria-pressed]="form().get('sex')?.value === 'male'" (click)="setSex('male')">Male</button>
            <button type="button" [attr.aria-pressed]="form().get('sex')?.value === 'female'" (click)="setSex('female')">Female</button>
          </div>
          @if (err('sex'); as e) {
            <div class="invalid-feedback d-block">{{ e }}</div>
          }
        </div>
      }
      <div class="row g-3 mb-3">
        @for (k of numeric(); track k) {
          <div [class]="k === 'age' ? 'col-12' : 'col-sm-6 col-md-12 col-xl-6'">
            <label class="form-label" [for]="idp() + '-' + k">{{ meta[k].label }}</label>
            <div class="input-group">
              <input [id]="idp() + '-' + k" type="number" inputmode="decimal" class="form-control" [formControlName]="k"
                     [class.is-invalid]="err(k)" [attr.aria-describedby]="err(k) ? idp() + '-' + k + '-err' : null" />
              <span class="input-group-text">{{ meta[k].unit }}</span>
            </div>
            @if (err(k); as e) {
              <div class="invalid-feedback d-block" [id]="idp() + '-' + k + '-err'">{{ e }}</div>
            }
          </div>
        }
      </div>
    </ng-container>
  `,
})
export class PersonFieldsComponent {
  readonly form = input.required<FormGroup>();
  readonly fields = input<PersonKey[]>(['sex', 'age', 'height', 'weight']);
  readonly idp = input('p');
  readonly state = input<unknown>();
  protected readonly meta = META;

  protected has(k: PersonKey): boolean {
    return this.fields().includes(k) && !!this.form().get(k);
  }

  protected numeric(): Exclude<PersonKey, 'sex'>[] {
    return this.fields().filter((k): k is Exclude<PersonKey, 'sex'> => k !== 'sex' && !!this.form().get(k));
  }

  protected setSex(s: Sex): void {
    const c = this.form().get('sex')!;
    c.markAsTouched();
    c.setValue(s);
  }

  protected err(k: PersonKey): string | null {
    const c = this.form().get(k);
    if (!c) return null;
    return k === 'sex' ? (c.touched && c.invalid ? 'Select a sex for the formula.' : null) : fieldError(c, META[k].label, META[k].unit);
  }
}
