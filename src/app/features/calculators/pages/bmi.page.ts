import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { BmiCategory, bmi, bmiCategory, healthyWeightRange } from '../../../core/utils/fitness-math';
import { round } from '../../../core/utils/id.utils';
import { CalcInfoComponent, ScaleBarComponent, ScaleSegment, UnitField, Units, applyUnits, fieldError, formState, fromKg, relatedCalcs, toCm, toKg, unitLabel } from '../calc-kit';

const FIELDS: UnitField[] = [
  { name: 'height', kind: 'length', min: 120, max: 230 },
  { name: 'weight', kind: 'mass', min: 30, max: 300 },
];

const CATEGORY: Record<BmiCategory, { label: string; tone: string; text: string }> = {
  underweight: { label: 'Underweight', tone: 'sky', text: 'Your BMI is below the healthy range. Focus on nutrient-dense meals, enough protein and progressive strength training to build healthy mass.' },
  normal: { label: 'Healthy weight', tone: 'lime', text: 'Your BMI sits in the healthy range. Keep training consistently and use body measurements or body-fat % to track composition changes.' },
  overweight: { label: 'Overweight', tone: 'warn', text: 'Your BMI is above the healthy range. A modest calorie deficit, daily movement and strength training can bring it down — muscular people may land here while being lean.' },
  obese: { label: 'Obese', tone: 'ember', text: 'Your BMI is in the obese range, which is linked to higher health risks. Gradual, sustainable changes work best — consider speaking with a doctor for personalised guidance.' },
};

