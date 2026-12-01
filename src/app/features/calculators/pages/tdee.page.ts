import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActivityLevel, Sex } from '../../../core/models';
import { ProfileService } from '../../../core/services/profile.service';
import { ToastService } from '../../../core/services/toast.service';
import { ACTIVITY_LEVELS, bmrMifflin, tdee } from '../../../core/utils/fitness-math';
import { CalcInfoComponent, formState, relatedCalcs } from '../calc-kit';
import { PersonFieldsComponent, personControls, personPatch, prefillPerson } from '../person-fields.component';

interface TdeeForm {
  sex: Sex | null;
  age: number | null;
  height: number | null;
  weight: number | null;
  activity: ActivityLevel;
}

@Component({
  selector: 'gg-tdee-page',
  imports: [ReactiveFormsModule, RouterLink, PersonFieldsComponent, CalcInfoComponent],
  styleUrl: '../calc.scss',
  styles: `
    .act { display: flex; gap: 0.75rem; align-items: flex-start; padding: 0.65rem 0.75rem; border: 1px solid var(--gg-border); border-radius: var(--gg-radius); cursor: pointer; transition: border-color 0.15s, background 0.15s; }
    .act:hover { border-color: var(--gg-text-3); }
    .act:has(input:checked) { border-color: var(--gg-accent); background: var(--gg-accent-soft); }
    .act:has(input:focus-visible) { outline: 3px solid var(--gg-accent); outline-offset: 2px; }
    .act input { margin-top: 0.3rem; }
  `,
  template: `
    <header class="mb-4">
      <h1 class="calc-title fw-black mb-2">TDEE calculator</h1>
      <p class="text-2 measure mb-0">Total Daily Energy Expenditure = your BMR plus everything you do: work, walking, training. Eat this much and your weight stays roughly stable.</p>
    </header>

    <div class="row g-4">
      <div class="col-md-5">
        <form class="gg-card" [formGroup]="form" novalidate>
          <gg-person-fields [form]="form" [state]="state()" idp="tdee" />
          <fieldset class="mb-3">
            <legend class="form-label">Activity level</legend>
            <div class="d-grid gap-2">
              @for (a of levels; track a.id) {
                <label class="act">
                  <input type="radio" class="form-check-input" formControlName="activity" [value]="a.id" />
                  <span><span class="d-block fw-semibold small">{{ a.label }}</span><span class="d-block small text-3">{{ a.description }}</span></span>
                </label>
              }
            </div>
          </fieldset>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-ghost btn-sm" (click)="prefill()"><i class="bi bi-person me-1" aria-hidden="true"></i>Use my profile</button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="save()" [disabled]="!state().valid"><i class="bi bi-save me-1" aria-hidden="true"></i>Save to profile</button>
          </div>
        </form>
      </div>

      <div class="col-md-7">
        <section class="result" aria-live="polite" aria-label="TDEE result">
          @if (result(); as r) {
            <div class="text-label mb-1">Maintenance calories</div>
            <div class="big mb-3">{{ r.tdee.toLocaleString() }}<small>kcal/day</small></div>
            <p class="text-2">
              That's about <strong>{{ r.weekly.toLocaleString() }} kcal per week</strong>. Your BMR accounts for {{ r.bmrPct }}% of it; the rest
              comes from movement, exercise and digesting food.
            </p>
            <div class="split mb-2" role="img" [attr.aria-label]="'BMR ' + r.bmrPct + '%, activity ' + (100 - r.bmrPct) + '%'">
              <span class="c-protein" [style.flex]="r.bmrPct"></span><span class="c-carbs" [style.flex]="100 - r.bmrPct"></span>
            </div>
            <div class="small text-2 mb-4"><span class="dot c-protein"></span>BMR {{ r.bmr.toLocaleString() }} kcal <span class="dot c-carbs ms-3"></span>Activity {{ (r.tdee - r.bmr).toLocaleString() }} kcal</div>

            <table class="table table-calc mb-3">
              <thead><tr><th scope="col">Activity level</th><th scope="col" class="text-end">kcal/day</th></tr></thead>
              <tbody>
                @for (l of r.levels; track l.id) {
                  <tr [class.on]="l.id === state().value.activity"><td>{{ l.label }}</td><td class="text-end tabular">{{ l.kcal.toLocaleString() }}</td></tr>
                }
              </tbody>
            </table>
            <div class="d-flex flex-wrap gap-2">
              <a routerLink="/calculators/calories" class="btn btn-primary btn-sm">Set a calorie goal <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
              <a routerLink="/calculators/macros" [queryParams]="{ calories: r.tdee }" class="btn btn-ghost btn-sm">Split into macros</a>
            </div>
          } @else {
            <div class="placeholder-result"><div><i class="bi bi-lightning-charge fs-1 d-block mb-2" aria-hidden="true"></i>Fill in your details to see your daily energy use.</div></div>
          }
        </section>
      </div>
    </div>

    <gg-calc-info class="d-block mt-4"
      formula="TDEE = BMR (Mifflin–St Jeor) × activity multiplier (1.2 sedentary → 1.9 extra active)."
      [limitations]="['Most people overestimate their activity — if unsure, pick one level lower.', 'Daily movement (steps, fidgeting) varies a lot between people with the same workouts.', 'Treat the result as a starting point and adjust after 2–3 weeks of tracking your weight.']"
      [related]="related" />
  `,
})
export class TdeePage {
  private readonly fb = inject(FormBuilder);
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);
  protected readonly levels = ACTIVITY_LEVELS;

  protected readonly form = this.fb.nonNullable.group({
    ...personControls(this.fb),
    activity: this.fb.nonNullable.control<ActivityLevel>(this.profile.profile().activityLevel, Validators.required),
  });
  protected readonly state = formState<TdeeForm>(this.form);
  protected readonly related = relatedCalcs('bmr', 'calories', 'macros');

  protected readonly result = computed(() => {
    const { value: v, valid } = this.state();
    if (!valid) return null;
    const bmr = bmrMifflin(v.sex!, v.weight!, v.height!, v.age!);
    const t = tdee(bmr, v.activity);
    return {
      bmr,
      tdee: t,
      weekly: t * 7,
      bmrPct: Math.round((bmr / t) * 100),
      levels: ACTIVITY_LEVELS.map((a) => ({ ...a, kcal: Math.round(bmr * a.factor) })),
    };
  });

  protected prefill(): void {
    const p = this.profile.profile();
    prefillPerson(this.form, p);
    this.form.patchValue({ activity: p.activityLevel });
  }

  protected save(): void {
    const v = this.state().value;
    this.profile.update({ ...personPatch(v), activityLevel: v.activity });
    this.toast.success('Details and activity level saved to your profile');
  }
}
