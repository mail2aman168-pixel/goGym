import { Component, computed, effect, inject, input } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProfileService } from '../../../core/services/profile.service';
import { MACRO_PRESETS, MacroPreset, activityFactor, bmrMifflin, macrosFromPercent } from '../../../core/utils/fitness-math';
import { CalcInfoComponent, fieldError, formState, relatedCalcs } from '../calc-kit';

type PresetOrCustom = MacroPreset | 'custom';

interface MacroForm {
  calories: number | null;
  preset: PresetOrCustom;
  protein: number;
  carbs: number;
  fat: number;
  meals: number;
}

function sumTo100(g: AbstractControl): ValidationErrors | null {
  const v = g.value as MacroForm;
  const sum = v.protein + v.carbs + v.fat;
  return sum === 100 ? null : { sum: `Percentages add up to ${sum}% — they need to total exactly 100%.` };
}

@Component({
  selector: 'gg-macros-page',
  imports: [ReactiveFormsModule, RouterLink, CalcInfoComponent],
  styleUrl: '../calc.scss',
  template: `
    <header class="mb-4">
      <h1 class="calc-title fw-black mb-2">Macro calculator</h1>
      <p class="text-2 measure mb-0">Split your daily calories into protein, carbohydrates and fat. Pick a preset or dial in your own ratio.</p>
    </header>

    <div class="row g-4">
      <div class="col-md-5">
        <form class="gg-card" [formGroup]="form" novalidate>
          <div class="mb-3">
            <label class="form-label" for="mc-cal">Daily calories</label>
            <div class="input-group">
              <input id="mc-cal" type="number" class="form-control" formControlName="calories" [class.is-invalid]="calErr()" [attr.aria-describedby]="'mc-cal-help' + (calErr() ? ' mc-cal-err' : '')" />
              <span class="input-group-text">kcal</span>
            </div>
            @if (calErr(); as e) { <div class="invalid-feedback d-block" id="mc-cal-err">{{ e }}</div> }
            <div class="form-text" id="mc-cal-help">
              Don't know it? <a routerLink="/calculators/calories">Find your calorie target</a>
              @if (profileEstimate()) { · <button type="button" class="btn btn-link btn-sm p-0 align-baseline" (click)="useEstimate()">use profile estimate ({{ profileEstimate()!.toLocaleString() }})</button> }
            </div>
          </div>

          <div class="mb-3">
            <label class="form-label" for="mc-preset">Diet style</label>
            <select id="mc-preset" class="form-select" formControlName="preset" (change)="applyPreset()">
              @for (p of presets; track p.id) { <option [value]="p.id">{{ p.label }} ({{ p.protein }}/{{ p.carbs }}/{{ p.fat }})</option> }
              <option value="custom">Custom ratio</option>
            </select>
          </div>

          @for (m of macroKeys; track m.key) {
            <div class="mb-2">
              <label class="form-label d-flex justify-content-between mb-1" [for]="'mc-' + m.key"><span><span class="dot" [class]="'c-' + m.key"></span>{{ m.label }}</span><span class="tabular">{{ state().value[m.key] }}%</span></label>
              <input type="range" class="form-range" [id]="'mc-' + m.key" min="5" max="70" step="1" [formControlName]="m.key" (input)="markCustom()" [attr.aria-describedby]="sumErr() ? 'mc-sum-err' : null" />
            </div>
          }
          @if (sumErr(); as e) {
            <div class="invalid-feedback d-block mb-2" id="mc-sum-err" role="alert">{{ e }}
              <button type="button" class="btn btn-link btn-sm p-0 align-baseline" (click)="balance()">Auto-balance carbs</button>
            </div>
          }

          <div class="mt-3">
            <span class="form-label d-block" id="mc-meals-label">Meals per day</span>
            <div class="gg-segment" role="group" aria-labelledby="mc-meals-label">
              @for (n of [3, 4, 5, 6]; track n) {
                <button type="button" [attr.aria-pressed]="state().value.meals === n" (click)="form.controls.meals.setValue(n)">{{ n }}</button>
              }
            </div>
          </div>
        </form>
      </div>

      <div class="col-md-7">
        <section class="result" aria-live="polite" aria-label="Macro result">
          @if (result(); as r) {
            <div class="text-label mb-2">Daily macros for {{ state().value.calories!.toLocaleString() }} kcal</div>
            <div class="split mb-3" role="img" [attr.aria-label]="'Protein ' + r.proteinPct + '%, carbs ' + r.carbsPct + '%, fat ' + r.fatPct + '%'">
              <span class="c-protein" [style.flex]="r.proteinPct"></span><span class="c-carbs" [style.flex]="r.carbsPct"></span><span class="c-fat" [style.flex]="r.fatPct"></span>
            </div>
            <div class="row g-2 mb-4">
              @for (m of r.cards; track m.label) {
                <div class="col-4">
                  <div class="mini">
                    <div class="text-label"><span class="dot" [class]="m.cls"></span>{{ m.label }}</div>
                    <div class="v">{{ m.g }} g</div>
                    <div class="small text-3 tabular">{{ m.pct }}% · {{ m.kcal }} kcal</div>
                  </div>
                </div>
              }
            </div>
            <h2 class="h6 fw-bold">Per meal ({{ state().value.meals }} meals)</h2>
            <p class="text-2 mb-3">≈ <strong>{{ r.perMeal.p }} g protein</strong>, <strong>{{ r.perMeal.c }} g carbs</strong> and <strong>{{ r.perMeal.f }} g fat</strong> — around {{ r.perMeal.kcal }} kcal each.</p>
            <p class="small text-3 mb-3">Protein and carbs have 4 kcal per gram; fat has 9 kcal per gram.</p>
            <a routerLink="/nutrition" class="btn btn-primary btn-sm">Find a matching meal plan <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
          } @else {
            <div class="placeholder-result"><div><i class="bi bi-pie-chart fs-1 d-block mb-2" aria-hidden="true"></i>Enter your calories and make sure the ratio totals 100%.</div></div>
          }
        </section>
      </div>
    </div>

    <gg-calc-info class="d-block mt-4"
      formula="grams = calories × macro % ÷ kcal per gram (protein 4, carbs 4, fat 9)."
      [limitations]="['Keep fat at or above ~20% of calories for hormone health.', 'Hit your protein first — carbs and fat can flex day to day.', 'Fibre, alcohol and food labels add rounding error; aim for ‘close enough’ consistently.']"
      [related]="related" />
  `,
})
export class MacrosPage {
  /** Optional `?calories=` from the calorie/TDEE calculators. */
  readonly calories = input<string>();

  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly profile = inject(ProfileService);