@Component({
  selector: 'gg-bmi-page',
  imports: [ReactiveFormsModule, ScaleBarComponent, CalcInfoComponent],
  styleUrl: '../calc.scss',
  template: `
    <header class="mb-4">
      <h1 class="calc-title fw-black mb-2">BMI calculator</h1>
      <p class="text-2 measure mb-0">Body Mass Index compares your weight to your height. It's a quick population-level screening tool — not a diagnosis.</p>
    </header>

    <div class="row g-4">
      <div class="col-md-5">
        <form class="gg-card" [formGroup]="form" (ngSubmit)="form.markAllAsTouched()" novalidate>
          <div class="gg-segment mb-3" role="group" aria-label="Units">
            <button type="button" [attr.aria-pressed]="units() === 'metric'" (click)="setUnits('metric')">Metric</button>
            <button type="button" [attr.aria-pressed]="units() === 'imperial'" (click)="setUnits('imperial')">Imperial</button>
          </div>
          <div class="mb-3">
            <label class="form-label" for="bmi-height">Height</label>
            <div class="input-group">
              <input id="bmi-height" type="number" inputmode="decimal" class="form-control" formControlName="height" [class.is-invalid]="err('height')" [attr.aria-describedby]="err('height') ? 'bmi-height-err' : null" />
              <span class="input-group-text">{{ unit('length') }}</span>
            </div>
            @if (err('height'); as e) { <div class="invalid-feedback d-block" id="bmi-height-err">{{ e }}</div> }
          </div>
          <div class="mb-3">
            <label class="form-label" for="bmi-weight">Weight</label>
            <div class="input-group">
              <input id="bmi-weight" type="number" inputmode="decimal" class="form-control" formControlName="weight" [class.is-invalid]="err('weight')" [attr.aria-describedby]="err('weight') ? 'bmi-weight-err' : null" />
              <span class="input-group-text">{{ unit('mass') }}</span>
            </div>
            @if (err('weight'); as e) { <div class="invalid-feedback d-block" id="bmi-weight-err">{{ e }}</div> }
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-ghost btn-sm" (click)="prefill()" [disabled]="!canPrefill()"><i class="bi bi-person me-1" aria-hidden="true"></i>Use my profile</button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="save()" [disabled]="!state().valid"><i class="bi bi-save me-1" aria-hidden="true"></i>Save to profile</button>
          </div>
        </form>
      </div>

      <div class="col-md-7">
        <section class="result" aria-live="polite" aria-label="BMI result">
          @if (result(); as r) {
            <div class="text-label mb-1">Your BMI</div>
            <div class="d-flex align-items-end gap-3 flex-wrap mb-3">
              <span class="big">{{ r.value }}</span>
              <span class="gg-chip fw-bold mb-2" [class]="'tone-' + r.meta.tone">{{ r.meta.label }}</span>
            </div>
            <gg-scale-bar [segments]="scale" [value]="r.value" [ariaLabel]="'BMI ' + r.value + ', ' + r.meta.label" />
            <p class="text-2 mt-4 mb-3">{{ r.meta.text }}</p>
            <div class="row g-2">
              <div class="col-sm-6"><div class="mini"><div class="text-label">Healthy range for you</div><div class="v">{{ r.range[0] }}–{{ r.range[1] }} {{ unit('mass') }}</div></div></div>
              <div class="col-sm-6">
                <div class="mini">
                  <div class="text-label">To reach the range</div>
                  <div class="v">{{ r.delta === 0 ? 'You\\'re in it' : (r.delta > 0 ? '+' : '') + r.delta + ' ' + unit('mass') }}</div>
                </div>
              </div>
            </div>
          } @else {
            <div class="placeholder-result"><div><i class="bi bi-speedometer2 fs-1 d-block mb-2" aria-hidden="true"></i>Enter your height and weight to see your BMI.</div></div>
          }
        </section>
      </div>
    </div>

    <section class="mt-5">
      <h2 class="h5 fw-bold">BMI categories (adults)</h2>
      <div class="table-responsive">
        <table class="table table-calc mb-0">
          <thead><tr><th scope="col">Category</th><th scope="col">BMI</th></tr></thead>
          <tbody>
            @for (s of scale; track s.label) {
              <tr [class.on]="result()?.meta?.label === s.label"><td>{{ s.label }}</td><td class="tabular">{{ s.label === 'Underweight' ? '< 18.5' : s.label === 'Obese' ? '≥ 30' : s.from + ' – ' + (s.to - 0.1) }}</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <gg-calc-info class="d-block mt-4"
      formula="BMI = weight (kg) ÷ height (m)². Imperial inputs are converted to metric first."
      [limitations]="['Doesn’t distinguish muscle from fat — athletes often read as overweight.', 'Doesn’t account for age, sex, ethnicity or fat distribution.', 'Not valid for children, teens, or during pregnancy.']"
      [related]="related" />
  `,
})
export class BmiPage {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);

  protected readonly units = signal<Units>('metric');
  protected readonly form = this.fb.group({
    height: this.fb.control<number | null>(null, [Validators.required, Validators.min(120), Validators.max(230)]),
    weight: this.fb.control<number | null>(null, [Validators.required, Validators.min(30), Validators.max(300)]),
  });
  protected readonly state = formState<{ height: number | null; weight: number | null }>(this.form);
  protected readonly related = relatedCalcs('body-fat', 'ideal-weight', 'calories');
  protected readonly scale: ScaleSegment[] = [
    { label: 'Underweight', from: 14, to: 18.5, tone: 'sky' },
    { label: 'Healthy', from: 18.5, to: 25, tone: 'lime' },
    { label: 'Overweight', from: 25, to: 30, tone: 'warn' },
    { label: 'Obese', from: 30, to: 40, tone: 'ember' },
  ];
  protected readonly canPrefill = computed(() => !!(this.profile.profile().heightCm || this.profile.profile().weightKg));

  protected readonly result = computed(() => {
    const { value, valid } = this.state();
    if (!valid) return null;
    const u = this.units();
    const cm = toCm(value.height!, u);
    const kg = toKg(value.weight!, u);
    const v = bmi(kg, cm);
    const cat = bmiCategory(v);
    const [lo, hi] = healthyWeightRange(cm);
    const deltaKg = kg < lo ? lo - kg : kg > hi ? hi - kg : 0;
    return {
      value: v,
      cat,
      meta: { ...CATEGORY[cat], label: cat === 'normal' ? 'Healthy' : CATEGORY[cat].label },
      range: [round(fromKg(lo, u), 1), round(fromKg(hi, u), 1)],
      delta: round(fromKg(deltaKg, u), 1),
    };
  });

  protected unit(kind: 'length' | 'mass'): string {
    return unitLabel(kind, this.units());
  }

  protected err(name: 'height' | 'weight'): string | null {
    return fieldError(this.form.controls[name], name === 'height' ? 'Height' : 'Weight', this.unit(name === 'height' ? 'length' : 'mass'));
  }

  protected setUnits(u: Units): void {
    if (u === this.units()) return;
    applyUnits(this.form, FIELDS, this.units(), u);
    this.units.set(u);
  }

  protected prefill(): void {
    const p = this.profile.profile();
    this.setUnits('metric');
    this.form.patchValue({ height: p.heightCm ?? this.form.controls.height.value, weight: p.weightKg ?? this.form.controls.weight.value });
    this.form.markAllAsTouched();
  }

  protected save(): void {
    const { value } = this.state();
    const u = this.units();
    this.profile.update({ heightCm: round(toCm(value.height!, u), 1), weightKg: round(toKg(value.weight!, u), 1) });
    this.toast.success('Height and weight saved to your profile');
  }
}
