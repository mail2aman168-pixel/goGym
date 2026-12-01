import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FitnessGoal } from '../../../core/models';
import { NutritionService } from '../../../core/services/nutrition.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { PROTEIN_FACTORS, proteinRange } from '../../../core/utils/fitness-math';
import { CalcInfoComponent, fieldError, formState, relatedCalcs } from '../calc-kit';

type ProteinGoal = FitnessGoal | 'sedentary';

const GOAL_LABELS: Record<ProteinGoal, string> = {
  sedentary: 'Mostly inactive',
  'general-fitness': 'General fitness',
  endurance: 'Endurance training',
  mobility: 'Mobility / light training',
  athletic: 'Sport & athletic performance',
  'fat-loss': 'Fat loss (keep muscle)',
  'muscle-gain': 'Build muscle',
  strength: 'Strength training',
};

interface ProteinForm {
  weight: number | null;
  goal: ProteinGoal;
  meals: number;
}

@Component({
  selector: 'gg-protein-page',
  imports: [ReactiveFormsModule, RouterLink, CalcInfoComponent],
  styleUrl: '../calc.scss',
  template: `
    <header class="mb-4">
      <h1 class="calc-title fw-black mb-2">Protein calculator</h1>
      <p class="text-2 measure mb-0">Protein builds and repairs muscle and keeps you full. Your needs scale with body weight and how hard you train.</p>
    </header>

    <div class="row g-4">
      <div class="col-md-5">
        <form class="gg-card" [formGroup]="form" novalidate>
          <div class="mb-3">
            <label class="form-label" for="pr-weight">Body weight</label>
            <div class="input-group">
              <input id="pr-weight" type="number" inputmode="decimal" class="form-control" formControlName="weight" [class.is-invalid]="wErr()" [attr.aria-describedby]="wErr() ? 'pr-weight-err' : null" />
              <span class="input-group-text">kg</span>
            </div>
            @if (wErr(); as e) { <div class="invalid-feedback d-block" id="pr-weight-err">{{ e }}</div> }
          </div>
          <div class="mb-3">
            <label class="form-label" for="pr-goal">Goal / activity</label>
            <select id="pr-goal" class="form-select" formControlName="goal">
              @for (g of goalOptions; track g.id) { <option [value]="g.id">{{ g.label }} ({{ g.range }} g/kg)</option> }
            </select>
          </div>
          <div class="mb-3">
            <span class="form-label d-block" id="pr-meals-label">Meals per day</span>
            <div class="gg-segment" role="group" aria-labelledby="pr-meals-label">
              @for (m of [3, 4, 5]; track m) {
                <button type="button" [attr.aria-pressed]="state().value.meals === m" (click)="form.controls.meals.setValue(m)">{{ m }}</button>
              }
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-ghost btn-sm" (click)="prefill()"><i class="bi bi-person me-1" aria-hidden="true"></i>Use my profile</button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="save()" [disabled]="!state().valid"><i class="bi bi-save me-1" aria-hidden="true"></i>Save to profile</button>
          </div>
        </form>
      </div>

      <div class="col-md-7">
        <section class="result" aria-live="polite" aria-label="Protein result">
          @if (result(); as r) {
            <div class="text-label mb-1">Daily protein</div>
            <div class="big mb-3">{{ r.lo }}–{{ r.hi }}<small>g/day</small></div>
            <p class="text-2">
              Aim for about <strong>{{ r.mid }} g</strong> a day — that's roughly <strong>{{ r.perMeal }} g per meal</strong> across {{ state().value.meals }} meals.
              Spreading protein evenly helps muscle repair throughout the day.
            </p>
            <div class="d-flex gap-2 mb-4 flex-wrap" aria-label="Per-meal split">
              @for (m of r.split; track $index) {
                <div class="mini flex-fill text-center"><div class="text-label">Meal {{ $index + 1 }}</div><div class="v">{{ m }} g</div></div>
              }
            </div>
            <h2 class="h6 fw-bold">What {{ r.perMeal }} g of protein looks like</h2>
            <ul class="list-unstyled small mb-3 d-grid gap-1">
              @for (f of r.examples; track f.name) {
                <li class="d-flex justify-content-between gap-2 border-bottom border-soft pb-1"><span>{{ f.name }}</span><span class="text-2 tabular">≈ {{ f.amount }}</span></li>
              }
            </ul>
            <a routerLink="/nutrition" class="btn btn-ghost btn-sm">High-protein food list <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
          } @else {
            <div class="placeholder-result"><div><i class="bi bi-egg-fried fs-1 d-block mb-2" aria-hidden="true"></i>Enter your body weight to see your protein target.</div></div>
          }
        </section>
      </div>
    </div>

    <gg-calc-info class="d-block mt-4"
      formula="Protein = body weight (kg) × goal factor. Factors follow sports-nutrition position stands: 0.8 g/kg (inactive) up to 1.6–2.2 g/kg (fat loss / muscle gain)."
      [limitations]="['If you carry a lot of body fat, base it on your goal weight instead of current weight.', 'People with kidney disease should not raise protein without medical advice.', 'Total daily intake matters far more than exact timing.']"
      [related]="related" />
  `,
})
export class ProteinPage {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);
  private readonly foods = inject(NutritionService).foods;

  protected readonly goalOptions = (Object.keys(PROTEIN_FACTORS) as ProteinGoal[]).map((id) => ({ id, label: GOAL_LABELS[id], range: PROTEIN_FACTORS[id].join('–') }));
  protected readonly form = this.fb.group({
    weight: this.fb.control<number | null>(null, [Validators.required, Validators.min(30), Validators.max(300)]),
    goal: this.fb.control<ProteinGoal>(this.profile.profile().goal),
    meals: this.fb.control(4),
  });
  protected readonly state = formState<ProteinForm>(this.form);
  protected readonly related = relatedCalcs('macros', 'calories', 'tdee');

  protected readonly result = computed(() => {
    const { value: v, valid } = this.state();
    if (!valid) return null;
    const [lo, hi] = proteinRange(v.weight!, v.goal);
    const mid = Math.round((lo + hi) / 2);
    const perMeal = Math.round(mid / v.meals);
    const base = Math.floor(mid / v.meals);
    const split = Array.from({ length: v.meals }, (_, i) => base + (i < mid - base * v.meals ? 1 : 0));
    const examples = [...this.foods()]
      .sort((a, b) => b.protein - a.protein)
      .slice(0, 6)
      .map((f) => ({ name: f.name, amount: `${Math.round((perMeal / f.protein) * 10) / 10} × ${f.serving}` }));
    return { lo, hi, mid, perMeal, split, examples };
  });

  protected wErr(): string | null {
    return fieldError(this.form.controls.weight, 'Weight', 'kg');
  }

  protected prefill(): void {
    const p = this.profile.profile();
    this.form.markAllAsTouched();
    this.form.patchValue({ weight: p.weightKg ?? this.form.controls.weight.value, goal: p.goal });
  }

  protected save(): void {
    this.profile.update({ weightKg: this.state().value.weight! });
    this.toast.success('Weight saved to your profile');
  }
}