  protected readonly presets = (Object.keys(MACRO_PRESETS) as MacroPreset[]).map((id) => ({ id, ...MACRO_PRESETS[id] }));
  protected readonly macroKeys = [
    { key: 'protein', label: 'Protein' },
    { key: 'carbs', label: 'Carbohydrates' },
    { key: 'fat', label: 'Fat' },
  ] as const;

  protected readonly form = this.fb.group(
    {
      calories: this.fb.control<number | null>(null, [Validators.required, Validators.min(1000), Validators.max(6000)]),
      preset: this.fb.control<PresetOrCustom>(this.defaultPreset()),
      protein: this.fb.control(30),
      carbs: this.fb.control(40),
      fat: this.fb.control(30),
      meals: this.fb.control(4),
    },
    { validators: sumTo100 },
  );
  protected readonly state = formState<MacroForm>(this.form);
  protected readonly related = relatedCalcs('calories', 'protein', 'tdee');

  protected readonly profileEstimate = computed(() => {
    const p = this.profile.profile();
    if (!p.sex || !p.age || !p.heightCm || !p.weightKg) return null;
    return Math.round(bmrMifflin(p.sex, p.weightKg, p.heightCm, p.age) * activityFactor(p.activityLevel));
  });

  protected readonly result = computed(() => {
    const { value: v, valid } = this.state();
    if (!valid) return null;
    const m = macrosFromPercent(v.calories!, v.protein, v.carbs, v.fat);
    return {
      ...m,
      cards: [
        { label: 'Protein', cls: 'c-protein', g: m.proteinG, pct: v.protein, kcal: m.proteinG * 4 },
        { label: 'Carbs', cls: 'c-carbs', g: m.carbsG, pct: v.carbs, kcal: m.carbsG * 4 },
        { label: 'Fat', cls: 'c-fat', g: m.fatG, pct: v.fat, kcal: m.fatG * 9 },
      ],
      perMeal: { p: Math.round(m.proteinG / v.meals), c: Math.round(m.carbsG / v.meals), f: Math.round(m.fatG / v.meals), kcal: Math.round(v.calories! / v.meals) },
    };
  });

  constructor() {
    this.applyPreset();
    effect(() => {
      const c = Number(this.calories());
      if (c >= 1000 && c <= 6000) {
        this.form.controls.calories.setValue(Math.round(c));
        this.form.controls.calories.markAsTouched();
      }
    });
  }

  private defaultPreset(): MacroPreset {
    const g = this.profile.profile().goal;
    return g === 'fat-loss' ? 'high-protein' : g === 'endurance' || g === 'athletic' ? 'high-carb' : 'balanced';
  }

  protected calErr(): string | null {
    return fieldError(this.form.controls.calories, 'Calories', 'kcal');
  }

  protected sumErr(): string | null {
    return (this.form.errors?.['sum'] as string | undefined) ?? null;
  }

  protected applyPreset(): void {
    const id = this.form.controls.preset.value;
    if (id === 'custom') return;
    const p = MACRO_PRESETS[id];
    this.form.patchValue({ protein: p.protein, carbs: p.carbs, fat: p.fat });
  }

  protected markCustom(): void {
    this.form.controls.preset.setValue('custom');
  }

  protected balance(): void {
    const { protein, fat } = this.form.getRawValue();
    this.form.patchValue({ carbs: Math.max(5, 100 - protein - fat) });
  }

  protected useEstimate(): void {
    this.form.controls.calories.setValue(this.profileEstimate());
    this.form.controls.calories.markAsTouched();
  }
}
